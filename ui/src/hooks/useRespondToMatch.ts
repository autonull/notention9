import {useCallback, useRef, useState} from 'react';
import type {Note} from '@notention/core/notes';
import type {ScoredMatch} from '@notention/core/matching';
import type {ShareDisclosure} from '@notention/core/network/nostr';
import {createResponseNote, isNotentionError, networkRegistry} from '@notention/core/network/nostr';
import {appendReceipt} from '../services/matchReceipts';
import {buildResponseShare} from '../services/matchResponseShare';
import {useNotes} from './useNotes';
import {useToast} from './useToast';
import {useSettings} from './useSettingsContext';
import {useView} from './useViewContext';

export interface ResponseConfirmation {
    isOpen: boolean;
    disclosure: ShareDisclosure;
    recipient: string;
    onClose: () => void;
    onConfirm: () => void;
}

export function useRespondToMatch(note: Note) {
    const {addNote, updateNote} = useNotes();
    const {addToast} = useToast();
    const {settings} = useSettings();
    const {setSelectedNoteId} = useView();
    const latestNoteRef = useRef(note);
    latestNoteRef.current = note;
    const [confirmation, setConfirmation] = useState<ResponseConfirmation | null>(null);

    const reviewShare = useCallback((disclosure: ShareDisclosure, recipient: string) => {
        return new Promise<boolean>((resolve) => {
            setConfirmation({
                isOpen: true,
                disclosure,
                recipient,
                onClose: () => {
                    resolve(false);
                    setConfirmation(null);
                },
                onConfirm: () => {
                    resolve(true);
                    setConfirmation(null);
                },
            });
        });
    }, []);

    const viewResponseAction = useCallback((responseNoteId: string) => ({
        label: 'View response',
        onClick: () => setSelectedNoteId(responseNoteId),
    }), [setSelectedNoteId]);

    const respondLocally = useCallback((
        current: Note,
        match: ScoredMatch,
        score: number,
        response: Note,
    ) => {
        const created = addNote(response);
        const privkey = settings.nostr?.privkey;
        const previousStatus = current.status ?? 'open';

        if (privkey) {
            try {
                const {status} = appendReceipt('respond', current.id, match.note.id, privkey, {score});
                updateNote({...current, status});
                addToast(`Response saved. Request marked ${status}.`, 'success', 8000, {
                    actions: [
                        viewResponseAction(created.id),
                        {
                            label: 'Undo',
                            onClick: () => {
                                try {
                                    appendReceipt('withdraw', current.id, match.note.id, privkey, {score, previousStatus});
                                    updateNote({...latestNoteRef.current, status: previousStatus});
                                    addToast('Response undone.', 'info');
                                } catch (error) {
                                    addToast('Could not undo the response.', 'warning');
                                    console.warn('[useRespondToMatch] Respond undo failed', error);
                                }
                            },
                        },
                    ],
                });
            } catch (error) {
                addToast('Response saved, but the status receipt failed.', 'warning');
                console.warn('[useRespondToMatch] Respond receipt failed', error);
            }
        } else {
            addToast('Response saved as a local draft. Add a Nostr key to record the receipt.', 'info');
        }
    }, [addNote, addToast, settings.nostr?.privkey, updateNote, viewResponseAction]);

    const respondToMatch = useCallback(async (match: ScoredMatch) => {
        const current = latestNoteRef.current;
        const score = match.result?.score ?? 0;
        const response = createResponseNote(current, match.note, score);
        const recipient = match.note.author;
        const privkey = settings.nostr?.privkey;

        if (!privkey || !recipient) {
            respondLocally(current, match, score, response);
            return;
        }

        const created = addNote(response);
        const {note: sharedNote, request, disclosure} = buildResponseShare(
            response,
            recipient,
            `Respond to ${match.note.title || 'this match'}`,
        );
        const confirmed = await reviewShare(disclosure, recipient);

        if (!confirmed) {
            addToast('Response draft kept. Nothing was sent.', 'info');
            setSelectedNoteId(created.id);
            return;
        }

        try {
            const receipts = await networkRegistry.publish(sharedNote, request);
            const delivery = receipts[0];
            const {status} = appendReceipt('respond', current.id, match.note.id, privkey, {
                score,
                recipient,
                eventId: delivery?.eventId,
                queued: delivery?.queued ?? false,
            });
            updateNote({...current, status});
            addToast(
                delivery?.queued ? 'Sealed response queued for delivery.' : 'Sealed response sent.',
                'success',
                8000,
                {actions: [viewResponseAction(created.id)]},
            );
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            const fix = isNotentionError(error) ? error.getFix() : undefined;
            addToast(fix ? `Sealed response not sent: ${message} — ${fix.description}` : `Sealed response not sent: ${message}`, 'error', 8000);
            console.warn('[useRespondToMatch] Sealed response failed', error);
        }

        setSelectedNoteId(created.id);
    }, [addNote, addToast, reviewShare, settings.nostr?.privkey, setSelectedNoteId, updateNote, viewResponseAction]);

    return {
        respondToMatch,
        confirmation,
        confirm: useCallback(() => confirmation?.onConfirm(), [confirmation]),
        cancel: useCallback(() => confirmation?.onClose(), [confirmation]),
    };
}
