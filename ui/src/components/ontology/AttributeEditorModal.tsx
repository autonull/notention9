import React, { useState, useEffect, useMemo } from 'react';
import {Modal} from '../ui/Modal';
import {Button} from '../ui/Button';
import {Input} from '../ui/Input';
import { type OntologyAttribute } from '@notention/core';
import { CodeBlockIcon } from '../ui/icons';

interface AttributeEditorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (key: string, attribute: OntologyAttribute) => void;
    initialValues?: {
        key: string;
        type: string;
        description?: string | undefined;
        aliases?: string[] | undefined;
    } | undefined;
    title?: string | undefined;
}

const ATTRIBUTE_TYPES = ['string', 'number', 'date', 'datetime', 'geo', 'enum', 'relationship'];

export function AttributeEditorModal({
    isOpen,
    onClose,
    onConfirm,
    initialValues,
    title = 'Add Attribute'
}: AttributeEditorModalProps) {
    const [key, setKey] = useState('');
    const [type, setType] = useState('string');
    const [description, setDescription] = useState('');
    const [aliases, setAliases] = useState('');

    useEffect(() => {
        if (isOpen && initialValues) {
            setKey(initialValues.key || '');
            setType(initialValues.type || 'string');
            setDescription(initialValues.description || '');
            setAliases(initialValues.aliases ? initialValues.aliases.join(', ') : '');
        } else if (isOpen) {
            setKey('');
            setType('string');
            setDescription('');
            setAliases('');
        }
    }, [isOpen, initialValues]);

    const generatedAttribute = useMemo(() => {
        // Auto-generate operators based on type (simple heuristic for now)
        let operators = { real: ['is'], imaginary: ['is'] };
        switch (type) {
            case 'number':
                operators = { real: ['is', '<', '>', 'between'], imaginary: ['is', 'between', '<', '>'] };
                break;
            case 'date':
            case 'datetime':
                operators = { real: ['is', 'before', 'after'], imaginary: ['is', 'before', 'after'] };
                break;
            case 'geo':
                operators = { real: ['is', 'near'], imaginary: ['is', 'near'] };
                break;
            case 'string':
            default:
                operators = { real: ['is', 'contains'], imaginary: ['is', 'contains'] };
                break;
        }

        return {
            type,
            description,
            operators,
            aliases: aliases.split(',').map(s => s.trim()).filter(Boolean)
        };
    }, [type, description, aliases]);

    const handleSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!key.trim()) return;

        onConfirm(key, generatedAttribute);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-4 flex-1 overflow-y-auto pr-1">
                    <div>
                        <Input
                            label="Attribute Key"
                            value={key}
                            onChange={(e) => setKey(e.target.value)}
                            placeholder="e.g., price, location"
                            autoFocus
                            required
                            className="w-full"
                        />
                        <p className="text-xs text-[var(--app-muted)] mt-1">Unique identifier for this property (camelCase recommended).</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-[var(--app-text-secondary)] mb-1">Data Type</label>
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            className="w-full bg-[var(--app-surface)] border border-[var(--app-line)] rounded-md px-3 py-2 text-[var(--app-text)] focus:outline-none focus:ring-2 focus:ring-[var(--app-accent)] transition-colors"
                        >
                            {ATTRIBUTE_TYPES.map(t => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-[var(--app-text-secondary)] mb-1">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="What does this attribute represent?"
                            className="w-full bg-[var(--app-surface)] border border-[var(--app-line)] rounded-md px-3 py-2 text-[var(--app-text)] focus:outline-none focus:ring-2 focus:ring-[var(--app-accent)] min-h-[5rem] transition-colors"
                        />
                    </div>

                    <div>
                        <Input
                            label="Aliases (Comma Separated)"
                            value={aliases}
                            onChange={(e) => setAliases(e.target.value)}
                            placeholder="e.g., cost, amount, fee"
                            className="w-full"
                        />
                        <p className="text-xs text-[var(--app-muted)] mt-1">Alternative names used for matching.</p>
                    </div>

                    {/* JSON Preview */}
                    <div className="mt-4 pt-4 border-t border-[var(--app-line)]">
                        <div className="flex items-center gap-2 mb-2 text-[var(--app-muted)]">
                             <CodeBlockIcon className="w-4 h-4" />
 <span className="text-xs font-semibold tracking-wider">Preview</span>
                        </div>
                        <div className="bg-[var(--app-panel)] rounded-md p-3 border border-[var(--app-line)] overflow-x-auto">
                            <pre className="text-xs font-mono text-[var(--app-accent-text)] leading-relaxed">
{JSON.stringify({ [key || 'key']: generatedAttribute }, null, 2)}
                            </pre>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-[var(--app-line)] mt-auto">
                    <Button
                        onClick={onClose}
                        variant="secondary"
                        type="button"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        disabled={!key.trim()}
                    >
                        Save Attribute
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
