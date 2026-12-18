import { type Property, type Quantity, type PropertyType, type OntologyNode } from '../../types/index.js';
import { OntologyService } from '../../ontology/ontologyService.js';
import { PropertyValidationError } from '../../utils/errors/index.js';
import { parseQuantity } from '../quantities/index.js';
import { normalizeNoteProperties } from '../properties.js';
import { validateProperty } from '../../utils/validation.js';
import { ExtractionPipeline, defaultStages, type ExtractionOptions } from '../../extraction/index.js';
import type { ExtractionResult as PipelineExtractionResult } from '../../extraction/ExtractionPipelineTypes.js';
import type { ExtractionResult as IExtractionResult } from '../../extraction/PropertyExtractorInterface.js';
import { Logger } from '../../utils/logging.js';
import { REGEX } from '../../config/index.js';
import { type PropertyExtractor as IPropertyExtractor } from '../../extraction/PropertyExtractorInterface.js';

// ============================================================================
// Patterns & Constants
// ============================================================================

const PATTERNS = {
  SEND_TO: /(?:send|message)\s+(?:to|)\s+([+\w@#-]+)/i,
  CHANNEL: /(?:via|using|on|through)\s+(\w+)/i,
} as const;

const TYPE_CHECKERS = {
  NUMBER: /^-?\d+(\.\d+)?$/,
  DATE: /^\d{4}-\d{2}-\d{2}/,
  DATETIME: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/,
  GEO: /^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$/,
} as const;

const INTENTS = [
  { key: 'request', regex: /^(?:i\s+)?(?:need|want|looking\s+for|seeking|searching\s+for)\b/i },
  { key: 'offer', regex: /^(?:i\s+)?(?:offer|provide|selling|available\s+for)\b/i },
  { key: 'reminder', regex: /remind.*me.*(to|about|that).*|set.*reminder/i },
  { key: 'schedule', regex: /schedule|book|plan|arrange.*for|appointment.*with/i },
  { key: 'communication', regex: /email|send.*message|text|call|contact.*about/i },
  { key: 'task', regex: /todo|to-do|task|do.*later/i },
  { key: 'shopping', regex: /buy|purchase|order|get.*from|shop.*for/i },
  { key: 'health', regex: /medication|take.*pill|doctor.*appointment|exercise|workout/i },
] as const;

const LOCATION_KEYWORDS = ['near', 'in', 'at'];
const LOCATION_PATTERNS = LOCATION_KEYWORDS.map(k => ({
  regex: new RegExp(`${k}\\s+([A-Z][a-z]+(?:\\s+[A-Z][a-z]+)*)`),
  prefix: new RegExp(`^${k}\\s+`, 'i'),
}));

const DATE_PATTERNS = [
  { regex: /tomorrow/i, offset: 1 },
  { regex: /today/i, offset: 0 },
  { regex: /yesterday/i, offset: -1 },
] as const;

const STOP_WORDS = new Set(['with', 'the', 'and', 'for', 'from', 'near', 'about', 'that', 'this']);

// ============================================================================
// Standalone Extraction Functions
// ============================================================================

export const extractIntents = (text: string): Property[] =>
  INTENTS
    .filter(intent => intent.regex.test(text))
    .map(intent => ({ key: 'intent', operator: 'is', values: [intent.key] }));

export const extractRegexProps = (text: string, ontologyService: OntologyService): Property[] => {
  const props: Property[] = [];

  const sendToMatch = text.match(PATTERNS.SEND_TO);
  if (sendToMatch) props.push({ key: 'to', operator: 'send to', values: [sendToMatch[1]!] });

  const channelMatch = text.match(PATTERNS.CHANNEL);
  if (channelMatch) {
    const channel = channelMatch[1]!.toLowerCase();
    if (ontologyService.getEnumOptions('channel')?.includes(channel)) {
      props.push({ key: 'channel', operator: 'is', values: [channel] });
    }
  }

  const phoneMatch = text.match(REGEX.PHONE);
  if (phoneMatch && !props.some(p => p.key === 'to')) {
    props.push({ key: 'from', operator: 'is', values: [phoneMatch[1]!] });
  }

  const emailMatch = text.match(REGEX.EMAIL);
  if (emailMatch) props.push({ key: 'email', operator: 'is', values: [emailMatch[1]!] });

  const budgetMatch = text.match(REGEX.BUDGET);
  if (budgetMatch) {
    const amount = (budgetMatch[1] || budgetMatch[2])!.replace(/,/g, '');
    props.push({ key: 'budget', operator: 'is', values: [amount] });
  }

  return props;
};

export const extractLocation = (text: string): Property[] => {
  const match = LOCATION_PATTERNS.find(p => p.regex.test(text));
  if (!match) return [];
  const location = text.match(match.regex)![0].replace(match.prefix, '').trim();
  return [{ key: 'location', operator: 'is near', values: [location] }];
};

export const extractDate = (text: string): Property[] => {
  const pattern = DATE_PATTERNS.find(p => p.regex.test(text));
  if (!pattern) return [];

  const date = new Date();
  date.setDate(date.getDate() + pattern.offset);
  return [{ key: 'date', operator: 'is', values: [date.toISOString().split('T')[0]!] }];
};

export const extractFuzzy = (text: string, ontologyService: OntologyService): Property[] => {
  const words = text.split(/\s+/);
  const existingKeys = new Set<string>();
  // Mirrors FuzzyStage (#64): variant spellings only (>=80: exact keys
  // belong to the ontology-key stage), punctuation stripped, so prose
  // like "remote welcome" or description-only matches stay clean.
  const clean = (w: string): string => w.replace(/^[^\w]+|[^\w]+$/g, '');

  return words.slice(0, -1).flatMap((rawWord, i) => {
    const word = clean(rawWord);
    if (word.length <= 3) return [];
    const [match] = ontologyService.getFuzzyMatches(word, 1, 80);
    if (!match || existingKeys.has(match)) return [];
    if (word.toLowerCase() === match.toLowerCase()) return [];

    const nextWord = words[i + 1] ? clean(words[i + 1]!) : '';
    if (nextWord.length > 2 && !STOP_WORDS.has(nextWord.toLowerCase())) {
      existingKeys.add(match);
      return [{ key: match, operator: 'contains', values: [nextWord] }];
    }
    return [];
  });
};

// ============================================================================
// PropertyExtractor Class
// ============================================================================

export class PropertyExtractor implements IPropertyExtractor {
  private readonly ontologyService: OntologyService;
  private readonly logger = Logger.getInstance();
  private readonly pipeline: ExtractionPipeline;

  constructor(ontology?: OntologyNode[], defaultOptions?: ExtractionOptions) {
    // Use new data-driven ontology by default, or legacy ontology if provided
    this.ontologyService = ontology
      ? new OntologyService(ontology)
      : OntologyService.createStandard();
    this.pipeline = new ExtractionPipeline(defaultStages);
    if (defaultOptions) {
      (this.pipeline as any).defaultOptions = defaultOptions;
    }
  }

  // Interface methods
  async extract(text: string, options?: ExtractionOptions): Promise<Property[]> {
    return this.extractFromText(text, options);
  }

  async extractWithResult(text: string, options?: ExtractionOptions): Promise<IExtractionResult> {
    const startTime = Date.now();
    const pipelineResult = await this.extractFromTextWithStages(text, options);
    return {
      ...pipelineResult,
      sourceText: text,
      processingTimeMs: Date.now() - startTime,
      warnings: pipelineResult.properties.length === 0 ? ['No properties extracted'] : [],
    };
  }

  getOntology(): OntologyNode[] {
    return this.ontologyService.getAllNodes();
  }

  async extractFromText(text: string, options?: ExtractionOptions): Promise<Property[]> {
    const pipeline = options ? new ExtractionPipeline(defaultStages) : this.pipeline;
    const result = await pipeline.extract(text, this.ontologyService.getAllNodes(), options ?? (this.pipeline as any).defaultOptions);
    const properties = result.properties;

    return this.normalizeProperties(properties);
  }

  async extractFromTextWithStages(text: string, options?: ExtractionOptions): Promise<PipelineExtractionResult> {
    const pipeline = options ? new ExtractionPipeline(defaultStages) : this.pipeline;
    const result = await pipeline.extract(text, this.ontologyService.getAllNodes(), options ?? (this.pipeline as any).defaultOptions);
    const normalizedProperties = this.normalizeProperties(result.properties);

    return {
      ...result,
      properties: normalizedProperties,
    };
  }

  private normalizeProperties(properties: Property[]): Property[] {
    const note = { id: '', title: '', content: '', properties, createdAt: '', updatedAt: '', tags: [] } as any;
    const normalized = normalizeNoteProperties(note, this.ontologyService.getAllNodes());
    return normalized.properties;
  }

  inferType(value: string): PropertyType {
    if (parseQuantity(value)) return 'quantity';
    if (TYPE_CHECKERS.NUMBER.test(value)) return 'number';
    if (TYPE_CHECKERS.DATE.test(value)) return 'date';
    if (TYPE_CHECKERS.DATETIME.test(value)) return 'datetime';
    if (TYPE_CHECKERS.GEO.test(value)) return 'geo';
    return 'string';
  }

  validateProperty(property: Property): { valid: boolean; errors: string[] } {
    const result = validateProperty(property, this.ontologyService);
    return { valid: result.isValid, errors: result.errors };
  }

  validatePropertyOrThrow(property: Property): void {
    const { valid, errors } = this.validateProperty(property);
    if (!valid) throw new PropertyValidationError(errors.join('; '));
    if (property.quantity) this.validateQuantity(property.quantity, property.key);
  }

  private validateQuantity(quantity: Quantity, propertyKey: string): void {
    const isRate = propertyKey.includes('Rate');
    const isPrice = propertyKey.includes('price') || propertyKey.includes('budget');

    if (isPrice && quantity.unitType === 'compound' && !isRate) {
      this.logger.warn(`Property ${propertyKey} appears to be a simple price but has a compound unit: ${quantity.unit}`);
    }
    if (isRate && quantity.unitType === 'simple') {
      this.logger.warn(`Property ${propertyKey} appears to be a rate but has a simple unit: ${quantity.unit}`);
    }
  }

  expandContext(properties: Property[]): Property[] {
    const expanded = [...properties];
    const hasPhone = properties.some(p => p.key === 'from' || p.key === 'to');
    const hasChannel = properties.some(p => p.key === 'channel');

    if (hasPhone && !hasChannel) {
      expanded.push({ key: 'channel', operator: 'is', values: ['whatsapp'] });
    }

    return expanded;
  }

  getOntologyService(): OntologyService {
    return this.ontologyService;
  }
}

// Re-export types for convenience
export type { ExtractionOptions, ExtractionResult } from '../../extraction/index.js';
export { TYPE_CHECKERS, INTENTS, LOCATION_PATTERNS, DATE_PATTERNS, STOP_WORDS, PATTERNS };