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
export const shelterDomain: OntologyNode[] = [
    {
        id: 'shelter',
        label: 'Shelter',
        description: 'Protective structures, buildings, and safe locations.',
        children: [
            {
                id: 'shelter-site',
                label: 'Shelter Site',
                description: 'A location suitable for shelter.',
                requiredAttributes: ['shelterType', 'capacity'],
                attributes: {
                    shelterType: {
                        type: 'enum',
                        options: ['building', 'bunker', 'cave', 'vehicle', 'tent', 'improvised', 'underground', 'elevated', 'watercraft', 'aircraft'],
                        description: 'Type of shelter.',
                        icon: 'home',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    name: {
                        type: 'string',
                        description: 'Name or identifier of the shelter.',
                        icon: 'tag',
                        operators: { real: ['is', 'contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    capacity: {
                        type: 'number',
                        description: 'Maximum number of occupants.',
                        icon: 'users',
                        operators: { real: ['is', 'greater than', 'less than', 'between'], imaginary: [] },
                        numericOptions: { unit: 'people', precision: 0 },
                        role: 'constraint'
                    },
                    currentOccupancy: {
                        type: 'number',
                        description: 'Current number of occupants.',
                        icon: 'users',
                        operators: { real: ['is', 'greater than', 'less than'], imaginary: [] },
                        numericOptions: { unit: 'people', precision: 0 },
                        role: 'fact'
                    },
                    location: {
                        type: 'geo',
                        description: 'GPS coordinates of shelter.',
                        icon: 'map-pin',
                        operators: { real: ['is', 'near'], imaginary: [] },
                        role: 'constraint'
                    },
                    protectionLevel: {
                        type: 'enum',
                        options: ['none', 'weather', 'fallout', 'blast', 'chemical', 'biological', 'comprehensive'],
                        description: 'Level of protection provided.',
                        icon: 'shield',
                        operators: { real: ['is', 'greater than', 'less than'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    hasWater: {
                        type: 'boolean',
                        description: 'Access to water at shelter.',
                        icon: 'droplet',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    hasPower: {
                        type: 'boolean',
                        description: 'Access to power at shelter.',
                        icon: 'zap',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    hasSanitation: {
                        type: 'boolean',
                        description: 'Sanitation facilities available.',
                        icon: 'toilet',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    hasMedical: {
                        type: 'boolean',
                        description: 'Medical supplies or facilities at shelter.',
                        icon: 'cross',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    hasComms: {
                        type: 'boolean',
                        description: 'Communication equipment at shelter.',
                        icon: 'radio',
                        operators: { real: ['is'], imaginary: ['is not'] },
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
                        description: 'Access level.',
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
            }
        ]
    }
];

// ============================================================================
// MEDICAL DOMAIN - Health-related needs and capabilities
// ============================================================================