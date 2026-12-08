import type { Property, OntologyNode, ExtractedProperty } from '../../types/index.js';
import { Logger } from '../../utils/logging.js';
import { REGEX, SYMBOLIC_REGEXES, COMMON_WORDS } from '../../config/index.js';
import { propertyNodeToHtml } from '../serialization.js';

const isValidKey = (key: string): boolean => REGEX.VALID_KEY.test(key) && !COMMON_WORDS.has(key.toLowerCase());

const logger = Logger.getInstance();

/** Split comma-separated values and trim each. */
export const parseValues = (raw: string): string[] =>
  raw.trim().split(',').map(v => v.trim());

/**
 * Create a Property object from parsed components.
 * Returns null if validation fails (and validate=true).
 */
export const createProperty = (rawKey: string, operator: string, value: string, ontology?: OntologyNode[], validate = true): Property | null => {
  const key = rawKey.trim();
  if (validate && !isValidKey(key)) {
    logger.debug('Property parse skipped', { rawKey, reason: 'invalid key', isCommonWord: COMMON_WORDS.has(key.toLowerCase()), invalidFormat: !REGEX.VALID_KEY.test(key) });
    return null;
  }
  return { key, operator: operator.trim(), values: parseValues(value) };
};

// ============================================================================
// Parsing Strategies
// ============================================================================

const parseColonFormat = (content: string, ontology?: OntologyNode[]): Property | null => {
  const parts = content.split(':');
  if (parts.length < 2) return null;
  const rawKey = parts[0]!.trim();
  if (!rawKey) return null;
  const hasOperator = parts.length >= 3;
  const operator = hasOperator ? parts[1]! : 'is';
  const value = hasOperator ? parts.slice(2).join(':') : parts[1]!;
  return createProperty(rawKey, operator, value, ontology, true);
};

const parseSymbolicFormat = (content: string, ontology?: OntologyNode[]): Property | null => {
  for (const { regex, op } of SYMBOLIC_REGEXES) {
    const match = content.match(regex);
    if (match) return createProperty(match[1]!, op, match[3]!, ontology, true);
  }
  return null;
};

const parseWordFormat = (content: string, ontology?: OntologyNode[]): Property | null => {
  const wordMatch = content.match(REGEX.WORD_OP);
  if (wordMatch) {
    const [, rawKey, operator, value] = wordMatch;
    return createProperty(rawKey!, operator!, value!, ontology, true);
  }
  const spaceMatch = content.match(REGEX.SPACE);
  if (spaceMatch) {
    const [, rawKey, value] = spaceMatch;
    return createProperty(rawKey!, 'is', value!, ontology, true);
  }
  return null;
};

const strategies = [parseColonFormat, parseSymbolicFormat, parseWordFormat] as const;

/**
 * Parse a single property block (e.g., "key:is:value" or "key >= 5").
 * Tries each strategy in order until one succeeds.
 */
export const parsePropertyBlock = (content: string, ontology?: OntologyNode[]): Property | null => {
  for (const strategy of strategies) {
    const result = strategy(content, ontology);
    if (result) return result;
  }
  return null;
};

// ============================================================================
// Extraction
// ============================================================================

const MACROS: Record<string, Property[]> = {
  'freelancer': [
    { key: 'role', operator: 'is', values: ['freelancer'] },
    { key: 'available', operator: 'is', values: ['true'] }
  ],
  'urgent': [
    { key: 'priority', operator: 'is', values: ['high'] },
    { key: 'status', operator: 'is', values: ['active'] }
  ],
  'meeting': [
    { key: 'type', operator: 'is', values: ['meeting'] },
    { key: 'participants', operator: 'is', values: ['required'] }
  ]
};

const expandMacro = (macroName: string): Property[] =>
  MACROS[macroName.toLowerCase()] || [];

const extractMacros = (text: string): Property[] =>
  Array.from(text.matchAll(REGEX.MACRO)).flatMap(m => expandMacro(m[1]!));

const extractHtmlSpans = (text: string): Property[] =>
  Array.from(text.matchAll(REGEX.SPAN))
    .flatMap(spanMatch => {
      const tag = spanMatch[0];
      const nameMatch = tag.match(REGEX.SPAN_ATTR_NAME);
      const opMatch = tag.match(REGEX.SPAN_ATTR_OP);
      const valMatch = tag.match(REGEX.SPAN_ATTR_VAL);
      if (nameMatch && valMatch) {
        return [{ key: nameMatch[1]!, operator: opMatch?.[1] ?? 'is', values: parseValues(valMatch[1]!) }];
      }
      return [];
    });

