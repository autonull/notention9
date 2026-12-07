import type { OntologyNode } from '../../types/index.js';

/**
 * GSS (General Survival System) Ontology Domains
 * 
 * These domains provide the vocabulary for survival coordination:
 * - hazard: Environmental dangers and threats
 * - resource: Consumable and durable supplies
 * - shelter: Protective structures and locations
 * - medical: Health-related needs and capabilities
 * - transport: Movement and logistics
 * - comms: Communication capabilities
 */

// ============================================================================
// HAZARD DOMAIN - Environmental dangers and threats
// ============================================================================

// ============================================================================
export const resourceDomain: OntologyNode[] = [
    {
        id: 'resource',
        label: 'Resource',
        description: 'Consumable supplies, equipment, and caches.',
        children: [
            {
                id: 'resource-cache',
                label: 'Resource Cache',
                description: 'A stored or discovered cache of resources.',
                requiredAttributes: ['resourceType', 'quantity'],
                attributes: {
                    resourceType: {
                        type: 'enum',
                        options: ['water', 'food', 'medical', 'fuel', 'ammunition', 'tools', 'shelter-material', 'clothing', 'communication', 'power', 'sanitation', 'other'],
                        description: 'Category of resource.',
                        icon: 'package',
                        operators: { real: ['is', 'contains'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    name: {
                        type: 'string',
                        description: 'Specific name of resource (e.g., "MRE", "IV bags", "5.56mm").',
                        icon: 'tag',
                        operators: { real: ['is', 'contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    quantity: {
                        type: 'number',
                        description: 'Amount available.',
                        icon: 'hash',
                        operators: { real: ['is', 'greater than', 'less than', 'between'], imaginary: [] },
                        numericOptions: { unit: 'units', precision: 0 },
                        role: 'constraint'
                    },
                    unit: {
                        type: 'enum',
                        options: ['liters', 'kilograms', 'units', 'days', 'rounds', 'watts', 'volts', 'meters', 'square-meters'],
                        description: 'Unit of measurement.',
                        icon: 'ruler',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    location: {
                        type: 'geo',
                        description: 'Location of the cache.',
                        icon: 'map-pin',
                        operators: { real: ['is', 'near'], imaginary: [] },
                        role: 'constraint'
                    },
                    condition: {
                        type: 'enum',
                        options: ['sealed', 'good', 'damaged', 'expired', 'compromised'],
                        description: 'Condition of the resource.',
                        icon: 'check-circle',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    expiresAt: {
                        type: 'datetime',
                        description: 'Expiration date if applicable.',
                        icon: 'calendar',
                        operators: { real: ['is', 'before', 'after'], imaginary: [] },
                        role: 'fact'
                    },
                    owner: {
                        type: 'string',
                        description: 'Owner or controlling group.',
                        icon: 'users',
                        operators: { real: ['is', 'contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    access: {
                        type: 'enum',
                        options: ['open', 'restricted', 'private', 'contested'],
                        description: 'Access level for the cache.',
                        icon: 'lock',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    notes: {
                        type: 'string',
                        description: 'Additional details.',
                        icon: 'file-text',
                        operators: { real: ['contains'], imaginary: ['is not'] },
                        role: 'fact'
                    }
                }
            },
            {
                id: 'resource-need',
                label: 'Resource Need',
                description: 'A stated need for a resource by a person or group.',
                requiredAttributes: ['resourceType', 'quantity', 'urgency'],
                attributes: {
                    resourceType: {
                        type: 'enum',
                        options: ['water', 'food', 'medical', 'fuel', 'ammunition', 'tools', 'shelter-material', 'clothing', 'communication', 'power', 'sanitation', 'other'],
                        description: 'Category of resource needed.',
                        icon: 'package',
                        operators: { real: ['is', 'contains'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    name: {
                        type: 'string',
                        description: 'Specific resource name.',
                        icon: 'tag',
                        operators: { real: ['is', 'contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    quantity: {
                        type: 'number',
                        description: 'Amount needed.',
                        icon: 'hash',
                        operators: { real: ['is', 'greater than', 'less than', 'between'], imaginary: [] },
                        numericOptions: { unit: 'units', precision: 0 },
                        role: 'constraint'
                    },
                    unit: {
                        type: 'enum',
                        options: ['liters', 'kilograms', 'units', 'days', 'rounds', 'watts', 'volts', 'meters', 'square-meters'],
                        description: 'Unit of measurement.',
                        icon: 'ruler',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    urgency: {
                        type: 'enum',
                        options: ['critical', 'urgent', 'normal', 'low'],
                        description: 'Urgency of the need.',
                        icon: 'alert-triangle',
                        operators: { real: ['is', 'greater than', 'less than'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    personId: {
                        type: 'string',
                        description: 'ID of person with the need.',
                        icon: 'user',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    groupId: {
                        type: 'string',
                        description: 'ID of group with the need.',
                        icon: 'users',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    deadline: {
                        type: 'datetime',
                        description: 'When the need must be met.',
                        icon: 'clock',
                        operators: { real: ['is', 'contains', 'before', 'after', 'less than'], imaginary: [] },
                        role: 'constraint'
                    },
                    notes: {
                        type: 'string',
                        description: 'Additional details.',
                        icon: 'file-text',
                        operators: { real: ['contains'], imaginary: ['is not'] },
                        role: 'fact'
                    }
                }
            }
        ]
    }
];

// ============================================================================
// SHELTER DOMAIN - Protective structures and locations
// ============================================================================