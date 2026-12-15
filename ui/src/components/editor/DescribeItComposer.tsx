import React, {useState, useEffect, useRef} from 'react';
import type {OntologyNode, Property} from '@notention/core';
import {Modal} from '../ui/Modal';
import {Button} from '../ui/Button';
import {CheckIcon, SparklesIcon, XMarkIcon} from '../ui/icons';
import {useDescribeIt} from '../../hooks/useDescribeIt';
import {LmConsentModal} from '../modals/LmConsentModal';
import {useAnnounce} from '../../hooks/useAccessibility';
import {useSurfaceVariant} from '../../hooks/useStrategyResolver';

interface DescribeItComposerProps {
    isOpen: boolean;
    onClose: () => void;
    onApply: (properties: Property[]) => void;
    ontology: OntologyNode[];
    placeholder?: string;
    autoFocus?: boolean;
}

const SOURCE_LABEL: Record<string, string> = {
    heuristic: 'No model configured. Suggestions come from local rules.',
    'local-model': 'A model runs in this browser. Nothing leaves the device.',
    remote: 'A model runs elsewhere. The text leaves the device once you allow it.',
};

export function DescribeItComposer({isOpen, onClose, onApply, ontology, placeholder, autoFocus}: DescribeItComposerProps) {
    const [text, setText] = useState('');
    const announce = useAnnounce();
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    // Variant gate (TODO46 §3.3 Capture): contextual-hint renders
    // ontology-derived hint chips; every other selection keeps the
    // static empty-state hint (static-hint baseline).
    const composerVariant = useSurfaceVariant('surface.describeitcomposer');
    const contextualHints = composerVariant === 'contextual-hint'
        ? [...new Map(ontology.map(node => [node.label, node])).values()].slice(0, 6)
        : [];
    const insertHint = (label: string) => {
        setText(value => `${value ? `${value.replace(/\s*$/, ' ')}` : ''}${label}: `);
        textareaRef.current?.focus();
    };
    const {
        proposals,
        accepted,
        status,
        error,
        providerKind,
        providerName,
        pendingRemoteText,
        suggest,
        allowRemote,
        declineRemote,
        accept,
        reject,
        update,
        reset
    } = useDescribeIt(ontology);

    // Announce when proposals are ready
    useEffect(() => {
        if (proposals.length > 0 && status === 'idle') {
            announce(`${proposals.length} suggestion${proposals.length > 1 ? 's' : ''} available for review`);
        }
    }, [proposals, status, announce]);

    // Announce when remote consent is needed
    useEffect(() => {
        if (pendingRemoteText !== null) {
            announce('Remote model consent required. Text will leave the device.');
        }
    }, [pendingRemoteText, announce]);

    const handleClose = () => {
        reset();
        setText('');
        onClose();
    };

    const handleApply = () => {
        if (accepted.length === 0) return;
        onApply(accepted);
        handleClose();
    };

    return (
        <>
            <Modal isOpen={isOpen} onClose={handleClose} title="Describe it" size="xl">
                <div className="space-y-4" data-uisg-variant={composerVariant ?? undefined}>
                    <p className="text-sm text-[var(--app-muted)]">
                        Describe the note in your own words. Suggestions stay proposals until you accept them.
                    </p>

                    <textarea
                        ref={textareaRef}
                        data-testid="describe-it-input"
                        value={text}
                        onChange={event => setText(event.target.value)}
                        placeholder={placeholder ?? "e.g. I need a React developer for two weeks, up to 900 USD, starting next week"}
                        rows={4}
                        autoFocus={autoFocus}
                        className="w-full rounded-xl border border-[var(--app-line)] bg-[var(--app-surface)] p-3 text-sm text-[var(--app-text)] focus:outline-none focus:border-[var(--app-accent-line)] resize-none"
                    />

                    <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-[var(--app-muted)]" data-testid="describe-it-source">
                            {SOURCE_LABEL[providerKind] ?? providerName}
                        </span>
                        <Button
                            data-testid="describe-it-suggest"
                            onClick={() => suggest(text)}
                            disabled={status === 'loading' || !text.trim()}
                            variant="primary"
                            icon={SparklesIcon}
                        >
                            {status === 'loading' ? 'Thinking…' : 'Suggest details'}
                        </Button>
                    </div>

                    {error && (
                        <div data-testid="describe-it-error" className="rounded-xl border border-[var(--color-error)]/30 bg-[var(--color-error-bg)] p-3 text-sm text-[var(--color-error-text)]">
                            {error}
                        </div>
                    )}

                    {proposals.length > 0 && (
                        <div className="space-y-2">
 <div className="text-xs font-bold tracking-widest text-[var(--app-muted)]">Suggestions</div>
                            {proposals.map((proposal, index) => (
                                <div
                                    key={index}
                                    data-testid="describe-it-suggestion"
                                    className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
                                        proposal.status === 'accepted'
                                            ? 'border-[var(--color-success)]/40 bg-[var(--color-success-bg)]'
                                            : 'border-[var(--app-line)] bg-[var(--app-surface)]'
                                    }`}
                                >
                                    <div className="min-w-0 space-y-2">
                                        <div className="text-sm text-[var(--app-text)]">
                                            <span className="font-semibold">{proposal.property.key}</span>
                                            <span className="text-[var(--app-muted)]"> {proposal.property.operator} </span>
                                            <span className="text-[var(--app-text-secondary)]">{proposal.property.values.join(', ')}</span>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2 text-xs">
                                            <div
                                                role="group"
                                                aria-label={`Role for ${proposal.property.key}`}
                                                className="inline-flex overflow-hidden rounded-lg border border-[var(--app-line)]"
                                            >
                                                <button
                                                    data-testid="describe-it-role-fact"
                                                    aria-pressed={proposal.role === 'fact'}
                                                    onClick={() => update(proposal, {role: 'fact'})}
                                                    className={`px-2 py-0.5 ${proposal.role === 'fact' ? 'bg-[var(--app-raised)] text-[var(--app-text)]' : 'text-[var(--app-muted)]'}`}
                                                >
                                                    Fact
                                                </button>
                                                <button
                                                    data-testid="describe-it-role-constraint"
                                                    aria-pressed={proposal.role === 'constraint'}
                                                    onClick={() => update(proposal, {role: 'constraint'})}
                                                    className={`px-2 py-0.5 ${proposal.role === 'constraint' ? 'bg-[var(--app-raised)] text-[var(--app-text)]' : 'text-[var(--app-muted)]'}`}
                                                >
                                                    Requirement
                                                </button>
                                            </div>
                                            <span data-testid="describe-it-confidence" className="text-[var(--app-muted)]">
                                                {Math.round(proposal.confidence * 100)}% confidence
                                            </span>
                                            {proposal.sourceSpan && (
                                                <span data-testid="describe-it-span" className="truncate text-[var(--app-muted)]">
                                                    “{proposal.sourceSpan.text}”
                                                </span>
                                            )}
                                        </div>
                                        <input
                                            data-testid="describe-it-value"
                                            aria-label={`Value for ${proposal.property.key}`}
                                            value={proposal.property.values.join(', ')}
                                            onChange={event => update(proposal, {
                                                values: event.target.value.split(',').map(value => value.trim()).filter(Boolean),
                                            })}
                                            className="w-full rounded-lg border border-[var(--app-line)] bg-[var(--app-surface)] px-2 py-1 text-xs text-[var(--app-text)] focus:border-[var(--app-accent-line)] focus:outline-none"
                                        />
                                    </div>
                                    {/* Accept/Reject are secondary icon chips (TODO50 §2.27),
                                        same language as match/feed chips; accept keeps the
                                        success tint so the verdict stays readable. */}
                                    <div className="flex items-center gap-1">
                                        <Button
                                            data-testid="describe-it-accept"
                                            size="xs"
                                            variant="secondary"
                                            icon={CheckIcon}
                                            onClick={() => accept(proposal)}
                                            title={`Accept ${proposal.property.key}`}
                                            aria-label={`Accept ${proposal.property.key}`}
                                            className="text-[var(--color-success-text)]"
                                        />
                                        <Button
                                            data-testid="describe-it-reject"
                                            size="xs"
                                            variant="secondary"
                                            icon={XMarkIcon}
                                            onClick={() => reject(proposal)}
                                            title={`Reject ${proposal.property.key}`}
                                            aria-label={`Reject ${proposal.property.key}`}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {proposals.length === 0 && status === 'idle' && !error && (
                        contextualHints.length > 0 ? (
                            <div className="rounded-xl border border-dashed border-[var(--app-line)] bg-[var(--app-surface)] p-4 text-xs text-[var(--app-muted)]" data-testid="describe-it-contextual-hint">
                                <div className="mb-2">Try mentioning a detail:</div>
                                <div className="flex flex-wrap gap-1.5">
                                    {contextualHints.map(node => (
                                        <button
                                            key={node.id}
                                            type="button"
                                            onClick={() => insertHint(node.label)}
                                            className="rounded-full border border-[var(--app-line)] px-2 py-0.5 text-[var(--app-text-secondary)] transition-colors hover:bg-[var(--app-hover)]"
                                        >
                                            {node.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-xl border border-dashed border-[var(--app-line)] bg-[var(--app-surface)] p-4 text-center text-xs text-[var(--app-muted)]">
                                No suggestions yet. Describe the note and ask for details.
                            </div>
                        )
                    )}

                    <div className="flex justify-end gap-3 pt-1">
                        <Button onClick={handleClose} variant="secondary">
                            Cancel
                        </Button>
                        <Button
                            data-testid="describe-it-apply"
                            onClick={handleApply}
                            disabled={accepted.length === 0}
                            variant="primary"
                        >
                            {accepted.length > 0 ? `Add ${accepted.length} detail${accepted.length > 1 ? 's' : ''}` : 'Add accepted details'}
                        </Button>
                    </div>
                </div>
            </Modal>

            <LmConsentModal
                isOpen={pendingRemoteText !== null}
                onClose={declineRemote}
                onAllow={allowRemote}
                onDecline={declineRemote}
                providerName={providerName}
                text={pendingRemoteText ?? ''}
            />
        </>
    );
}
