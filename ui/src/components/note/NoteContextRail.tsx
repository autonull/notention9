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
import type {UseNextStepsReturn} from '../../hooks/useNextSteps';
import {ActionChip} from '../ui/ActionChip';
import {Button} from '../ui/Button';
import {Input} from '../ui/Input';
import {Modal} from '../ui/Modal';
import {ArrowRightIcon, ChatIcon, ChevronRightIcon, SendIcon, SparklesIcon} from '../ui/icons';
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
import {useNoteContext} from '../../components/contexts/NoteContext';
import {MatchingRailErrorBoundary} from '../ui/ErrorBoundary';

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

type RailSectionId = 'next' | 'matches' | 'replies';

/** Expanding sections (TODO50 §2.3): every top-level item stays
 *  visible as a header; drill-down is selective per section.
 *  Chat is not a section body — it is a summary row opening a
 *  modal, so the conversation gets full width. */
const RAIL_SECTIONS: Array<{id: RailSectionId; label: string}> =
    NOTE_RAIL_TABS.filter(tab => tab.id !== 'chat') as Array<{id: RailSectionId; label: string}>;

function RailSectionHeader({id, label, count, open, onToggle}: {
    id: RailSectionId;
    label: string;
    count?: number | undefined;
    open: boolean;
    onToggle: () => void;
}) {
    return (
        <button
            type="button"
            data-testid={`note-section-${id}-toggle`}
            aria-expanded={open}
            onClick={onToggle}
            className="flex w-full items-center gap-1.5 px-3 py-2.5 text-left transition-colors hover:bg-[var(--app-hover)]"
        >
            <ChevronRightIcon className={cn('h-3.5 w-3.5 shrink-0 text-[var(--app-faint)] transition-transform', open && 'rotate-90')}/>
            <span className="text-ui-xs font-semibold uppercase tracking-[0.08em] text-[var(--app-muted)]">{label}</span>
            {count !== undefined && count > 0 && (
                <span className="text-ui-xs tabular-nums text-[var(--app-muted)]">{count}</span>
            )}
        </button>
    );
}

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
    const {noteTab} = useView();
    const {notes, addNote, updateNote} = useNotes();
    const {addToast} = useToast();
    const {settings} = useSettings();
    const railVariant = useSurfaceVariant('surface.notecontextrail');
    const isDense = railVariant === 'dense';
    const {matches, missingDetailKey, actionLabel, refreshMatches} = useNoteContext();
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

    // Sections with content start open for the note; the ?tab=
    // deep link (noteTab) seeds its section open as before —
    // except 'next', the legacy default state rather than an
    // explicit choice, so content rules govern it. Defaults are
    // live (matches/next-steps can arrive after the rail mounts
    // while extraction settles) until the user toggles a section;
    // that override then sticks. The rail is keyed by note.id in
    // EditorManager, so overrides reset per note.
    const [sectionOverrides, setSectionOverrides] = useState<Partial<Record<RailSectionId, boolean>>>({});
    const openSections: Record<RailSectionId, boolean> = {
        next: model.hasNextSteps,
        matches: matches.length > 0,
        replies: replies.length > 0,
        ...(noteTab === 'matches' || noteTab === 'replies' ? {[noteTab]: true} : {}),
        ...sectionOverrides,
    };
    const [chatOpen, setChatOpen] = useState(() => noteTab === 'chat');
    const toggleSection = (id: RailSectionId) => {
        setSectionOverrides(prev => ({...prev, [id]: !openSections[id]}));
    };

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

    const sectionCount = (id: RailSectionId): number | undefined =>
        id === 'next' ? model.nextSteps.length : id === 'matches' ? matches.length : replies.length;

    const chatSubtitle = noteContact ? 'Message contact' : settings.nostr?.privkey ? 'Open chat' : 'Add identity to message';

    return (
        <aside
            className={cn('flex h-full min-h-0 flex-col bg-[var(--app-panel)]', className, isDense && 'note-rail-dense')}
            aria-label="Note context"
        >
            <div className="min-h-0 flex-1 overflow-y-auto custom-scrollbar">
                {RAIL_SECTIONS.map(section => (
                    <section key={section.id} className="border-b border-[var(--app-line)]">
                        <RailSectionHeader
                            id={section.id}
                            label={section.label}
                            count={sectionCount(section.id)}
                            open={openSections[section.id]}
                            onToggle={() => toggleSection(section.id)}
                        />
                        {openSections[section.id] && (
                            <div className="px-3 pb-3">
                                {section.id === 'next' && (
                                    <div className="space-y-3">
                                        <NextStepStrip note={note} model={model} onOpenDrawer={onOpenDrawer}/>
                                        {!model.topNextStep && !model.nextSteps.some(step => step.state === 'stale') && (
                                            <div className="space-y-2 px-1 py-2">
                                                <p className="text-ui-sm leading-5 text-[var(--app-muted)]">No next step yet.</p>
                                                {onAddDetail && (
                                                    <ActionChip size="xs" onClick={onAddDetail} label="Add detail" />
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {section.id === 'matches' && (
                                    <MatchingRailErrorBoundary>
                                        <div className="space-y-2" data-testid="note-matches">
                                            <p className="px-1 text-ui-xs leading-4 text-[var(--app-muted)]">
                                                <span data-testid="note-status" data-status={note.status ?? 'open'}>
                                                    Status · {note.status ?? 'open'}
                                                </span>
                                                {timeline.length > 0 && (
                                                    <span data-testid="note-timeline">
                                                        {' · '}{timeline.slice(0, 3).map(entry =>
                                                            `${entry.action} ${new Date(entry.timestamp).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}`
                                                        ).join(' · ')}
                                                    </span>
                                                )}
                                            </p>

                                            {missingDetailKey && !missingDetailDismissed && matches.length === 0 && (
                                                <div
                                                    data-testid="missing-detail-prompt"
                                                    className="flex items-start justify-between gap-2 rounded-lg border border-[var(--color-info-line)] bg-[var(--color-info-bg)] px-2.5 py-2 text-ui-xs leading-4 text-[var(--color-info-text)]"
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
                                                <div className="flex items-start gap-2 px-1 py-3 text-ui-sm leading-5 text-[var(--app-muted)]">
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
                                </MatchingRailErrorBoundary>
                            )}

                            {section.id === 'replies' && (
                                    <div className="space-y-3" data-testid="note-replies">
                                        <div className="space-y-2">
                                            {replies.length === 0 ? (
                                                <p className="px-1 py-2 text-ui-sm text-[var(--app-muted)]">No replies yet.</p>
                                            ) : replies.map(item => (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    onClick={() => onNavigateToNote(item.id)}
                                                    className="w-full rounded-lg border border-[var(--app-line)] bg-[var(--app-surface)] p-2.5 text-left transition-colors hover:border-[var(--app-line-strong)]"
                                                >
                                                    <span className="block truncate text-ui-sm font-medium text-[var(--app-text-secondary)]">{item.title || 'Untitled reply'}</span>
                                                    <span className="mt-0.5 block line-clamp-2 text-ui-xs leading-4 text-[var(--app-muted)]">{getTextFromHtml(item.content)}</span>
                                                </button>
                                            ))}
                                        </div>
                                        <div>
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
                            </div>
                        )}
                    </section>
                ))}

                <button
                    type="button"
                    data-testid="note-chat-open"
                    aria-haspopup="dialog"
                    onClick={() => setChatOpen(true)}
                    className="flex w-full items-center gap-1.5 px-3 py-2.5 text-left transition-colors hover:bg-[var(--app-hover)]"
                >
                    <ChatIcon className="h-3.5 w-3.5 shrink-0 text-[var(--app-faint)]"/>
                    <span className="text-ui-xs font-semibold uppercase tracking-[0.08em] text-[var(--app-muted)]">Chat</span>
                    <span className="min-w-0 flex-1 truncate text-ui-xs text-[var(--app-muted)]">{chatSubtitle}</span>
                    <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-[var(--app-faint)]"/>
                </button>
            </div>

            <Modal
                isOpen={chatOpen}
                onClose={() => setChatOpen(false)}
                title="Chat"
                size="xl"
                bodyVariant="flush"
                testId="note-chat-modal"
            >
                <div data-testid="note-chat" className="h-[65dvh] min-h-0">
                    <ChatPanel initialPubkey={noteContact} className="h-full"/>
                </div>
            </Modal>
        </aside>
    );
}
