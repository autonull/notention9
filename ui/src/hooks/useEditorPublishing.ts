import {useCallback, useState} from 'react';
import type {Note} from '@notention/core/notes';
import type {ShareDisclosure} from '@notention/core/network/nostr';
import {buildDisclosure, createShareRequest, emitActionTrace, isNotentionError} from '@notention/core/network/nostr';
import {usePublish} from './usePublish';
import {useToast} from './useToast';
import {usePendingConfirmations} from './usePendingConfirmations';

interface UseEditorPublishingProps {
    dirtyNote: Note;
    setDirtyNote: (note: Note | ((prev: Note) => Note)) => void;
    onSave: (note: Note) => void;
    validationErrors: string[];
    actionLabel: string;
}

interface PrivacyConfirmationState {
    isOpen: boolean;
    disclosure: ShareDisclosure;
    onClose: () => void;
    onConfirm: () => void;
}

export function useEditorPublishing({
                                         dirtyNote,
                                         setDirtyNote,
                                         onSave,
                                         validationErrors,
                                         actionLabel,
                                     }: UseEditorPublishingProps) {
    const {publishNote, isPublishing} = usePublish();
    const {addToast} = useToast();
    const {addPendingConfirmation, removePendingConfirmation} = usePendingConfirmations();
    const [publishError, setPublishError] = useState<string | null>(null);
    const [privacyConfirmation, setPrivacyConfirmation] = useState<PrivacyConfirmationState | null>(null);

    const reviewShare = useCallback((disclosure: ShareDisclosure) => {
        return new Promise<boolean>((resolve) => {
            setPrivacyConfirmation({
                isOpen: true,
                disclosure,
                onClose: () => {
                    resolve(false);
                    setPrivacyConfirmation(null);
                },
                onConfirm: () => {
                    resolve(true);
                    setPrivacyConfirmation(null);
                },
            });
        });
    }, []);

    const handlePrivacyConfirm = useCallback(() => {
        privacyConfirmation?.onConfirm();
    }, [privacyConfirmation]);

    const handlePrivacyCancel = useCallback(() => {
        privacyConfirmation?.onClose();
    }, [privacyConfirmation]);

    const handlePublish = useCallback(async () => {
        if (!dirtyNote.content) return;

        setPublishError(null);

        if (validationErrors.length > 0) {
            addToast(`Cannot ${actionLabel}: ${validationErrors.join(', ')}`, 'error');
            return;
        }

        const request = createShareRequest(dirtyNote, {
            audience: 'public',
            transport: 'nostr',
            purpose: `Publish to the Nostr network`,
        });
        const disclosure = buildDisclosure(dirtyNote, request);

        emitActionTrace({
            source: 'ui',
            intent: 'note.publish',
            confirmations: [{action: 'publish', outcome: 'requested'}],
            outcome: 'requires_confirmation',
        });

        addPendingConfirmation({
            action: 'publish',
            consequence: disclosure.envelope === 'public'
                ? 'The note body and selected properties will be public'
                : 'The note body will not be sent in plaintext',
        });

        const confirmed = await reviewShare(disclosure);
        removePendingConfirmation('publish');

        if (!confirmed) {
            emitActionTrace({
                source: 'ui',
                intent: 'note.publish',
                confirmations: [{action: 'publish', outcome: 'cancelled'}],
                outcome: 'requires_confirmation',
            });
            return;
        }

        emitActionTrace({
            source: 'ui',
            intent: 'note.publish',
            confirmations: [{action: 'publish', outcome: 'granted'}],
            outcome: 'requires_confirmation',
        });

        try {
            const eventId = await publishNote(dirtyNote, 'public', {confirmed: true});
            const now = new Date().toISOString();
            const updatedNote: Note = {
                ...dirtyNote,
                nostrEventId: eventId ?? dirtyNote.id,
                publishedAt: now,
                ...(dirtyNote.privacy !== 'public' ? {privacy: 'public' as const} : {}),
            };
            setDirtyNote(updatedNote);
            onSave(updatedNote);
            addToast(`${actionLabel} successful!`, 'success');

            emitActionTrace({
                source: 'ui',
                intent: 'note.publish',
                confirmations: [{action: 'publish', outcome: 'granted'}],
                ...(dirtyNote.privacy !== 'public'
                    ? {stateChanges: [{path: 'privacy', from: dirtyNote.privacy, to: 'public'}]}
                    : {}),
                outcome: 'ok',
            });
        } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            if (msg.includes('cancelled')) {
                emitActionTrace({
                    source: 'ui',
                    intent: 'note.publish',
                    confirmations: [{action: 'publish', outcome: 'cancelled'}],
                    outcome: 'requires_confirmation',
                });
                return;
            }
            const fix = isNotentionError(e) ? e.getFix() : undefined;
            const detail = fix ? `${msg} — ${fix.description}` : msg;
            setPublishError(detail);
            addToast('Failed to publish: ' + detail, 'error');

            emitActionTrace({
                source: 'ui',
                intent: 'note.publish',
                outcome: 'failed',
            });
        }
    }, [
        dirtyNote,
        validationErrors,
        actionLabel,
        publishNote,
        reviewShare,
        setDirtyNote,
        onSave,
        addToast,
        addPendingConfirmation,
        removePendingConfirmation,
    ]);

    return {
        handlePublish,
        isPublishing,
        publishError,
        privacyConfirmation,
        handlePrivacyConfirm,
        handlePrivacyCancel
    };
};
