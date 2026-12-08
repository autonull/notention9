/**
 * Shared Schema Utilities
 * Common schema generation, attribute lookup, and validation functions
 */

import type { OntologyNode, OntologyAttribute } from '../../types/index.js';
import { collectKeys, findAttributeDef } from './utils.js';

// --- Schema generation ---

export interface ExtractionSchema {
    type: 'object';
    properties: Record<string, PropertySchema>;
    required: string[];
    additionalProperties: false;
}

export interface PropertySchema {
    type: 'string' | 'number' | 'boolean' | 'array' | 'object';
    description?: string | undefined;
    enum?: string[];
    items?: PropertySchema;
    properties?: Record<string, PropertySchema>;
    minimum?: number;
    maximum?: number;
    pattern?: string;
    minLength?: number;
    maxLength?: number;
}

/**
 * Find attribute in ontology tree
 */
export function findAttributeInOntology(ontology: OntologyNode[], key: string): OntologyAttribute | undefined {
    return findAttributeDef(key, ontology);
}

/**
 * Check if a key is required in ontology (via requiredAttributes on nodes)
 */
export function isRequiredInOntology(ontology: OntologyNode[], key: string): boolean {
    for (const node of ontology) {
        if (node.requiredAttributes?.includes(key)) {
            return true;
        }
        if (node.children) {
            if (isRequiredInOntology(node.children, key)) return true;
        }
    }
    return false;
}

/**
 * Map ontology type to JSON schema type
 */
export function mapType(ontologyType: string): PropertySchema['type'] {
    switch (ontologyType) {
        case 'number':
        case 'quantity':
            return 'number';
        case 'boolean':
            return 'boolean';
        case 'enum':
            return 'string';
        case 'array':
            return 'array';
        case 'string':
        default:
            return 'string';
    }
}

/**
 * Convert ontology attribute to JSON schema property
 */
export function attributeToSchema(attr: OntologyAttribute, _ontology: OntologyNode[]): PropertySchema {
    const base: PropertySchema = {
        type: mapType(attr.type),
        description: attr.description,
    };

    if (attr.type === 'enum' && attr.options && attr.options.length > 0) {
        base.enum = attr.options;
    }

    if (attr.type === 'quantity') {
        base.type = 'object';
        base.properties = {
            value: { type: 'number' },
            unit: { type: 'string' },
        };
    }

    // Use numericOptions from ontology attribute
    if (attr.numericOptions) {
        if (attr.numericOptions.min !== undefined) {
            base.minimum = attr.numericOptions.min;
        }
        if (attr.numericOptions.max !== undefined) {
            base.maximum = attr.numericOptions.max;
        }
    }

    if (attr.description) {
        base.description = attr.description;
    }

    return base;
}

/**
 * Generate JSON Schema from ontology for extraction validation
 */
export function generateExtractionSchema(ontology: OntologyNode[]): ExtractionSchema {
    const properties: Record<string, PropertySchema> = {};
    const required: string[] = [];

    const keys = collectKeys(ontology);

    for (const key of keys) {
        const attr = findAttributeInOntology(ontology, key);
        if (!attr) continue;

        const propSchema = attributeToSchema(attr, ontology);
        properties[key] = propSchema;

        // Check if required via requiredAttributes on parent nodes
        if (isRequiredInOntology(ontology, key)) {
            required.push(key);
        }
    }

    return {
        type: 'object',
        properties,
        required,
        additionalProperties: false,
    };
}

/**
 * Convert ExtractionSchema to human-readable prompt format
 */
export function schemaToPrompt(schema: ExtractionSchema): string {
    const lines = ['{'];
    for (const [key, prop] of Object.entries(schema.properties)) {
        const required = schema.required.includes(key) ? ' (required)' : '';
        let desc = `${key}: ${prop.type}${required}`;
        if (prop.description) desc += ` - ${prop.description}`;
        if (prop.enum) desc += ` [enum: ${prop.enum.join(', ')}]`;
        if (prop.pattern) desc += ` [pattern: ${prop.pattern}]`;
        if (prop.minimum !== undefined || prop.maximum !== undefined) {
            desc += ` [range: ${prop.minimum ?? '-∞'} to ${prop.maximum ?? '∞'}]`;
        }
        lines.push(`  ${desc}`);
    }
    lines.push('}');
    return lines.join('\n');
}

/**
 * Convert ExtractionSchema to Validation Library JSON Schema
 */
export function extractionSchemaToJsonSchema(schema: ExtractionSchema): { kind: 'json'; schema: Record<string, unknown> } {
    const properties: Record<string, unknown> = {};
    
    for (const [key, prop] of Object.entries(schema.properties)) {
        properties[key] = propertySchemaToJsonSchema(prop);
    }

    return {
        kind: 'json',
        schema: {
            type: 'object',
            properties,
            required: schema.required,
            additionalProperties: schema.additionalProperties,
        },
    };
}

function propertySchemaToJsonSchema(prop: PropertySchema): Record<string, unknown> {
    const result: Record<string, unknown> = { type: prop.type };
    
    if (prop.description) result.description = prop.description;
    if (prop.enum) result.enum = prop.enum;
    if (prop.minimum !== undefined) result.minimum = prop.minimum;
    if (prop.maximum !== undefined) result.maximum = prop.maximum;
    if (prop.pattern) result.pattern = prop.pattern;
    if (prop.minLength !== undefined) result.minLength = prop.minLength;
    if (prop.maxLength !== undefined) result.maxLength = prop.maxLength;
    if (prop.items) result.items = propertySchemaToJsonSchema(prop.items);
    if (prop.properties) {
        const nestedProps: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(prop.properties)) {
            nestedProps[k] = propertySchemaToJsonSchema(v);
        }
        result.properties = nestedProps;
    }
    
    return result;
}

// --- Default examples for extraction prompts ---

export interface ExtractionExample {
    input: string;
    output: Record<string, unknown>;
}

export function getDefaultExamples(ontology: OntologyNode[]): ExtractionExample[] {
    return [
        {
            input: 'Send to john@example.com via email',
            output: { to: 'john@example.com', channel: 'email' },
        },
        {
            input: 'Budget under $5000',
            output: { budget: { value: 5000, unit: 'USD' } },
        },
        {
            input: 'Meeting with John tomorrow at 2pm',
            output: { who: 'John', when: 'tomorrow 2pm' },
        },
    ];
}