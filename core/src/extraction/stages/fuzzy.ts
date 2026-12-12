/**
 * Fuzzy Extraction Stage
 * Conservative fuzzy matching for ontology keys
 */

import type { OntologyNode, Property } from '../../types/index.js';
import { getStagePriority, getStageConfidence, DEFAULT_FUZZY_CONFIDENCE, DEFAULT_FUZZY_THRESHOLD } from '../ExtractionPipeline.js';
import type { ExtractionStage, ExtractionContext, ExtractionOptions } from '../ExtractionPipeline.js';
import { OntologyService } from '../../ontology/ontologyService.js';
import { addProperty, getProperties } from '../propertyUtils.js';
import { STOP_WORDS } from '../../notes/propertyExtractor/PropertyExtractor.js';

/**
 * Fuzzy matching stage - conservative fuzzy matching
 * Runs last (priority 40) with confidence 0.6
 */
export class FuzzyStage implements ExtractionStage {
    readonly name = 'fuzzy' as const;
    readonly priority = getStagePriority('fuzzy');

    extract(text: string, ontology: OntologyNode[], context?: ExtractionContext): Property[] {
        const options = context?.options ?? {};
        const ontologyService = context?.ontologyService ?? new OntologyService(ontology);
        const properties = new Map<string, Property>();
        const existingKeys = new Set(context?.existingProperties?.map(p => p.key) ?? []);

        if (options.fuzzy !== false) {
            const words = text.split(/\s+/);
            const threshold = options.fuzzyThreshold ?? DEFAULT_FUZZY_THRESHOLD;
            // Variant spellings only (key starts with the word, score >=
            // threshold): an exact key word in prose ("remote welcome")
            // is an adjective, not a statement — explicit "key is value"
            // forms are OntologyKeyStage's job. Punctuation is stripped
            // so values never carry trailing sentence marks (#64).
            const clean = (w: string): string => w.replace(/^[^\w]+|[^\w]+$/g, '');

            for (let i = 0; i < words.length - 1; i++) {
                const word = clean(words[i]!);
                if (word.length <= 3) continue;
                const [match] = ontologyService.getFuzzyMatches(word, 1, threshold * 100);
                if (!match || existingKeys.has(match)) continue;
                if (word.toLowerCase() === match.toLowerCase()) continue;

                const nextWord = clean(words[i + 1]!);
                if (nextWord.length > 2 && !STOP_WORDS.has(nextWord.toLowerCase())) {
                    existingKeys.add(match);
                    addProperty(properties, match, 'contains', nextWord, DEFAULT_FUZZY_CONFIDENCE, 'fuzzy');
                }
            }
        }

        return getProperties(properties);
    }
}

/**
 * Get confidence for fuzzy stage
 */
export function getFuzzyConfidence(): number {
    return getStageConfidence('fuzzy');
}