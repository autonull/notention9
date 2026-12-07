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
export const commsDomain: OntologyNode[] = [
    {
        id: 'comms',
        label: 'Communications',
        description: 'Communication equipment, networks, and capabilities.',
        children: [
            {
                id: 'comms-device',
                label: 'Communications Device',
                description: 'A radio, phone, or other communication device.',
                requiredAttributes: ['deviceType', 'range'],
                attributes: {
                    deviceType: {
                        type: 'enum',
                        options: ['hf-radio', 'vhf-radio', 'uhf-radio', 'cb-radio', 'fm-radio', 'satellite-phone', 'cell-phone', 'mesh-radio', 'lorawan', 'wifi', 'internet', 'courier', 'signal-mirror', 'flares', 'whistle', 'other'],
                        description: 'Type of communication device.',
                        icon: 'radio',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    name: {
                        type: 'string',
                        description: 'Device identifier.',
                        icon: 'tag',
                        operators: { real: ['is', 'contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    range: {
                        type: 'number',
                        description: 'Effective range.',
                        icon: 'navigation',
                        operators: { real: ['is', 'greater than', 'less than', 'between'], imaginary: [] },
                        numericOptions: { unit: 'km', precision: 1 },
                        role: 'constraint'
                    },
                    frequency: {
                        type: 'string',
                        description: 'Operating frequency/channel.',
                        icon: 'wave',
                        operators: { real: ['is', 'contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    power: {
                        type: 'number',
                        description: 'Transmit power in watts.',
                        icon: 'zap',
                        operators: { real: ['is', 'greater than', 'less than'], imaginary: [] },
                        numericOptions: { unit: 'W', precision: 1 },
                        role: 'fact'
                    },
                    encryption: {
                        type: 'boolean',
                        description: 'Supports encryption.',
                        icon: 'lock',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    powerSource: {
                        type: 'enum',
                        options: ['battery', 'rechargeable', 'solar', 'hand-crank', 'vehicle', 'mains', 'generator'],
                        description: 'Power source.',
                        icon: 'battery',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    batteryLife: {
                        type: 'number',
                        description: 'Battery life in hours.',
                        icon: 'battery',
                        operators: { real: ['is', 'greater than', 'less than'], imaginary: [] },
                        numericOptions: { unit: 'hours', precision: 1 },
                        role: 'fact'
                    },
                    location: {
                        type: 'geo',
                        description: 'Device location.',
                        icon: 'map-pin',
                        operators: { real: ['is', 'contains', 'near'], imaginary: [] },
                        role: 'fact'
                    },
                    owner: {
                        type: 'string',
                        description: 'Owner or operator.',
                        icon: 'user',
                        operators: { real: ['is', 'contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    condition: {
                        type: 'enum',
                        options: ['operational', 'degraded', 'damaged', 'inoperable', 'charging'],
                        description: 'Device condition.',
                        icon: 'wrench',
                        operators: { real: ['is'], imaginary: ['is not'] },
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
            },
            {
                id: 'comms-network',
                label: 'Communications Network',
                description: 'A communication network or relay.',
                requiredAttributes: ['networkType'],
                attributes: {
                    networkType: {
                        type: 'enum',
                        options: ['mesh', 'repeater', 'satellite', 'cellular', 'internet', 'hf-network', 'vhf-network', 'packet-radio', 'aprs', 'mesh-bridge', 'other'],
                        description: 'Type of network.',
                        icon: 'globe',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    name: {
                        type: 'string',
                        description: 'Network name.',
                        icon: 'tag',
                        operators: { real: ['is', 'contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    coverage: {
                        type: 'string',
                        description: 'Coverage area description.',
                        icon: 'map',
                        operators: { real: ['contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    relays: {
                        type: 'string',
                        description: 'Known relay nodes (JSON).',
                        icon: 'share-2',
                        operators: { real: ['contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    encryption: {
                        type: 'boolean',
                        description: 'Network supports encryption.',
                        icon: 'lock',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    access: {
                        type: 'enum',
                        options: ['open', 'restricted', 'private', 'invite-only'],
                        description: 'Network access level.',
                        icon: 'lock',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    status: {
                        type: 'enum',
                        options: ['operational', 'degraded', 'down', 'maintenance'],
                        description: 'Network status.',
                        icon: 'activity',
                        operators: { real: ['is'], imaginary: ['is not'] },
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

/**
 * All GSS survival domains combined
 */