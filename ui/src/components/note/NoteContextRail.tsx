import React, {useCallback, useEffect, useMemo, useState} from 'react';
import type {Note, ScoredMatch} from '@notention/core';
import {
    getCommitmentLifecycle,
    getTextFromHtml,
    logMatchAccepted,
    logMatchRejected,
    logMatchWithdrawn,
} from '@notention/core';
import {useView} from '../../hooks/useViewContext';
import {useNotes} from '../../hooks/useNotes';
import {useMatches} from '../../hooks/useMatches';
import type {UseNextStepsReturn} from '../../hooks/useNextSteps';
import {Button} from '../ui/Button';
import {Input} from '../ui/Input';
import {SendIcon, SparklesIcon} from '../ui/icons';
import {Tabs} from '../ui/kit';
import {cn} from '../../utils/ui';
import {NextStepStrip} from '../next-steps';
import {MatchItem} from '../match/MatchItem';
import {MatchCard} from '../items/MatchCard';
import {resolveGeneratedSurface, useSurfaceVariant} from '../../hooks/useStrategyResolver';
import {ChatPanel} from '../chat/ChatPanel';
import {NOTE_RAIL_TABS} from '../../config/uiSurfaces';
import {appendReceipt, projectReceiptChain, receiptChainFor, receiptTimelineFor} from '../../services/matchReceipts';
import {FOLLOW_THROUGH, responseNoteFor, type FollowThroughAction} from '../../services/matchFollowThrough';
import {useFrictionRecorder} from '../../hooks/useFrictionRecorder';
import {useToast} from '../../hooks/useToast';
import {useSettings} from '../../hooks/useSettingsContext';
import {useOntologyMatching} from '../../hooks/useOntologyMatching';

interface NoteContextRailProps {
    note: Note;
    model: UseNextStepsReturn;
    onOpenDrawer: () => void;
    onPublish: () => void;
    isPublished: boolean;
    isPublishing?: boolean;
    onNavigateToNote: (noteId: string) => void;
    onRespond: (match: ScoredMatch) => void;
    onCorrectMatch?: (key: string) => void;
    onAddDetail?: () => void;
    className?: string;
}

