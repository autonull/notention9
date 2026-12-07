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
export const transportDomain: OntologyNode[] = [
    {
        id: 'transport',
        label: 'Transport',
        description: 'Vehicles, routes, and movement capabilities.',
        children: [
            {
                id: 'vehicle',
                label: 'Vehicle',
                description: 'A transport vehicle.',
                requiredAttributes: ['vehicleType', 'capacity'],
                attributes: {
                    vehicleType: {
                        type: 'enum',
                        options: ['foot', 'bicycle', 'motorcycle', 'atv', 'car', 'truck', 'van', 'bus', 'boat', 'ship', 'helicopter', 'plane', 'drone', 'animal', 'handcart', 'wheelchair', 'other'],
                        description: 'Type of vehicle.',
                        icon: 'truck',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    name: {
                        type: 'string',
                        description: 'Vehicle identifier.',
                        icon: 'tag',
                        operators: { real: ['is', 'contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    capacity: {
                        type: 'number',
                        description: 'Passenger + cargo capacity.',
                        icon: 'users',
                        operators: { real: ['is', 'greater than', 'less than', 'between'], imaginary: [] },
                        numericOptions: { unit: 'people', precision: 0 },
                        role: 'constraint'
                    },
                    cargoCapacity: {
                        type: 'number',
                        description: 'Cargo capacity in kg.',
                        icon: 'package',
                        operators: { real: ['is', 'greater than', 'less than'], imaginary: [] },
                        numericOptions: { unit: 'kg', precision: 0 },
                        role: 'fact'
                    },
                    fuelType: {
                        type: 'enum',
                        options: ['gasoline', 'diesel', 'electric', 'hybrid', 'propane', 'solar', 'human', 'animal', 'none'],
                        description: 'Fuel type.',
                        icon: 'fuel',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    fuelCapacity: {
                        type: 'number',
                        description: 'Fuel capacity.',
                        icon: 'fuel',
                        operators: { real: ['is', 'greater than', 'less than'], imaginary: [] },
                        numericOptions: { unit: 'liters', precision: 1 },
                        role: 'fact'
                    },
                    fuelLevel: {
                        type: 'number',
                        description: 'Current fuel level.',
                        icon: 'fuel',
                        operators: { real: ['is', 'greater than', 'less than'], imaginary: [] },
                        numericOptions: { unit: 'liters', precision: 1 },
                        role: 'fact'
                    },
                    range: {
                        type: 'number',
                        description: 'Operational range on current fuel.',
                        icon: 'navigation',
                        operators: { real: ['is', 'greater than', 'less than'], imaginary: [] },
                        numericOptions: { unit: 'km', precision: 0 },
                        role: 'fact'
                    },
                    offRoad: {
                        type: 'boolean',
                        description: 'Off-road capability.',
                        icon: 'mountain',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    armored: {
                        type: 'boolean',
                        description: 'Armored vehicle.',
                        icon: 'shield',
                        operators: { real: ['is'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    location: {
                        type: 'geo',
                        description: 'Current location.',
                        icon: 'map-pin',
                        operators: { real: ['is', 'near'], imaginary: [] },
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
                        options: ['operational', 'degraded', 'damaged', 'inoperable', 'maintenance'],
                        description: 'Vehicle condition.',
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
                id: 'route',
                label: 'Route',
                description: 'A known travel route.',
                requiredAttributes: ['start', 'end'],
                attributes: {
                    name: {
                        type: 'string',
                        description: 'Route name.',
                        icon: 'tag',
                        operators: { real: ['is', 'contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    start: {
                        type: 'geo',
                        description: 'Start coordinates.',
                        icon: 'map-pin',
                        operators: { real: ['is', 'near'], imaginary: [] },
                        role: 'constraint'
                    },
                    end: {
                        type: 'geo',
                        description: 'End coordinates.',
                        icon: 'map-pin',
                        operators: { real: ['is', 'near'], imaginary: [] },
                        role: 'constraint'
                    },
                    waypoints: {
                        type: 'string',
                        description: 'Intermediate waypoints (JSON array of coordinates).',
                        icon: 'map',
                        operators: { real: ['contains'], imaginary: ['is not'] },
                        role: 'fact'
                    },
                    distance: {
                        type: 'number',
                        description: 'Route distance.',
                        icon: 'navigation',
                        operators: { real: ['is', 'greater than', 'less than'], imaginary: [] },
                        numericOptions: { unit: 'km', precision: 1 },
                        role: 'fact'
                    },
                    estimatedTime: {
                        type: 'number',
                        description: 'Estimated travel time in minutes.',
                        icon: 'clock',
                        operators: { real: ['is', 'greater than', 'less than'], imaginary: [] },
                        numericOptions: { unit: 'min', precision: 0 },
                        role: 'fact'
                    },
                    difficulty: {
                        type: 'enum',
                        options: ['easy', 'moderate', 'difficult', 'extreme', 'impassable'],
                        description: 'Route difficulty.',
                        icon: 'alert-triangle',
                        operators: { real: ['is', 'greater than', 'less than'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    hazards: {
                        type: 'string',
                        description: 'Known hazards on route.',
                        icon: 'alert-triangle',
                        operators: { real: ['contains'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    vehicleTypes: {
                        type: 'string',
                        description: 'Suitable vehicle types (comma-separated).',
                        icon: 'truck',
                        operators: { real: ['contains'], imaginary: ['is not'] },
                        role: 'constraint'
                    },
                    lastVerified: {
                        type: 'datetime',
                        description: 'When route was last verified.',
                        icon: 'calendar',
                        operators: { real: ['is', 'before', 'after'], imaginary: [] },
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
// COMMS DOMAIN - Communication capabilities
// ============================================================================