/**
 * Extract properties from text with position info.
 * Returns ExtractedProperty[] with original text spans.
 */
export const extractProperties = (text: string, ontology?: OntologyNode[]): ExtractedProperty[] => {
  const matches = Array.from(text.matchAll(REGEX.BRACKET));

  return matches.flatMap((match) => {
    const content = match[1]!;
    const parsed = parsePropertyBlock(content, ontology);

    if (parsed) {
      return [{ property: parsed, index: match.index!, length: match[0].length, originalText: match[0] }];
    }

    // Handle nested or malformed brackets [[key:is:val]]
    const innerMatch = content.match(/\[([^\[\]]+)\]/);
    if (innerMatch) {
      const innerParsed = parsePropertyBlock(innerMatch[1]!, ontology);
      if (innerParsed) {
        return [{
          property: innerParsed,
          index: match.index! + innerMatch.index! + 1,
          length: innerMatch[0].length,
          originalText: innerMatch[0]
        }];
      }
    } else if (content.startsWith('[')) {
      const innerParsed = parsePropertyBlock(content.substring(1), ontology);
      if (innerParsed) {
        return [{
          property: innerParsed,
          index: match.index! + 1,
          length: match[0].length - 1,
          originalText: match[0].substring(1)
        }];
      }
    }

    return [];
  });
};

/**
 * Parse all properties from text (bracket syntax, macros, HTML spans).
 * Returns Property[] without position info.
 */
export const parseProperties = (text: string, ontology?: OntologyNode[]): Property[] => {
  const properties = extractProperties(text, ontology).map(e => e.property);
  properties.push(...extractMacros(text), ...extractHtmlSpans(text));
  return properties;
};

// ============================================================================
// Formatting / Serialization
// ============================================================================

/** Format a property into a semantic note tag: [key:operator:value1,value2] */
export const formatPropertyTag = (prop: Property | { key: string; operator?: string; values: string[] }): string => {
  const operator = prop.operator ?? 'is';
  return `[${prop.key}:${operator}:${prop.values.join(',')}]`;
};

/** The canonical serialization: an empty span that carries the property's data. */
const propertySpan = (prop: Property): string =>
  propertyNodeToHtml({ name: prop.key, operator: prop.operator, value: prop.values.join(', ') });

const PROPERTY_SPAN = /<span\s+[^>]*data-type=["']property["'][^>]*>[\s\S]*?<\/span>/g;
const PROPERTY_TAG = /\[([^\]]+:[^\]]+)\]/g;

interface Serialization {
  start: number;
  end: number;
  isSpan: boolean;
}

/** Finds where a property is serialized in note content. */
const findSerialization = (content: string, key: string): Serialization | null => {
  for (const match of content.matchAll(PROPERTY_SPAN)) {
    if (match[0].match(REGEX.SPAN_ATTR_NAME)?.[1] === key) {
      return { start: match.index!, end: match.index! + match[0].length, isSpan: true };
    }
  }
  for (const match of content.matchAll(PROPERTY_TAG)) {
    if (parsePropertyBlock(match[1]!)?.key === key) {
      return { start: match.index!, end: match.index! + match[0].length, isSpan: false };
    }
  }
  return null;
};

export const appendPropertyToText = (text: string, tag: string): string => {
  if (!tag) return text;
  return text.trim().endsWith('</p>') ? text.replace(/<\/p>$/, ` ${tag}</p>`) : `${text} ${tag}`;
};

/**
 * Replaces a property's serialization in note content.
 * The canonical form is an empty span; the bracket tag is the legacy macro.
 */
export const replacePropertyInContent = (content: string, oldProp: Property | null, newProp: Property | null): string => {
  if (!oldProp && !newProp) return content;
  const found = oldProp ? findSerialization(content, oldProp.key) : null;
  if (!found) return newProp ? appendPropertyToText(content, formatPropertyTag(newProp)) : content;
  const replacement = newProp ? (found.isSpan ? propertySpan(newProp) : formatPropertyTag(newProp)) : '';
  return content.slice(0, found.start) + replacement + content.slice(found.end);
};

/** Removes every serialization of a property from note content. */
export const removePropertyFromContent = (content: string, key: string): string => {
  let result = content;
  let found = findSerialization(result, key);
  while (found) {
    result = result.slice(0, found.start) + result.slice(found.end);
    found = findSerialization(result, key);
  }
  return result;
};