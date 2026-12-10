import type { OntologyNode, OntologyAttribute, PropertyType } from '../types/index.js';
import { getEffectiveOperators, getAllOperators } from './operators.js';

/**
 * Widget type mapping for UI generation
 */
export const WidgetType = {
    textInput: 'text-input',
    numberInput: 'number-input',
    datetimePicker: 'datetime-picker',
    datePicker: 'date-picker',
    mapPicker: 'map-picker',
    dropdown: 'dropdown',
    contactSelector: 'contact-selector',
    toggle: 'toggle',
} as const;

export type WidgetType = typeof WidgetType[keyof typeof WidgetType];

/**
 * Widget metadata structure - used as return type for buildWidgetMetadata
 * Not exported at runtime - only used as TypeScript type annotation
 */
type WidgetMetadata = {
    type: WidgetType;
    icon?: string | undefined;
    options?: string[] | undefined;  // For dropdowns
    operators: string[];
};

export const WIDGET_MAPPING: Record<string, WidgetType> = {
    'string': WidgetType.textInput,
    'number': WidgetType.numberInput,
    'datetime': WidgetType.datetimePicker,
    'date': WidgetType.datePicker,
    'geo': WidgetType.mapPicker,
    'enum': WidgetType.dropdown,
    'boolean': WidgetType.toggle,
    'relationship': WidgetType.contactSelector
};

/**
 * Build widget metadata for an ontology attribute
 */
export function buildWidgetMetadata(
    attribute: OntologyAttribute
): WidgetMetadata {
    const widgetType = WIDGET_MAPPING[attribute.type] || 'text-input';

    return {
        type: widgetType,
        icon: attribute.icon,
        options: attribute.type === 'enum' ? attribute.options : undefined,
        operators: getAllOperators(attribute)
    };
}

/**
 * Get all attributes that support a specific operator
 */
export function getAttributesByOperator(
    attributeIndex: Map<string, OntologyAttribute>,
    operator: string
): Array<{ key: string; attribute: OntologyAttribute }> {
    return Array.from(attributeIndex)
        .filter(([_, attr]) => getAllOperators(attr).includes(operator))
        .map(([key, attribute]) => ({ key, attribute }));
}

/**
 * Get enum options for an attribute
 */
export function getEnumOptions(
    attributeIndex: Map<string, OntologyAttribute>,
    attributeKey: string
): string[] | null {
    const attr = attributeIndex.get(attributeKey);
    if (!attr || attr.type !== 'enum') return null;
    return attr.options || [];
}

/**
 * Get all attributes of a specific type
 */
export function getAttributesByType(
    attributeIndex: Map<string, OntologyAttribute>,
    type: string
): Map<string, OntologyAttribute> {
    return new Map(
        Array.from(attributeIndex.entries()).filter(([_, attr]) => attr.type === type)
    );
}

/**
 * Get valid operators for an attribute
 */
export function getValidOperators(
    attributeIndex: Map<string, OntologyAttribute>,
    attributeKey: string,
    type: 'real' | 'imaginary' | 'all' = 'all'
): string[] {
    const attr = attributeIndex.get(attributeKey);
    if (!attr) return [];

    const operators = getEffectiveOperators(attr);
    switch (type) {
        case 'real': return operators.real;
        case 'imaginary': return operators.imaginary;
        default: return [...operators.real, ...operators.imaginary];
    }
}
