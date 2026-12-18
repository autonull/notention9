import type {OntologyNode, OntologyAttribute, Note} from '@notention/core';

export interface SelectorProps {
    propertyKey: string;
    propertyDef: OntologyAttribute;
    currentValue: string;
    onChange: (value: string) => void;
    ontology: OntologyNode[];
    note: Note;
    onPickLocation?: () => Promise<string> | void;
    onPickTime?: (key: string) => void;
}

export interface PropertySelector {
    id: string;
    label: string;
    description: string;
    matches: (propertyKey: string, propertyDef: OntologyAttribute) => boolean;
    render: (props: SelectorProps) => React.ReactNode;
    priority: number;
}