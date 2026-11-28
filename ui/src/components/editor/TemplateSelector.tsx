import React, {useMemo} from 'react';
import type {OntologyNode} from '@notention/core';
import {CubeIcon} from '../ui/icons';

interface TemplateSelectorProps {
    ontology: OntologyNode[];
    onSelect: (template: OntologyNode) => void;
    onClose: () => void;
}

const collectTemplates = (nodes: OntologyNode[]): OntologyNode[] =>
    nodes.flatMap(node => [
        ...(node.actionLabel && node.attributes ? [node] : []),
        ...collectTemplates(node.children ?? []),
    ]);

export function TemplateSelector({ontology, onSelect, onClose}: TemplateSelectorProps) {
    const templates = useMemo(() => collectTemplates(ontology), [ontology]);

    return (
        <div
            className="absolute top-14 left-4 z-50 bg-[var(--app-raised)] border border-[var(--app-line)] rounded-lg shadow-[var(--app-shadow)] p-4 w-64 animate-fade-in">
            <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-bold text-[var(--app-text-secondary)] flex items-center gap-2">
                    <CubeIcon className="w-4 h-4"/>
                    Templates
                </h3>
                <button onClick={onClose} className="text-[var(--app-muted)] hover:text-[var(--app-text)]" aria-label="Close templates">&times;</button>
            </div>
            <div className="flex flex-col gap-2">
                {templates.map(template => (
                    <button
                        key={template.id}
                        onClick={() => onSelect(template)}
                        className="text-left text-sm p-2 hover:bg-[var(--app-hover)] rounded text-[var(--app-text-secondary)] hover:text-[var(--app-text)] transition-colors"
                    >
                        <div className="font-medium">{template.actionLabel}</div>
                        <div className="text-xs text-[var(--app-muted)]">{template.description ?? template.label}</div>
                    </button>
                ))}
                {templates.length === 0 && (
                    <div className="text-xs text-[var(--app-muted)] italic p-2">No templates found.</div>
                )}
            </div>
        </div>
    );
}
