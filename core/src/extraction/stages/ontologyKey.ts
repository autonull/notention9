/**
 * Ontology Key Extraction Stage
 * Extracts properties by matching ontology keys in text
 */

import type { OntologyNode, Property } from '../../types/index.js';
import { getStagePriority, getStageConfidence, DEFAULT_PATTERN_CONFIDENCE } from '../ExtractionPipeline.js';
import type { ExtractionStage, ExtractionContext, ExtractionOptions } from '../ExtractionPipeline.js';
import { collectOntologyKeys } from '../../ontology/index.js';
import { parseQuantity } from '../../notes/quantities/index.js';
import { addProperty, getProperties, PROP_ID_SEPARATOR } from '../propertyUtils.js';

/**
 * Ontology-based extraction stage - key matching from ontology
 * Runs at same priority as PatternStage (20) with confidence 0.85
 */
export class OntologyKeyStage implements ExtractionStage {
    readonly name = 'pattern' as const;
    readonly priority = getStagePriority('pattern');

    extract(text: string, ontology: OntologyNode[], context?: ExtractionContext): Property[] {
        const options = context?.options ?? {};
        const properties = new Map<string, Property>();

        if (options.ontologyKeys !== false) {
            const allKeys = collectOntologyKeys(ontology);

            [...allKeys].sort((a, b) => b.length - a.length).forEach(key => {
                const regex = new RegExp(`${key}\\s*(is|:|contains|under|below|over|above|less than|more than|greater than)\\s*([\\w\\s@.:/\\-]+)`, 'i');
                const match = text.match(regex);
                if (!match) return;

                const operatorStr = match[1]!.toLowerCase();
                const value = match[2]!.trim().replace(/[.,!?;:]$/, '');
                if (!value || value.length >= 50) return;

                let operator = 'is';
                if (operatorStr.includes('contains')) operator = 'contains';
                else if (['under', 'below', 'less than'].some(part => operatorStr.includes(part))) operator = 'less than';
                else if (['over', 'above', 'more than', 'greater than'].some(part => operatorStr.includes(part))) operator = 'greater than';

                const quantity = parseQuantity(value);
                const canonicalKey = key;
                addProperty(properties, canonicalKey, operator, quantity?.unit ? `${quantity.value} ${quantity.unit}` : value, DEFAULT_PATTERN_CONFIDENCE, 'ontology-key');
            });
        }

        return getProperties(properties);
    }
}

/**
 * Get confidence for ontology key stage (same as pattern)
 */
export function getOntologyKeyConfidence(): number {
    return getStageConfidence('pattern');
}