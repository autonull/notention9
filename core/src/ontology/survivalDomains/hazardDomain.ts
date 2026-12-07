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
export const hazardDomain: OntologyNode[] = [
    {
        id: 'hazard',
        label: 'Hazard',
        description: 'Environmental dangers, threats, and exclusion zones.',
        children: [
            {
                id: 'hazard-zone',
                label: 'Hazard Zone',
                description: 'A geographic area with a specific hazard.',
                requiredAttributes: ['hazardType', 'severity'],
                attributes: {
                    hazardType: {
                        type: 'enum',
                        options: ['radiation', 'chemical', 'biological', 'fire', 'flood', 'structural', 'violence', 'fallout', 'contamination', 'extreme-heat', 'extreme-cold', 'storm', 'landslide', 'other'],
                        description: 'Type of hazard present.',
                        icon: 'radiation',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    severity: {
                        type: 'enum',
                        options: ['lethal', 'severe', 'moderate', 'low', 'negligible'],
                        description: 'Severity level of the hazard.',
                        icon: 'alert-triangle',
                        operators: { real: ['is', 'greater than', 'less than'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    radius: {
                        type: 'number',
                        description: 'Radius of hazard zone in meters.',
                        icon: 'circle',
                        operators: { real: ['is', 'less than', 'greater than', 'between'], imaginary: ['is not'] },
                        numericOptions: { unit: 'm', precision: 0 },
                        role: 'fact'
                    },
                    center: {
                        type: 'geo',
                        description: 'Center coordinates of hazard zone.',
                        icon: 'map-pin',
                        operators: { real: ['is', 'near'], imaginary: [] },
                        role: 'fact'
                    },
                    detectedAt: {
                        type: 'datetime',
                        description: 'When the hazard was detected.',
                        icon: 'clock',
                        operators: { real: ['is', 'before', 'after'], imaginary: [] },
                        role: 'fact'
                    },
                    source: {
                        type: 'string',
                        description: 'Source of hazard detection (sensor, report, official).',
                        icon: 'database',
                        operators: { real: ['is', 'contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    expiresAt: {
                        type: 'datetime',
                        description: 'When the hazard is expected to clear (if known).',
                        icon: 'clock',
                        operators: { real: ['is', 'before', 'after'], imaginary: [] },
                        role: 'fact'
                    },
                    notes: {
                        type: 'string',
                        description: 'Additional details about the hazard.',
                        icon: 'file-text',
                        operators: { real: ['contains'], imaginary: ['is not'] },
                        role: 'fact'
                    }
                }
            },
            {
                id: 'hazard-exposure',
                label: 'Hazard Exposure',
                description: 'Record of a person or group being exposed to a hazard.',
                requiredAttributes: ['personId', 'hazardType', 'duration'],
                attributes: {
                    personId: {
                        type: 'string',
                        description: 'ID of the exposed person.',
                        icon: 'user',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    hazardType: {
                        type: 'enum',
                        options: ['radiation', 'chemical', 'biological', 'fire', 'flood', 'structural', 'violence', 'fallout', 'contamination', 'extreme-heat', 'extreme-cold', 'storm', 'landslide', 'other'],
                        description: 'Type of hazard encountered.',
                        icon: 'radiation',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    severity: {
                        type: 'enum',
                        options: ['lethal', 'severe', 'moderate', 'low', 'negligible'],
                        description: 'Severity of exposure.',
                        icon: 'alert-triangle',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    duration: {
                        type: 'number',
                        description: 'Duration of exposure in minutes.',
                        icon: 'clock',
                        operators: { real: ['is', 'less than', 'greater than'], imaginary: [] },
                        numericOptions: { unit: 'min', precision: 0 },
                        role: 'fact'
                    },
                    protectionUsed: {
                        type: 'boolean',
                        description: 'Whether protective equipment was used.',
                        icon: 'shield',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    protectionType: {
                        type: 'string',
                        description: 'Type of protection used (e.g., N95, hazmat, lead).',
                        icon: 'shield',
                        operators: { real: ['is', 'contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    symptoms: {
                        type: 'string',
                        description: 'Observed symptoms after exposure.',
                        icon: 'heart',
                        operators: { real: ['contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    timestamp: {
                        type: 'datetime',
                        description: 'When exposure occurred.',
                        icon: 'clock',
                        operators: { real: ['is', 'before', 'after'], imaginary: [] },
                        role: 'fact'
                    }
                }
            }
        ]
    }
];

// ============================================================================
// RESOURCE DOMAIN - Consumable and durable supplies
// ============================================================================