/** One rail, four top-level tabs, no nested surface toggle. */
export function NoteContextRail({
    note,
    model,
    onOpenDrawer,
    onNavigateToNote,
    onRespond,
    onCorrectMatch,
    onAddDetail,
    className,
}: NoteContextRailProps) {
    const {noteTab, setNoteTab} = useView();
    const {notes, addNote, updateNote} = useNotes();
    const {addToast} = useToast();
    const {settings} = useSettings();
    const railVariant = useSurfaceVariant('surface.notecontextrail');
    const isDense = railVariant === 'dense';
    const matches = useMatches(note);
    const {missingDetailKey, actionLabel} = useOntologyMatching({
        tags: note.tags,
        properties: note.properties,
        ontology: settings.ontology ?? [],
    });
    const [missingDetailDismissed, setMissingDetailDismissed] = useState(false);
    useEffect(() => {
        setMissingDetailDismissed(false);
    }, [note.id]);
    const [reply, setReply] = useState('');
    const timeline = useMemo(() => receiptTimelineFor(note.id), [note.id, notes]);
    const {recordMatchExplained, recordMatchCorrection} = useFrictionRecorder('match', 'rail');

    const noteContact = useMemo(
        () => note.properties.find(p => ['pubkey', 'contact', 'nostr'].includes(p.key))?.values[0] ?? null,
        [note.properties]
    );

    const replies = useMemo(
        () => notes.filter(candidate =>
            candidate.properties.some(p =>
                (p.key === 'inResponseTo' || p.key === 'requestId') && p.values.includes(note.id)
            )
        ),
        [notes, note.id]
    );

    const sendReply = useCallback(() => {
        const text = reply.trim();
        if (!text) return;
        addNote({
            title: `Re: ${note.title || 'Untitled note'}`,
            content: `<p>${text}</p>`,
            tags: ['reply'],
            properties: [
                {key: 'intent', operator: 'is', values: ['response']},
                {key: 'inResponseTo', operator: 'is', values: [note.id]},
            ],
        });
        setReply('');
    }, [reply, note, addNote]);

    const followThrough = useCallback((match: ScoredMatch, action: FollowThroughAction) => {
        const privkey = settings.nostr?.privkey;
        if (!privkey) {
            addToast('Add a Nostr key to record this decision.', 'info');
            return;
        }

        const plan = FOLLOW_THROUGH[action];
        try {
            const {chain} = appendReceipt(plan.receipt, note.id, match.note.id, privkey, {score: match.result?.score ?? 0});
            const lifecycle = getCommitmentLifecycle({requireDeadline: false});
            const updated = lifecycle.transition(note, plan.status, plan.trigger);
            updateNote(updated);

            const responseNoteId = responseNoteFor(notes, note.id, match.note.id)?.id ?? '';
            if (action === 'accept') {
                logMatchAccepted(note.id, match.note.id, responseNoteId, match.result?.score ?? 0);
            } else if (action === 'decline') {
                logMatchRejected(note.id, match.note.id);
            } else if (action === 'withdraw') {
                logMatchWithdrawn(responseNoteId, note.id, match.note.id);
            }

            const eventId = chain.receipts.at(-1)?.id;
            addToast(`${plan.done} Receipt ${eventId?.slice(0, 8) ?? 'recorded locally'}.`, 'success', 6000);
        } catch (error) {
            addToast(`Could not ${action} the response.`, 'warning');
            console.warn('[NoteContextRail] Follow-through failed', error);
        }
    }, [addToast, note, notes, settings.nostr?.privkey, updateNote]);

    return (
        <aside
            className={cn('flex h-full min-h-0 flex-col bg-[var(--app-panel)]', className, isDense && 'note-rail-dense')}
            aria-label="Note context"
        >
            <Tabs
                options={NOTE_RAIL_TABS.map(tab => {
                    const count = tab.id === 'matches' ? matches.length : tab.id === 'replies' ? replies.length : 0;
                    return {...tab, count: count > 0 ? count : undefined};
                })}
                value={noteTab}
                onChange={setNoteTab}
                label="Note context"
                size="sm"
                className="h-9 shrink-0 border-b border-[var(--app-line)] px-1.5"
            />

            <div className="min-h-0 flex-1 overflow-y-auto p-3 custom-scrollbar">
                {noteTab === 'next' && (
                    <div className="space-y-3">
                        <NextStepStrip note={note} model={model} onOpenDrawer={onOpenDrawer}/>
                        {!model.topNextStep && !model.nextSteps.some(step => step.state === 'stale') && (
                            <div className="space-y-2 px-1 py-2">
                                <p className="text-[12px] leading-5 text-[var(--app-muted)]">No next step yet.</p>
                                {onAddDetail && (
                                    <Button size="xs" variant="secondary" onClick={onAddDetail}>
                                        Add detail
                                    </Button>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {noteTab === 'matches' && (
                    <div className="space-y-2" data-testid="note-matches">
                        <div className="flex items-center justify-between rounded-lg border border-[var(--app-line)] bg-[var(--app-surface)] px-2.5 py-1.5" data-testid="note-status">
                            <span className="text-[11px] font-medium text-[var(--app-muted)]">Status</span>
                            <span
                                data-status={note.status ?? 'open'}
                                className="rounded-full border border-[var(--app-line)] bg-[var(--app-raised)] px-2 py-0.5 text-[11px] font-medium text-[var(--app-text-secondary)]"
                            >
                                {note.status ?? 'open'}
                            </span>
                        </div>

                        {timeline.length > 0 && (
                            <ol className="space-y-1 px-1" data-testid="note-timeline">
                                {timeline.slice(0, 3).map(entry => (
                                    <li key={`${entry.matchId}-${entry.timestamp}`} className="flex items-center justify-between text-[11px] text-[var(--app-muted)]">
                                        <span>{entry.action}</span>
                                        <time dateTime={new Date(entry.timestamp).toISOString()}>
                                            {new Date(entry.timestamp).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
                                        </time>
                                    </li>
                                ))}
                            </ol>
                        )}

                        {missingDetailKey && !missingDetailDismissed && matches.length === 0 && (
                            <div
                                data-testid="missing-detail-prompt"
                                className="flex items-start justify-between gap-2 rounded-lg border border-[var(--color-info-line)] bg-[var(--color-info-bg)] px-2.5 py-2 text-[11px] leading-4 text-[var(--color-info-text)]"
                            >
                                <span>
                                    Add <span className="font-semibold">{missingDetailKey}</span> to improve matching
                                    {actionLabel ? ` or unblock ${actionLabel.toLowerCase()}` : ''}.
                                </span>
                                <div className="flex shrink-0 items-center gap-1">
                                    {onCorrectMatch && (
                                        <button
                                            type="button"
                                            onClick={() => onCorrectMatch(missingDetailKey)}
                                            className="rounded px-1.5 py-0.5 font-medium hover:bg-[var(--app-hover)]"
                                        >
                                            Add detail
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => setMissingDetailDismissed(true)}
                                        aria-label="Dismiss missing detail"
                                        className="rounded px-1.5 py-0.5 hover:bg-[var(--app-hover)]"
                                    >
                                        Dismiss
                                    </button>
                                </div>
                            </div>
                        )}

                        {matches.length === 0 ? (
                            <div className="flex items-start gap-2 px-1 py-3 text-[12px] leading-5 text-[var(--app-muted)]">
                                <SparklesIcon className="mt-0.5 h-3.5 w-3.5 shrink-0"/>
                                <span>No matches yet.</span>
                            </div>
                        ) : matches.map(match => {
                            const chain = receiptChainFor(note.id, match.note.id);
                            const generated = resolveGeneratedSurface('surface.match-card', !!chain);
                            const {author, ...noteWithoutAuthor} = match.note;
                            const matchCardNote = {...noteWithoutAuthor, ...(author !== undefined ? {author} : {})};
                            const onExplanation = (action: 'explained' | 'dismissed') => {
                                if (action === 'explained') recordMatchExplained(match.note.id);
                            };
                            if (generated.component === 'MatchCard') {
                                return (
                                    <MatchCard
                                        key={match.note.id}
                                        match={{...match, note: matchCardNote}}
                                        isLocal
                                        isContact={false}
                                        onRespond={() => onRespond(match)}
                                        onExplanation={onExplanation}
                                    />
                                );
                            }
                            return (
                                <MatchItem
                                    key={match.note.id}
                                    match={match}
                                    isLocal
                                    receiptState={chain?.currentState}
                                    receiptEventId={chain?.receipts.at(-1)?.id}
                                    onClick={() => onNavigateToNote(match.note.id)}
                                    onRespond={() => onRespond(match)}
                                    onFollowThrough={(action) => followThrough(match, action)}
                                    onExplanation={onExplanation}
                                    onCorrect={(key) => {
                                        recordMatchCorrection(note.id);
                                        onCorrectMatch?.(key);
                                    }}
                                />
                            );
                        })}
                    </div>
                )}

                {noteTab === 'replies' && (
                    <div className="flex h-full min-h-0 flex-col gap-3" data-testid="note-replies">
                        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto">
                            {replies.length === 0 ? (
                                <p className="px-1 py-2 text-[12px] text-[var(--app-muted)]">No replies yet.</p>
                            ) : replies.map(item => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => onNavigateToNote(item.id)}
                                    className="w-full rounded-lg border border-[var(--app-line)] bg-[var(--app-surface)] p-2.5 text-left transition-colors hover:border-[var(--app-line-strong)]"
                                >
                                    <span className="block truncate text-[12px] font-medium text-[var(--app-text-secondary)]">{item.title || 'Untitled reply'}</span>
                                    <span className="mt-0.5 block line-clamp-2 text-[11px] leading-4 text-[var(--app-muted)]">{getTextFromHtml(item.content)}</span>
                                </button>
                            ))}
                        </div>
                        <div className="shrink-0">
                            <label className="sr-only" htmlFor="note-reply-input">Write a reply</label>
                            <div className="flex items-center gap-1.5">
                                <Input
                                    id="note-reply-input"
                                    value={reply}
                                    onChange={event => setReply(event.target.value)}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter' && !event.shiftKey) {
                                            event.preventDefault();
                                            sendReply();
                                        }
                                    }}
                                    placeholder="Write a reply…"
                                    fullWidth={false}
                                    wrapperClassName="min-w-0 flex-1"
                                />
                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={sendReply}
                                    disabled={!reply.trim()}
                                    aria-label="Send reply"
                                >
                                    <SendIcon className="h-3.5 w-3.5"/>
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {noteTab === 'chat' && (
                    <div className="h-full min-h-0" data-testid="note-chat">
                        <ChatPanel initialPubkey={noteContact} className="h-full"/>
                    </div>
                )}
            </div>
        </aside>
    );
}
