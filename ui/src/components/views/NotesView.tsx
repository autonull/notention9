import React, {useEffect, useMemo, useRef, useState, useTransition, useDeferredValue} from 'react';
import {NoteFilter, type Note, type NotesSection} from '@notention/core';

import {useView} from '../../hooks/useViewContext';
import {useNotesView} from '../../hooks/useNotesView';
import {useNotes} from '../../hooks/useNotes';
import {useDemoWorkspace} from '../../hooks/useDemoWorkspace';
import {useSettings} from '../../hooks/useSettingsContext';
import {useToast} from '../../hooks/useToast';
import {useOptimisticUpdate} from '../../hooks/useOptimisticUpdate';
import {NoteListItem} from '../sidebar/NoteListItem';
import {NoteGridItem} from '../sidebar/NoteGridItem';
import {NoteHistoryRail} from '../sidebar/NoteHistoryRail';
import {noteRowTabIndex} from '../sidebar/useNoteDisplay';
import {EmptyState, EmptyStatePreset, NotesEmptyIllustration, ConfirmationModal} from '../ui/Primitives';
import {Button} from '../ui/Button';
import {DictateButton} from '../ui/DictateButton';
import {ArrowLeftIcon, CheckCircleIcon, InboxIcon, PlusIcon, RefreshIcon, TagIcon, TrashIcon} from '../ui/icons';
import {browseModeLabel} from '../../config/uiSurfaces';
import {selectIndex, type NoteIndexGroup} from '../../utils/noteIndex';
import {HelpShortcutCard} from '../help/HelpShortcutCard';
import {ArrangeMenu} from '../patterns/ArrangeMenu';
import {getSelectedVariant} from '../../dev/generatedMatchCard';

type Section = NotesSection;

// Editor (tiptap), Map (leaflet) and Timeline (calendar) load on first use
// via the hook below, keeping them out of the initial bundle (#95/#96).
const loadEditorManager = () => import('../editor/EditorManager').then(m => ({default: m.EditorManager}));
const loadMapView = () => import('./MapView').then(m => ({default: m.MapView}));
const loadTimelineView = () => import('./TimelineView').then(m => ({default: m.TimelineView}));

function useLazyComponent<P extends object>(
    needed: boolean,
    load: () => Promise<{default: React.ComponentType<P>}>,
): React.ComponentType<P> | null {
    const [component, setComponent] = useState<React.ComponentType<P> | null>(null);
    useEffect(() => {
        if (!needed || component) return;
        let live = true;
        void load().then(m => { if (live) setComponent(() => m.default); });
        return () => { live = false; };
    }, [needed, component, load]);
    return component;
}

const SCROLL_KEY = 'notention-notes-scroll';

/** Section tabs for the sidebar-tabs variant (ADR 021; mirrors the rail tablist). */
const SIDEBAR_TABS: Array<{id: NotesSection; label: string; icon: typeof InboxIcon}> = [
    {id: 'all', label: 'All', icon: InboxIcon},
    {id: 'tasks', label: 'Tasks', icon: CheckCircleIcon},
    {id: 'tags', label: 'Tags', icon: TagIcon},
    {id: 'trash', label: 'Trash', icon: TrashIcon},
];

