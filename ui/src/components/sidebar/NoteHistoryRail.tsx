import React, {useRef, useState} from 'react';
import type {Note, NoteMode, NotesGroup, NotesSection, SortOrder} from '@notention/core';
import {NoteListItem} from './NoteListItem';
import {noteRowTabIndex} from './useNoteDisplay';
import {ArrangeMenu} from '../patterns/ArrangeMenu';
import {PaneResizer} from '../ui/ResizablePane';
import {Input} from '../ui/Input';
import {Tooltip} from '../ui/Overlay';
import {CheckCircleIcon, ChevronDownIcon, InboxIcon, SearchIcon, TagIcon, TrashIcon, XIcon} from '../ui/icons';
import {cn} from '../../utils/ui';

interface NoteHistoryRailProps {
    notes: Note[];
    counts: Record<NotesSection, number>;
    section: NotesSection;
    onSectionChange: (section: NotesSection) => void;
    mode: NoteMode;
    onModeChange: (mode: NoteMode) => void;
    sortOrder: SortOrder;
    onSortOrderChange: (order: SortOrder) => void;
    group: NotesGroup;
    onGroupChange: (group: NotesGroup) => void;
    selectedNoteId: string | null;
    onSelect: (id: string) => void;
    searchTerm: string;
    onSearchChange: (term: string) => void;
    share: number;
    onShareChange: (share: number) => void;
    onRestore?: (note: Note) => void;
    onDelete?: (note: Note) => void;
    className?: string;
}

const SECTIONS: Array<{id: NotesSection; label: string; icon: typeof InboxIcon}> = [
    {id: 'all', label: 'All', icon: InboxIcon},
    {id: 'tasks', label: 'Tasks', icon: CheckCircleIcon},
    {id: 'tags', label: 'Tags', icon: TagIcon},
    {id: 'trash', label: 'Trash', icon: TrashIcon},
];

