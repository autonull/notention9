/**
 * Unified Validation Module
 * Consolidates: validationTypes, validationContext, attributeValidation, propertyValidation, noteValidation
 */

import type { OntologyNode, OntologyAttribute, Property, Note, PropertyType } from '../types/index.js';
import { OntologyService } from '../ontology/ontologyService.js';
import { findAttributeDef, buildAttributeIndex, traverseTree } from '../ontology/ontologyCore.js';
import { getAllOperators } from '../ontology/operators.js';
import { ISODATE_REGEX, GEO_REGEX, RANGE_REGEX } from '../config/index.js';

// ============================================================================
// Types
// ============================================================================

export interface PropertyValidationResult {
    isValid: boolean;
    message: string;
}

export interface NoteValidationResult {
    isValid: boolean;
    errors: string[];
    warnings?: string[];
}

export interface ValidationContext {
    getAttribute(key: string): OntologyAttribute | null;
    getValidOperators(key: string): string[];
    getEnumOptions(key: string): string[] | null;
}

// ============================================================================
// Validation Context
// ============================================================================

export function createValidationContext(ontology: OntologyNode[] | OntologyService): ValidationContext {
    if (ontology instanceof OntologyService) {
        return {
            getAttribute: (key) => ontology.getAttribute(key),
            getValidOperators: (key) => ontology.getValidOperators(key),
            getEnumOptions: (key) => ontology.getEnumOptions(key),
        };
    }
    const attrIndex = buildAttributeIndex(ontology);
    return {
        getAttribute: (key) => attrIndex.get(key) ?? null,
        getValidOperators: (key) => {
            const attr = attrIndex.get(key);
            return attr ? getAllOperators(attr) : [];
        },
        getEnumOptions: (key) => {
            const attr = attrIndex.get(key);
            return attr?.options ?? null;
        },
    };
}

export function findAttributeDefInContext(key: string, context: ValidationContext): OntologyAttribute | null {
    return context.getAttribute(key);
}

// ============================================================================
// Attribute Validation
// ============================================================================

const NUMERIC_OPERATORS = new Set(['less than', 'greater than', 'less than or equal', 'greater than or equal', 'range', 'between']);

function validateOperator(name: string, operator: string, definition: OntologyAttribute): PropertyValidationResult {
    const validOperators = getAllOperators(definition);
    if (validOperators.length > 0 && !validOperators.includes(operator)) {
        return { isValid: false, message: `Operator '${operator}' not supported for ${name}. Try: ${validOperators.join(', ')}` };
    }
    return { isValid: true, message: '' };
}

function validateNumber(value: string, definition: OntologyAttribute, operator: string): PropertyValidationResult {
    if ((operator === 'between' || operator === 'is') && RANGE_REGEX.test(value)) {
        const [rMin, rMax] = value.split('-').map(v => parseFloat(v.trim()));
        const range = (definition as OntologyAttribute & { range?: [number, number] }).range;
        if (range && rMin !== undefined && rMax !== undefined && (rMin < range[0] || rMax > range[1])) return { isValid: false, message: `Range must be within ${range[0]}-${range[1]}` };
        return { isValid: true, message: '' };
    }
    if (value.trim() === '' || isNaN(Number(value))) return { isValid: false, message: 'Value must be a number' };
    const num = Number(value);
    const range = (definition as OntologyAttribute & { range?: [number, number] }).range;
    if (range && (num < range[0] || num > range[1])) return { isValid: false, message: `Value must be between ${range[0]} and ${range[1]}` };
    return { isValid: true, message: '' };
}

function validateEnum(value: string, definition: OntologyAttribute): PropertyValidationResult {
    return definition.options && !definition.options.includes(value)
        ? { isValid: false, message: `Expected one of: ${definition.options.join(', ')}` }
        : { isValid: true, message: '' };
}

function validateDate(value: string): PropertyValidationResult {
    return ISODATE_REGEX.test(value) && !isNaN(Date.parse(value))
        ? { isValid: true, message: '' }
        : { isValid: false, message: 'Invalid date format (YYYY-MM-DD)' };
}

function validateGeo(value: string): PropertyValidationResult {
    return GEO_REGEX.test(value)
        ? { isValid: true, message: '' }
        : { isValid: false, message: 'Invalid coordinates (lat, long)' };
}

const VALIDATORS: Record<string, (value: string, definition: OntologyAttribute, operator: string) => PropertyValidationResult> = {
    number: validateNumber,
    enum: validateEnum,
    date: validateDate,
    datetime: validateDate,
    geo: validateGeo,
};