export function NotesView() {
    const {selectedNote, updateNote} = useNotesView();
    const demo = useDemoWorkspace();
    const {
        selectedNoteId,
        setSelectedNoteId,
        notesSection,
        setNotesSection,
        notesMode,
        setNotesMode,
        sortOrder,
        setSortOrder,
        notesGroup,
        setNotesGroup,
        searchTerm,
        setSearchTerm,
        userLocation,
        historyShare,
        setHistoryShare,
    } = useView();

    // React 19 concurrent features: defer search filtering to keep UI responsive
    const [isPending, startTransition] = useTransition();
    const deferredSearchTerm = useDeferredValue(searchTerm);

    const handleSearchChange = (term: string) => {
        startTransition(() => {
            setSearchTerm(term);
        });
    };
    const {notes: allNotes, restoreNote, permanentlyDeleteNote, addNote} = useNotes();
    const {settings} = useSettings();
    const {addToast} = useToast();
    const {execute: executeOptimistic, isPending: optimisticPending} = useOptimisticUpdate<{action: 'delete' | 'restore'; note: Note; previousNotes?: Note[]}>();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);
    const [undoStack, setUndoStack] = useState<Array<{action: 'delete' | 'restore'; note: Note; timestamp: number}>>([]);
    const EditorManager = useLazyComponent(!!selectedNote, loadEditorManager);

    const section: Section = notesSection;
    const activeMode = section === 'trash' ? 'list' : notesMode;
    const modeSurface = activeMode !== 'list' && !selectedNote;
    // UISG notesview variants (P1.4, dimension-scoped §3.1): the sidebar
    // dimension drives rail collapsing in mode surfaces; the board
    // dimension drives Board column fit (context-aware: mobile default
    // is board-fit-columns, U9/M1).
    const uisgVariant = useMemo(() => getSelectedVariant('surface.notesview'), []);
    const sidebarVariant = useMemo(() => getSelectedVariant('surface.notesview', 'sidebar'), []);
    const boardVariant = useMemo(() => getSelectedVariant('surface.notesview', 'board'), []);
    const collapseRail = sidebarVariant === 'sidebar-collapsed' && modeSurface;
    // sidebar-tabs (ADR 021): section tab bar replaces the rail in canvas modes.
    const tabsRail = sidebarVariant === 'sidebar-tabs' && modeSurface;
    const MapView = useLazyComponent(activeMode === 'map', loadMapView);
    const TimelineView = useLazyComponent(activeMode === 'timeline', loadTimelineView);

    useEffect(() => {
        const saved = Number(sessionStorage.getItem(SCROLL_KEY) ?? '0');
        if (saved > 0) requestAnimationFrame(() => scrollRef.current?.scrollTo({top: saved}));
        return () => {
            sessionStorage.setItem(SCROLL_KEY, String(scrollRef.current?.scrollTop ?? 0));
        };
    }, []);

    const noteFilter = useMemo(() => new NoteFilter(settings.ontology ?? []), [settings.ontology]);
    const index = useMemo(() => selectIndex(allNotes, {
        subset: section,
        arrangement: activeMode,
        order: sortOrder,
        group: notesGroup,
        query: deferredSearchTerm,
        location: userLocation,
    }, noteFilter), [allNotes, section, activeMode, sortOrder, notesGroup, deferredSearchTerm, userLocation, noteFilter]);

    const filteredNotes = index.items;
    const counts = index.counts;

    const selectNote = (id: string) => {
        if (section === 'trash') return;
        setSelectedNoteId(id);
    };

    const createNote = () => {
        const note = addNote({title: '', content: ''});
        setSelectedNoteId(note.id);
    };

    // Empty-notebook capture (TODO50 §2.0): typing here creates the
    // first note directly — notebook parity for a new user.
    const [captureText, setCaptureText] = useState('');
    const submitCapture = () => {
        const text = captureText.trim();
        if (!text) return;
        const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const note = addNote({title: text, content: `<p>${escapeHtml(text)}</p>`});
        setCaptureText('');
        setSelectedNoteId(note.id);
    };
    // Voice capture (TODO50 §2.0 slice 3): dictated phrases append to
    // the typed capture text; the button hides where unsupported.
    const appendCapture = (text: string) =>
        setCaptureText(prev => (prev.trim() ? `${prev.trimEnd()} ${text}` : text));

    // Map capture (TODO46 #30): MapView dispatches `drop-pin` with the
    // clicked/center coordinates; create a located note and open it so
    // the user can title it (same empty-title start as createNote).
    useEffect(() => {
        const onDropPin = (event: Event) => {
            const {lat, lng} = (event as CustomEvent<{lat: number; lng: number}>).detail;
            const note = addNote({
                title: '',
                content: '',
                properties: [{key: 'location', operator: 'is', values: [`${lat.toFixed(5)},${lng.toFixed(5)}`]}],
            });
            setSelectedNoteId(note.id);
        };
        window.addEventListener('drop-pin', onDropPin);
        return () => window.removeEventListener('drop-pin', onDropPin);
    }, [addNote, setSelectedNoteId]);

    const renderNote = (note: Note) => (
        <NoteGridItem
            key={note.id}
            note={note}
            isSelected={selectedNoteId === note.id}
            onSelect={() => selectNote(note.id)}
        />
    );

    const handleDelete = (note: Note) => {
        setNoteToDelete(note);
    };

    const handleRestore = async (note: Note) => {
        const previousNotes = [...allNotes];
        
        await executeOptimistic(
            {action: 'restore', note, previousNotes},
            {
                updateFn: async ({note}) => {
                    restoreNote(note.id);
                },
                rollbackFn: async () => {
                    // Restore is hard to rollback, but we could re-delete
                    permanentlyDeleteNote(note.id);
                },
                successMessage: 'Note restored',
                errorMessage: 'Failed to restore note',
            }
        );
        
        // Add to undo stack
        setUndoStack(prev => [...prev.slice(-9), {action: 'restore', note, timestamp: Date.now()}]);
    };

    const confirmDelete = async () => {
        if (!noteToDelete) return;
        
        const previousNotes = [...allNotes];
        
        await executeOptimistic(
            {action: 'delete', note: noteToDelete, previousNotes},
            {
                updateFn: async ({note}) => {
                    permanentlyDeleteNote(note.id);
                },
                rollbackFn: async ({note}) => {
                    // Rollback would restore the note
                    restoreNote(note.id);
                },
                successMessage: 'Note permanently deleted',
                errorMessage: 'Failed to delete note',
            }
        );
        
        // Add to undo stack
        setUndoStack(prev => [...prev.slice(-9), {action: 'delete', note: noteToDelete, timestamp: Date.now()}]);
        
        setNoteToDelete(null);
        if (selectedNoteId === noteToDelete.id) setSelectedNoteId(null);
    };

    const undoLastAction = async () => {
        if (undoStack.length === 0) return;
        
        const lastAction = undoStack[undoStack.length - 1];
        if (!lastAction) return;
        setUndoStack(prev => prev.slice(0, -1));
        
        if (lastAction.action === 'delete') {
            // Undo delete = restore
            restoreNote(lastAction.note.id);
            addToast('Delete undone', 'success');
        } else if (lastAction.action === 'restore') {
            // Undo restore = delete again
            permanentlyDeleteNote(lastAction.note.id);
            addToast('Restore undone', 'success');
        }
    };

    if (counts.all === 0 && counts.trash === 0 && !searchTerm) {
        return (
            <div className="flex h-full min-h-0 flex-col overflow-y-auto px-6 py-6 custom-scrollbar">
                <div aria-hidden="true" className="flex-1"/>
                <EmptyStatePreset
                    type="firstNote"
                    onCreateNote={createNote}
                    onLoadSample={demo.load}
                    capture={(
                        <form
                            className="relative mb-6 w-full max-w-md"
                            onSubmit={(e) => { e.preventDefault(); submitCapture(); }}
                        >
                            <input
                                autoFocus
                                data-testid="first-note-capture"
                                value={captureText}
                                onChange={(e) => setCaptureText(e.target.value)}
                                placeholder="Type here — it becomes your first note"
                                aria-label="Type here — it becomes your first note"
                                className="w-full rounded-lg border border-[var(--app-line)] bg-[var(--app-surface)] px-4 py-3 pr-12 text-ui-xl text-[var(--app-text)] placeholder:text-[var(--app-faint)] focus:border-[var(--app-accent)] focus:outline-none"
                            />
                            <DictateButton
                                onText={appendCapture}
                                className="absolute right-1.5 top-1/2 h-9 w-9 -translate-y-1/2"
                            />
                        </form>
                    )}
                />
                <div aria-hidden="true" className="flex-1"/>
            </div>
        );
    }

    return (
        <div className="flex h-full min-h-0" data-uisg-variant={uisgVariant ?? undefined} data-uisg-sidebar-variant={sidebarVariant ?? undefined} data-uisg-board-variant={boardVariant ?? undefined}>
            {!collapseRail && !tabsRail && (
            <NoteHistoryRail
                notes={filteredNotes}
                counts={counts}
                section={section}
                onSectionChange={setNotesSection}
                mode={notesMode}
                onModeChange={setNotesMode}
                sortOrder={sortOrder}
                onSortOrderChange={setSortOrder}
                group={notesGroup}
                onGroupChange={setNotesGroup}
                selectedNoteId={selectedNoteId}
                onSelect={selectNote}
                searchTerm={searchTerm}
                onSearchChange={handleSearchChange}
                share={historyShare}
                onShareChange={setHistoryShare}
                onRestore={handleRestore}
                onDelete={handleDelete}
                className={selectedNote || modeSurface ? 'hidden lg:flex' : 'flex'}
            />
            )}

            <div className={selectedNote || modeSurface ? 'flex min-w-0 flex-1' : 'hidden min-w-0 flex-1 lg:flex'}>
                {selectedNote ? (
                    EditorManager ? (
                        <EditorManager
                            key={selectedNote.id}
                            note={selectedNote}
                            onSave={updateNote}
                            sortedNotes={filteredNotes}
                        />
                    ) : (
                        <div data-testid="editor-loading" className="flex h-full min-h-0 w-full items-center justify-center text-sm text-[var(--app-faint)]">
                            Loading editor…
                        </div>
                    )
                ) : (
                    <div className="flex h-full min-h-0 w-full flex-col">
                        {collapseRail && (
                            <div className="flex h-11 shrink-0 items-center gap-2 border-b border-[var(--app-line)] px-3" data-testid="notesview-collapsed-bar">
                                <ArrangeMenu
                                    mode={notesMode}
                                    onModeChange={setNotesMode}
                                    sortOrder={sortOrder}
                                    onSortOrderChange={setSortOrder}
                                    group={notesGroup}
                                    onGroupChange={setNotesGroup}
                                />
                                <span className="ml-auto text-ui-xs font-medium text-[var(--app-muted)]">{browseModeLabel(activeMode)}</span>
                            </div>
                        )}
                        {tabsRail && (
                            <div className="flex h-11 shrink-0 items-center gap-2 border-b border-[var(--app-line)] px-3" data-testid="notesview-tabs-bar" role="tablist" aria-label="Note filters">
                                {SIDEBAR_TABS.map(tab => (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={section === tab.id}
                                        onClick={() => setNotesSection(tab.id)}
                                        className={`flex h-7 min-w-0 shrink items-center gap-1 rounded-md px-1.5 text-ui-sm font-medium transition-colors ${section === tab.id ? 'bg-[var(--app-raised)] text-[var(--app-text)]' : 'text-[var(--app-muted)] hover:bg-[var(--app-hover)] hover:text-[var(--app-text-secondary)]'}`}
                                    >
                                        <tab.icon className="h-3.5 w-3.5 shrink-0"/>
                                        <span className="truncate">{tab.label}</span>
                                        <span className="text-ui-xs tabular-nums text-[var(--app-muted)]">{counts[tab.id]}</span>
                                    </button>
                                ))}
                                <ArrangeMenu
                                    mode={notesMode}
                                    onModeChange={setNotesMode}
                                    sortOrder={sortOrder}
                                    onSortOrderChange={setSortOrder}
                                    group={notesGroup}
                                    onGroupChange={setNotesGroup}
                                />
                                <span className="ml-auto text-ui-xs font-medium text-[var(--app-muted)]">{browseModeLabel(activeMode)}</span>
                            </div>
                        )}
                        {modeSurface && (
                            <div className="flex h-11 shrink-0 items-center gap-2 border-b border-[var(--app-line)] px-3 lg:hidden">
                                <button
                                    type="button"
                                    onClick={() => setNotesMode('list')}
                                    className="inline-flex h-10 touch-target items-center gap-1 rounded-md px-2 text-ui-sm font-medium text-[var(--app-muted)] transition-colors hover:bg-[var(--app-hover)] hover:text-[var(--app-text)]"
                                >
                                    <ArrowLeftIcon className="h-3.5 w-3.5"/>
                                    Notes
                                </button>
                                <span className="ml-auto text-ui-xs font-medium text-[var(--app-muted)]">{browseModeLabel(activeMode)}</span>
                            </div>
                        )}
                        <div ref={scrollRef} className="flex min-h-0 flex-1 flex-col overflow-y-auto custom-scrollbar">
                            <div className="min-h-0 flex-1 px-4 pb-24 pt-4 md:px-6">
                                {filteredNotes.length === 0 ? (
                                    <div className="flex min-h-[40vh] items-center justify-center flex-col">
                                        <EmptyState
                                            variant="illustrated"
                                            illustration={<NotesEmptyIllustration/>}
                                            title={searchTerm ? 'No notes match your search' : section === 'trash' ? 'Trash is empty' : 'No notes yet'}
                                            description={searchTerm
                                                ? 'Try a different word, or clear the search to see every note.'
                                                : section === 'trash'
                                                ? 'Deleted notes appear here.'
                                                : 'Start a page. A title, a sentence, one detail is enough.'}
                                        />
                                        {searchTerm && (
                                            <div className="mt-8 w-full max-w-md" data-testid="search-no-results-shortcuts">
                                                <HelpShortcutCard view="notes" />
                                            </div>
                                        )}
                                    </div>
                                ) : activeMode === 'board' ? (
                                    <Board groups={index.groups} renderNote={renderNote} fit={boardVariant === 'board-fit-columns'}/>
                                ) : activeMode === 'map' ? (
                                    MapView ? <MapView/> : (
                                        <div data-testid="map-loading" className="flex h-full min-h-0 w-full items-center justify-center text-sm text-[var(--app-faint)]">
                                            Loading map…
                                        </div>
                                    )
                                ) : activeMode === 'timeline' ? (
                                    TimelineView ? <TimelineView/> : (
                                        <div data-testid="timeline-loading" className="flex h-full min-h-0 w-full items-center justify-center text-sm text-[var(--app-faint)]">
                                            Loading timeline…
                                        </div>
                                    )
                                ) : activeMode === 'list' ? (
                                    <div className="space-y-0.5" role="list" aria-label="Notes" data-testid="notes-list-items">
                                        {filteredNotes.map(note => (
                                            <NoteListItem
                                                key={note.id}
                                                note={note}
                                                isSelected={selectedNoteId === note.id}
                                                onSelect={() => selectNote(note.id)}
                                                searchTerm={searchTerm}
                                                tabIndex={noteRowTabIndex(filteredNotes, selectedNoteId, note.id)}
                                                isTrash={section === 'trash'}
                                                onRestore={section === 'trash' ? () => handleRestore(note) : undefined}
                                                onDelete={section === 'trash' ? () => handleDelete(note) : undefined}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <div
                                        className="grid grid-cols-1 gap-[var(--ui-gap)] sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
                                        role="list"
                                        aria-label="Notes"
                                        data-testid="notes-grid-items"
                                    >
                                        {filteredNotes.map(note => (
                                            <NoteGridItem
                                                key={note.id}
                                                note={note}
                                                isSelected={selectedNoteId === note.id}
                                                onSelect={() => selectNote(note.id)}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <ConfirmationModal
                isOpen={!!noteToDelete}
                onClose={() => setNoteToDelete(null)}
                onConfirm={confirmDelete}
                title="Delete note permanently?"
                message={`"${noteToDelete?.title || 'Untitled note'}" will be removed forever. This cannot be undone.`}
                confirmLabel="Delete forever"
                isDestructive
            />

            {/* Undo Snackbar */}
            {undoStack.length > 0 && (
                <div
                    className="fixed bottom-4 right-4 z-50 animate-slide-in-up"
                    role="status"
                    aria-live="polite"
                >
                    <div className="flex items-center gap-2 px-4 py-3 rounded-lg border border-[var(--app-line)] bg-[var(--app-panel)] shadow-[var(--app-shadow)]">
                        <RefreshIcon className="h-5 w-5 text-[var(--app-accent)]" />
                        <span className="text-sm text-[var(--app-text)]">
                            {undoStack[undoStack.length - 1]!.action === 'delete' ? 'Note deleted' : 'Note restored'}
                        </span>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={undoLastAction}
                            className="text-[var(--app-accent)] hover:bg-[var(--app-accent-soft)]"
                        >
                            Undo
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

function Board({groups, renderNote, fit = false}: {
    groups: NoteIndexGroup[];
    renderNote: (note: Note) => React.ReactNode;
    fit?: boolean;
}) {
    if (groups.length === 0) {
        return (
            <p className="px-1 py-8 text-ui-sm text-[var(--app-muted)]">
                Group this board by status to see columns.
            </p>
        );
    }

    return (
        <div
            className={fit ? 'flex items-start gap-3 pb-4' : 'flex items-start gap-3 overflow-x-auto pb-4'}
            role="list"
            aria-label="Board"
            data-board-fit={fit || undefined}
        >
            {groups.map(group => (
                <section key={group.id} role="listitem" className={fit ? 'min-w-0 flex-1 basis-0' : 'min-w-[15rem] max-w-[20rem] flex-1 basis-0 shrink-0'}>
                    <h3 className="mb-1 flex items-center justify-between gap-2 px-1 text-ui-sm font-medium text-[var(--app-text-secondary)]">
                        <span className="truncate capitalize" title={group.label}>
                            {group.label}
                        </span>
                        <span className="text-ui-xs tabular-nums text-[var(--app-faint)]">{group.notes.length}</span>
                    </h3>
                    <div className="space-y-2" role="list" aria-label={`${group.label} notes`}>
                        {group.notes.map(renderNote)}
                    </div>
                </section>
            ))}
        </div>
    );
}
