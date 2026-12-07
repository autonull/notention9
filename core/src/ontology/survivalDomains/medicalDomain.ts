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
export const medicalDomain: OntologyNode[] = [
    {
        id: 'medical',
        label: 'Medical',
        description: 'Health conditions, medical needs, and care capabilities.',
        children: [
            {
                id: 'medical-condition',
                label: 'Medical Condition',
                description: 'A health condition affecting a person.',
                requiredAttributes: ['conditionType', 'severity'],
                attributes: {
                    conditionType: {
                        type: 'enum',
                        options: ['diabetes', 'cardiac', 'respiratory', 'mobility', 'cognitive', 'allergy', 'infection', 'injury', 'pregnancy', 'pediatric', 'geriatric', 'psychiatric', 'immunocompromised', 'dialysis', 'oxygen-dependent', 'other'],
                        description: 'Type of medical condition.',
                        icon: 'heart',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    severity: {
                        type: 'enum',
                        options: ['critical', 'severe', 'moderate', 'mild', 'controlled', 'resolved'],
                        description: 'Severity of the condition.',
                        icon: 'alert-triangle',
                        operators: { real: ['is', 'greater than', 'less than'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    personId: {
                        type: 'string',
                        description: 'ID of the person with the condition.',
                        icon: 'user',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    diagnosedAt: {
                        type: 'datetime',
                        description: 'When the condition was diagnosed.',
                        icon: 'calendar',
                        operators: { real: ['is', 'before', 'after'], imaginary: [] },
                        role: 'fact'
                    },
                    medications: {
                        type: 'string',
                        description: 'Current medications (comma-separated).',
                        icon: 'pill',
                        operators: { real: ['contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    equipmentNeeded: {
                        type: 'string',
                        description: 'Medical equipment required (e.g., insulin pump, CPAP, oxygen).',
                        icon: 'briefcase',
                        operators: { real: ['contains'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    suppliesNeeded: {
                        type: 'string',
                        description: 'Ongoing supply needs (e.g., test strips, catheters, dressings).',
                        icon: 'package',
                        operators: { real: ['contains'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    careRequirements: {
                        type: 'string',
                        description: 'Care requirements (e.g., "needs assistance with mobility", "requires refrigerated meds").',
                        icon: 'user-check',
                        operators: { real: ['contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    emergencyContact: {
                        type: 'string',
                        description: 'Emergency contact for this person.',
                        icon: 'phone',
                        operators: { real: ['is', 'contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    notes: {
                        type: 'string',
                        description: 'Additional medical details.',
                        icon: 'file-text',
                        operators: { real: ['contains'], imaginary: ['is not'] },
                        role: 'fact'
                    }
                }
            },
            {
                id: 'medical-capability',
                label: 'Medical Capability',
                description: 'Medical skills, supplies, or facilities available.',
                requiredAttributes: ['capabilityType'],
                attributes: {
                    capabilityType: {
                        type: 'enum',
                        options: ['first-aid', 'emt', 'paramedic', 'nurse', 'physician', 'surgeon', 'dental', 'veterinary', 'pharmacy', 'laboratory', 'imaging', 'dialysis', 'oxygen', 'ventilator', 'defibrillator', 'ultrasound', 'telemedicine', 'other'],
                        description: 'Type of medical capability.',
                        icon: 'stethoscope',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    personId: {
                        type: 'string',
                        description: 'ID of person with this capability.',
                        icon: 'user',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    groupId: {
                        type: 'string',
                        description: 'ID of group with this capability.',
                        icon: 'users',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    location: {
                        type: 'geo',
                        description: 'Location where capability is available.',
                        icon: 'map-pin',
                        operators: { real: ['is', 'near'], imaginary: [] },
                        role: 'fact'
                    },
                    supplies: {
                        type: 'string',
                        description: 'Available medical supplies.',
                        icon: 'package',
                        operators: { real: ['contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    equipment: {
                        type: 'string',
                        description: 'Available medical equipment.',
                        icon: 'briefcase',
                        operators: { real: ['contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    capacity: {
                        type: 'number',
                        description: 'Patient capacity per day.',
                        icon: 'users',
                        operators: { real: ['is', 'greater than', 'less than'], imaginary: [] },
                        numericOptions: { unit: 'patients/day', precision: 0 },
                        role: 'fact'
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
// TRANSPORT DOMAIN - Movement and logistics
// ============================================================================