/** The semantic index: one list with subsets, arrangements, and orders. */
export function NoteHistoryRail({
    notes,
    counts,
    section,
    onSectionChange,
    mode,
    onModeChange,
    sortOrder,
    onSortOrderChange,
    group,
    onGroupChange,
    selectedNoteId,
    onSelect,
    searchTerm,
    onSearchChange,
    share,
    onShareChange,
    onRestore,
    onDelete,
    className,
}: NoteHistoryRailProps) {
    // Notebook parity (TODO50 #3): arrange + section tabs sit behind one
    // View disclosure — session state only, no settings key. A non-All
    // section starts expanded so the active filter stays visible.
    const [viewOpen, setViewOpen] = useState(() => section !== 'all');
    const searchRef = useRef<HTMLInputElement>(null);
    const sectionLabel = SECTIONS.find(tab => tab.id === section)?.label;
    const clearSearch = () => {
        onSearchChange('');
        searchRef.current?.focus();
    };
    return (
        <div
            className={cn('flex h-full min-h-0 w-full shrink-0 lg:w-[var(--history-share)]', className)}
            style={{'--history-share': `${share}%`} as React.CSSProperties}
            data-testid="note-history-rail"
        >
            <div className="flex min-w-0 flex-1 flex-col border-r border-[var(--app-line)] bg-[var(--app-bg)]">
                <div className="shrink-0 space-y-2 px-2 pt-3">
                    <div className="flex items-center gap-1.5">
                        <div className="relative min-w-0 flex-1">
                            <SearchIcon className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--app-muted)]"/>
                            <Input
                                ref={searchRef}
                                value={searchTerm}
                                onChange={event => onSearchChange(event.target.value)}
                                placeholder="Search notes…"
                                aria-label="Search notes"
                                className={cn('h-8 w-full pl-7 text-[12px]', searchTerm && 'pr-7')}
                            />
                            {searchTerm && (
                                <Tooltip content="Clear search" position="bottom">
                                    <button
                                        type="button"
                                        onClick={clearSearch}
                                        aria-label="Clear search"
                                        data-testid="sidebar-search-clear"
                                        className="absolute right-1 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[var(--app-muted)] transition-colors hover:bg-[var(--app-hover)] hover:text-[var(--app-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--app-accent)]/45"
                                    >
                                        <XIcon className="h-3.5 w-3.5"/>
                                    </button>
                                </Tooltip>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => setViewOpen(open => !open)}
                            aria-expanded={viewOpen}
                            aria-controls="sidebar-view-controls"
                            data-testid="sidebar-view-toggle"
                            className={cn(
                                'inline-flex h-8 shrink-0 items-center gap-1 rounded-md px-2 text-[12px] font-medium text-[var(--app-text-secondary)] transition-colors hover:bg-[var(--app-hover)] hover:text-[var(--app-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--app-accent)]/45',
                                viewOpen && 'bg-[var(--app-hover)] text-[var(--app-text)]'
                            )}
                        >
                            <span className="truncate">{sectionLabel && section !== 'all' ? `View · ${sectionLabel}` : 'View'}</span>
                            <ChevronDownIcon className={cn('h-3.5 w-3.5 shrink-0 text-[var(--app-muted)] transition-transform', viewOpen && 'rotate-180')}/>
                        </button>
                    </div>

                    {viewOpen && (
                    <div id="sidebar-view-controls" className="space-y-2">
                        <ArrangeMenu
                            mode={mode}
                            onModeChange={onModeChange}
                            sortOrder={sortOrder}
                            onSortOrderChange={onSortOrderChange}
                            group={group}
                            onGroupChange={onGroupChange}
                            className="shrink-0"
                        />

                    <div className="flex items-center gap-0.5" role="tablist" aria-label="Note filters">
                        {SECTIONS.map(tab => (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={section === tab.id}
                                onClick={() => onSectionChange(tab.id)}
                                className={cn(
                                    'flex h-7 min-w-0 shrink items-center gap-1 rounded-md px-1.5 text-[12px] font-medium transition-colors',
                                    section === tab.id
                                        ? 'bg-[var(--app-raised)] text-[var(--app-text)]'
                                        : 'text-[var(--app-muted)] hover:bg-[var(--app-hover)] hover:text-[var(--app-text-secondary)]'
                                )}
                            >
                                <tab.icon className="h-3.5 w-3.5 shrink-0"/>
                                <span className="truncate">{tab.label}</span>
                                <span className="text-[11px] tabular-nums text-[var(--app-muted)]">{counts[tab.id]}</span>
                            </button>
                        ))}
                    </div>
                    </div>
                    )}
                </div>

                <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
                    {searchTerm
                        ? `${notes.length} ${notes.length === 1 ? 'note' : 'notes'} match "${searchTerm}"`
                        : `${notes.length} ${notes.length === 1 ? 'note' : 'notes'} in ${section}`}
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2 custom-scrollbar" role="list" aria-label="Note history">
                    {notes.length === 0 ? (
                        <p className="px-2 py-4 text-[12px] leading-5 text-[var(--app-muted)]">
                            {section === 'trash'
                                ? 'Trash is empty.'
                                : searchTerm
                                ? 'No notes match your search.'
                                : 'No notes yet.'}
                        </p>
                    ) : notes.map(note => (
                        <NoteListItem
                            key={note.id}
                            note={note}
                            isSelected={selectedNoteId === note.id}
                            onSelect={() => onSelect(note.id)}
                            searchTerm={searchTerm}
                            tabIndex={noteRowTabIndex(notes, selectedNoteId, note.id)}
                            isTrash={section === 'trash'}
                            onRestore={onRestore ? () => onRestore(note) : undefined}
                            onDelete={onDelete ? () => onDelete(note) : undefined}
                        />
                    ))}
                </div>
            </div>

            <PaneResizer
                label="Resize history"
                value={share}
                min={16}
                max={30}
                defaultValue={22}
                onChange={onShareChange}
            />
        </div>
    );
}
