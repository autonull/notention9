import React from 'react';
import {Modal} from '../ui/Modal';
import {Button} from '../ui/Button';
import type {ShareDisclosure} from '@notention/core';
import {getTextFromHtml} from '../../utils/html';

export interface ShareReviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    noteTitle: string;
    destination: string;
    disclosure: ShareDisclosure;
}

const audienceCopy = (disclosure: ShareDisclosure, destination: string): string => {
    switch (disclosure.envelope) {
        case 'public':
            return `The body and selected properties leave this device and are visible to everyone on ${destination}.`;
        case 'sealed':
            return `Only an encrypted payload leaves this device for ${destination}. The body and values are not sent in plaintext.`;
        case 'discovery':
            return `Only a discovery hash leaves this device to ${destination}. The body and properties stay on this device.`;
        default:
            return `This share is denied by the share policy.`;
    }
};

const fieldLabel = (disclosure: ShareDisclosure): string => {
    if (disclosure.envelope === 'public') return 'Included properties';
    if (disclosure.envelope === 'sealed') return 'Encrypted properties';
    return 'Properties not sent';
};

export function ShareReviewModal({
                                     isOpen,
                                     onClose,
                                     onConfirm,
                                     noteTitle,
                                     destination,
                                     disclosure,
                                 }: ShareReviewModalProps) {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Review this share" size="2xl">
            <div className="space-y-5">
                <div className="rounded-xl border border-[var(--color-warning-line)] bg-[var(--color-warning-bg)] p-4 text-sm text-[var(--color-warning-text)]">
                    {audienceCopy(disclosure, destination)}
                </div>

                <div>
                    <div className="mb-2 text-xs font-bold tracking-widest text-[var(--app-muted)]">What will be shared</div>
                    <div className="space-y-3 rounded-xl border border-[var(--app-line)] bg-[var(--app-surface)] p-4">
                        <div className="font-semibold text-[var(--app-text)]">{noteTitle || 'Untitled note'}</div>

                        {disclosure.body === null ? (
                            <p className="text-sm text-[var(--app-text-secondary)]">
                                Body not sent. {disclosure.envelope === 'sealed' ? 'The recipient receives a sealed payload.' : 'Only a discovery hash is published.'}
                            </p>
                        ) : (
                            <p className="max-h-40 overflow-y-auto whitespace-pre-wrap text-sm text-[var(--app-text-secondary)] custom-scrollbar">
                                {getTextFromHtml(disclosure.body) || 'No content'}
                            </p>
                        )}

                        <div>
                            <div className="mb-1.5 text-xs font-medium text-[var(--app-muted)]">{fieldLabel(disclosure)}</div>
                            {disclosure.fields.length === 0 ? (
                                <p className="text-sm text-[var(--app-text-secondary)]">None</p>
                            ) : (
                                <div className="flex flex-wrap gap-1.5">
                                    {disclosure.fields.map(field => (
                                        <span
                                            key={field.key}
                                            className="rounded-full border border-[var(--app-line)] bg-[var(--app-raised)] px-2 py-0.5 text-xs text-[var(--app-text-secondary)]"
                                        >
                                            {field.key} {field.operator}
                                            {field.values.length > 0 ? ` ${field.values.join(', ')}` : ' (encrypted)'}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {disclosure.omitted.length > 0 && (
                            <p className="text-xs text-[var(--app-muted)]">
                                Omitted: {disclosure.omitted.join(', ')}
                            </p>
                        )}

                        <p className="font-mono text-xs text-[var(--app-muted)]">
                            sha256 {disclosure.contentHash.slice(0, 16)}…
                            {disclosure.expiresAt ? ` · expires ${disclosure.expiresAt}` : ''}
                        </p>
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-1">
                    <Button onClick={onClose} variant="secondary">
                        Cancel
                    </Button>
                    <Button onClick={onConfirm} variant="primary">
                        Share with {destination}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