export function validateAttributeValue(
    name: string,
    operator: string,
    value: string,
    definition?: OntologyAttribute
): PropertyValidationResult {
    if (!definition) return { isValid: true, message: 'Custom property' };
    const opResult = validateOperator(name, operator, definition);
    if (!opResult.isValid) return opResult;
    const validator = VALIDATORS[definition.type];
    return validator ? validator(value, definition, operator) : { isValid: true, message: '' };
}

// ============================================================================
// Property Validation
// ============================================================================

function validateNumericValues(property: Property): string[] {
    if (property.operator === 'range') {
        const value = property.values[0];
        if (value?.includes('-')) {
            const [min, max] = value.split('-').map(parseFloat);
            if (min === undefined || max === undefined || isNaN(min) || isNaN(max)) return [`Invalid range format: "${value}". Expected "min-max" numbers.`];
        }
        return [];
    }
    return property.values
        .filter(value => isNaN(parseFloat(value)) && !value.includes(':'))
        .map(value => `Operator "${property.operator}" requires numeric values. Got "${value}".`);
}

export function validatePropertyCore(
    property: Property,
    context: ValidationContext,
    requireAttribute: boolean = true
): NoteValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!property.key?.trim()) errors.push('Property key is required.');
    if (!property.values?.length) errors.push('Property must have at least one value.');

    const attr = context.getAttribute(property.key);
    if (!attr) {
        if (requireAttribute) errors.push(`Attribute '${property.key}' not found in ontology`);
    } else {
        const validOperators = context.getValidOperators(property.key);
        if (validOperators.length > 0 && !validOperators.includes(property.operator)) {
            errors.push(`Operator '${property.operator}' not valid for '${property.key}'`);
        }
        const enumOptions = context.getEnumOptions(property.key);
        if (enumOptions) {
            property.values
                .filter(v => !enumOptions.includes(v))
                .forEach(v => errors.push(`Value '${v}' not in enum options for '${property.key}'`));
        }
    }

    if (NUMERIC_OPERATORS.has(property.operator)) errors.push(...validateNumericValues(property));

    return { isValid: errors.length === 0, errors, warnings };
}

export function validateProperty(
    property: Property,
    ontology?: OntologyNode[] | OntologyService
): NoteValidationResult {
    const context = ontology ? createValidationContext(ontology) : {
        getAttribute: () => null,
        getValidOperators: () => [],
        getEnumOptions: () => null,
    };
    return validatePropertyCore(property, context, !!ontology);
}

// ============================================================================
// Note Validation
// ============================================================================

export function validateNote(note: Note, ontology: OntologyNode[]): NoteValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    const context = createValidationContext(ontology);
    const propertyResults = note.properties.map(p => validatePropertyCore(p, context, false));
    errors.push(...propertyResults.flatMap((r, i) => {
        const prop = note.properties[i];
        return r.isValid || !prop ? [] : r.errors.map(e => `Property '${prop.key}': ${e}`);
    }));
    warnings.push(...propertyResults.flatMap(r => r.warnings ?? []));

    const noteCanonicalKeys = new Set(note.properties.map(p => p.key));

    traverseTree(ontology, node => {
        if (node.requiredAttributes?.length) {
            const nodeKeys = Object.keys(node.attributes ?? {});
            if (nodeKeys.some(key => noteCanonicalKeys.has(key))) {
                for (const reqKey of node.requiredAttributes) {
                    if (!noteCanonicalKeys.has(reqKey)) errors.push(`Missing required property: '${reqKey}' (for ${node.label}).`);
                }
            }
        }
        return false;
    });

    return { isValid: errors.length === 0, errors, warnings };
}

// ============================================================================
// Type Inference
// ============================================================================

export const inferPropertyType = (_key: string, values: unknown[]): PropertyType => {
    if (!values?.length) return 'string';
    const counts = values.reduce<{ number: number; date: number }>((acc, v) => {
        if (typeof v === 'number') acc.number++;
        else {
            const valStr = String(v);
            if (!Number.isNaN(Number.parseFloat(valStr))) acc.number++;
            if (ISODATE_REGEX.test(valStr) && !Number.isNaN(Date.parse(valStr))) acc.date++;
        }
        return acc;
    }, { number: 0, date: 0 });
    const threshold = values.length * 0.8;
    if (counts.number >= threshold) return 'number';
    if (counts.date >= threshold) return 'date';
    return 'string';
};