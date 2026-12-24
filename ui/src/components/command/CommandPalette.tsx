import React, { useEffect, useRef, useState, useDeferredValue } from 'react';
import { actionRegistry } from '@notention/core/ui';
import type { RegisteredAction } from '@notention/core/ui/actionRegistry';
import { useActionRegistry } from '../../hooks/useActionRegistry';
import { Button } from '../ui/Button';
import { BookOpenIcon, CheckCircleIcon, CheckIcon, DocumentDuplicateIcon, FolderIcon, HelpCircleIcon, InboxIcon, KeyboardIcon, MapIcon, MenuIcon, NetworkIcon, NoteIcon, PaletteIcon, PlusCircleIcon, SearchIcon, SearchSparkleIcon, SettingsIcon, TrashIcon, XMarkIcon, ZapIcon, type LucideIcon } from '../ui/icons';
import { useView } from '../../hooks/useViewContext';
import { useNotes } from '../../hooks/useNotes';
import { modShortcut } from '../../utils/platform';
import { getTextFromHtml } from '@notention/core';
import {eventBus} from '../../utils/eventBus';
import { sanitizeHTML } from '../../utils/sanitize';
import { cn } from '../../utils/ui';
import { ChatPanel } from '../chat/ChatPanel';
import { NotePreview } from './NotePreview';
import { PALETTE_SCOPES } from '../../config/uiSurfaces';
import { getUrlRouter } from '../../utils/UrlRouter';
import { scoreMatch } from '../../utils/searchScore';
import { announceToScreenReader } from '../../utils/announce';
import { useFocusTrap } from '../ui/Overlay';
import { CommandPaletteErrorBoundary } from '../ui/ErrorBoundary';

// Lazy load NetworkView - heavy component with cytoscape dependency
const NetworkView = React.lazy(() => import('../views/NetworkView').then(m => ({ default: m.NetworkView })));

interface CommandPaletteProps {
    isOpen: boolean;
    onClose: () => void;
    onAction?: (actionId: string) => void;
}

const CATEGORIES: { id: string; label: string; icon: LucideIcon; order: number }[] = [
    { id: 'Capture', label: 'Capture', icon: PlusCircleIcon, order: 10 },
    { id: 'Navigation', label: 'Navigation', icon: MapIcon, order: 20 },
    { id: 'Note', label: 'Note Actions', icon: NoteIcon, order: 30 },
    { id: 'Search', label: 'Search', icon: SearchSparkleIcon, order: 40 },
    { id: 'Match', label: 'Match', icon: ZapIcon, order: 50 },
    { id: 'Help', label: 'Help', icon: HelpCircleIcon, order: 60 },
    { id: 'Settings', label: 'Settings', icon: SettingsIcon, order: 70 },
    { id: 'Palette', label: 'Palette', icon: PaletteIcon, order: 80 },
    { id: 'Notes', label: 'Notes', icon: FolderIcon, order: 90 },
    { id: 'Other', label: 'Other', icon: MenuIcon, order: 100 },
];

function getCategoryInfo(category?: string) {
    return CATEGORIES.find(c => c.id === category) ?? CATEGORIES[CATEGORIES.length - 1]!;
}

// Per-action mnemonics: category icons repeat on every
// row, so familiar commands carry their own icon; unknown ids fall
// back to their category icon.
const ACTION_ICONS: Record<string, LucideIcon> = {
    'capture.focus': KeyboardIcon,
    'capture.newTask': CheckCircleIcon,
    'capture.newJournal': BookOpenIcon,
    'nav.goToInbox': InboxIcon,
    'nav.goToNotes': NoteIcon,
    'nav.goToGraph': NetworkIcon,
    'nav.goToSettings': SettingsIcon,
    'note.delete': TrashIcon,
    'note.duplicate': DocumentDuplicateIcon,
    'search.open': SearchIcon,
    'match.accept': CheckIcon,
    'match.reject': XMarkIcon,
    'help.shortcuts': KeyboardIcon,
};

function formatShortcut(shortcut?: { key: string; ctrl?: boolean; meta?: boolean; shift?: boolean; alt?: boolean }) {
    if (!shortcut) return '';
    const parts: string[] = [];
    if (shortcut.ctrl) parts.push('Ctrl');
    if (shortcut.meta) parts.push('⌘');
    if (shortcut.alt) parts.push('Alt');
    if (shortcut.shift) parts.push('Shift');
    parts.push(shortcut.key.length === 1 ? shortcut.key.toUpperCase() : shortcut.key);
    return parts.join('+');
}

function highlightMatch(text: string, query: string): React.ReactNode {
    const term = query.trim().toLowerCase();
    const index = term ? text.toLowerCase().indexOf(term) : -1;
    if (index === -1) return text;
    return (
        <>
            {text.slice(0, index)}
            <mark className="rounded-sm bg-[var(--app-accent-soft)] px-0.5 text-[var(--app-text)]">{text.slice(index, index + term.length)}</mark>
            {text.slice(index + term.length)}
        </>
    );
}

interface ScoredAction {
    action: RegisteredAction;
    score: number;
    matchedText: string;
}

export function CommandPalette({ isOpen, onClose, onAction }: CommandPaletteProps) {
    const { setActiveView } = useView();
    const { notes } = useNotes();
    const paletteRef = useRef<HTMLDivElement>(null);
    // Trap Tab inside the dialog; the input keeps its own initial focus.
    useFocusTrap(isOpen, undefined, { autoFocus: false, ref: paletteRef });
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const [query, setQuery] = useState('');
    const deferredQuery = useDeferredValue(query);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [results, setResults] = useState<ScoredAction[]>([]);
    const [scope, setScope] = useState<'search' | 'explore' | 'chat'>('search');
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);

    // Get actions and notes for search
    // Subscribe so actions registered after mount (App effect) show up here.
    const { version } = useActionRegistry();
    const paletteActions = actionRegistry.getPaletteActions({ view: 'inbox' });
    const noteActions: RegisteredAction[] = notes.slice(0, 50).map(note => ({
        id: `note:${note.id}`,
        label: note.title || 'Untitled',
        description: getTextFromHtml(note.content),
        category: 'Notes',
        run: () => {
            eventBus.emit('nav:open-note', {noteId: note.id});
        },
        priority: 10,
        tags: [
            'note',
            ...note.tags,
            ...note.properties.flatMap(property => [property.key, ...property.values]),
        ],
        inPalette: true,
    }));

    // Search and rank results (deferred for responsive input)
    useEffect(() => {
        const allActions = [...paletteActions, ...noteActions];
        const scored: ScoredAction[] = [];

        for (const action of allActions) {
            const score = scoreMatch(deferredQuery, action);
            if (score !== null) {
                // Notes rank below commands of equal relevance
                const adjusted = action.id.startsWith('note:') ? score - 50 : score;
                scored.push({action, score: adjusted, matchedText: action.label});
            }
        }

        scored.sort((a, b) => b.score - a.score);
        setResults(scored.slice(0, 100));
        setSelectedIndex(0);
        setIsPreviewOpen(false);
    }, [deferredQuery, paletteActions, noteActions]);

    // Announce async result counts to assistive tech once the query settles.
    useEffect(() => {
        if (!isOpen || scope !== 'search' || !query.trim()) return;
        const timer = setTimeout(() => {
            const count = results.length;
            announceToScreenReader(
                count === 0
                    ? `No results for ${query}`
                    : `${count} ${count === 1 ? 'result' : 'results'} for ${query}`
            );
        }, 500);
        return () => clearTimeout(timer);
    }, [isOpen, scope, query, results.length]);

    // Focus input on open
    useEffect(() => {
        if (isOpen) {
            setQuery('');
            setSelectedIndex(0);
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const timer = setTimeout(() => {
            const target = scope === 'search'
                ? inputRef.current
                : paletteRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]') ?? paletteRef.current;
            target?.focus();
        }, 0);
        return () => clearTimeout(timer);
    }, [isOpen, scope]);

    useEffect(() => {
        const openSearch = () => setScope('search');
        const openExplore = () => setScope('explore');
        const openChat = () => setScope('chat');
        window.addEventListener('nav:open-search', openSearch);
        window.addEventListener('nav:open-explore', openExplore);
        window.addEventListener('nav:open-chat', openChat);
        return () => {
            window.removeEventListener('nav:open-search', openSearch);
            window.removeEventListener('nav:open-explore', openExplore);
            window.removeEventListener('nav:open-chat', openChat);
        };
    }, []);

    // Sync scope with URL route on mount/open
    useEffect(() => {
        if (!isOpen) return;
        const router = getUrlRouter();
        const route = router.getCurrentRoute();
        if (route.chat) setScope('chat');
        else if (route.explore) setScope('explore');
        else setScope('search');
    }, [isOpen]);

    // Handle keyboard navigation
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (scope !== 'search' && e.key !== 'Escape') return;
            switch (e.key) {
                case 'Escape':
                    e.preventDefault();
                    if (isPreviewOpen) setIsPreviewOpen(false);
                    else onClose();
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    setSelectedIndex(i => Math.min(i + 1, results.length - 1));
                    setIsPreviewOpen(false);
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    setSelectedIndex(i => Math.max(i - 1, 0));
                    setIsPreviewOpen(false);
                    break;
                case 'ArrowRight':
                    if (results[selectedIndex]?.action.id.startsWith('note:')) {
                        e.preventDefault();
                        setIsPreviewOpen(open => !open);
                    }
                    break;
                case 'Enter':
                    e.preventDefault();
                    if (results[selectedIndex]) {
                        executeAction(results[selectedIndex].action);
                    }
                    break;
                case 'Tab':
                    // Allow tab for indentation in input
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, results, selectedIndex, onClose, scope, isPreviewOpen]);

    const executeAction = (action: RegisteredAction) => {
        try {
            action.run({ view: 'inbox' });
            onAction?.(action.id);
            onClose();
        } catch (err) {
            console.error('[CommandPalette] Action failed:', err);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(e.target.value);
        setIsPreviewOpen(false);
    };

    if (!isOpen) return null;

    const selectedAction = results[selectedIndex];
    const previewNote = isPreviewOpen && selectedAction?.action.id.startsWith('note:')
        ? notes.find(note => note.id === selectedAction.action.id.slice(5))
        : undefined;

    return (
        <CommandPaletteErrorBoundary>
            <div
                className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
                role="dialog"
                aria-modal="true"
                aria-label="Search"
            >
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/55"
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Palette */}
            <div ref={paletteRef} tabIndex={-1} className={cn('relative w-full overflow-hidden rounded-xl border border-[var(--app-line)] bg-[var(--app-panel)] shadow-[var(--app-shadow)] animate-slide-in-down focus:outline-none focus-visible:outline-none', scope === 'explore' || previewNote ? 'max-w-5xl' : 'max-w-[40rem]')}>
                {scope === 'search' && (
                    <div className="flex h-12 items-center gap-2.5 border-b border-[var(--app-line)] px-4">
                        <SearchIcon className="h-4 w-4 shrink-0 text-[var(--app-faint)]" aria-hidden="true" />
                        <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={handleInputChange}
                            placeholder="Search notes, details, tags, and commands…"
                            data-testid="command-palette-input"
                            className="h-11 min-w-0 flex-1 bg-transparent px-0 text-ui-lg text-[var(--app-text)] placeholder:text-[var(--app-faint)] outline-none focus:outline-none focus-visible:outline-none"
                            autoComplete="off"
                            spellCheck={false}
                        />
                        <kbd className="shrink-0 rounded border border-[var(--app-line)] bg-[var(--app-bg)] px-1.5 py-0.5 font-mono text-ui-xs text-[var(--app-faint)]">
                            {modShortcut('K')}
                        </kbd>
                    </div>
                )}

                <div className="flex h-10 items-center gap-1 border-b border-[var(--app-line)] px-3" role="tablist" aria-label="Search scope">
                    {PALETTE_SCOPES.map(item => (
                        <button
                            key={item.id}
                            type="button"
                            role="tab"
                            onClick={() => setScope(item.id)}
                            aria-selected={scope === item.id}
                            aria-controls={`panel-${item.id}`}
                            id={`tab-${item.id}`}
                            className={cn(
                                'h-7 rounded-md px-2.5 text-ui-sm font-medium transition-colors',
                                scope === item.id
                                    ? 'bg-[var(--app-hover)] text-[var(--app-text)]'
                                    : 'text-[var(--app-muted)] hover:text-[var(--app-text-secondary)]'
                            )}
                        >
                            {item.label}
                        </button>
                    ))}
                    <div id="scope-announcer" role="status" aria-live="polite" aria-atomic="true" className="sr-only">
                        {scope === 'search' && 'Search mode active'}
                        {scope === 'explore' && 'Explore mode active'}
                        {scope === 'chat' && 'Chat mode active'}
                    </div>
                </div>

                {/* Results */}
                {scope === 'explore' ? (
                    <div id="panel-explore" role="tabpanel" aria-labelledby="tab-explore" className="h-[60vh] p-2">
                        <React.Suspense fallback={<div className="flex h-full items-center justify-center text-[var(--app-muted)]">Loading network…</div>}>
                            <NetworkView/>
                        </React.Suspense>
                    </div>
                ) : scope === 'chat' ? (
                    <div id="panel-chat" role="tabpanel" aria-labelledby="tab-chat" className="h-[60vh] p-2">
                        <ChatPanel className="h-full"/>
                    </div>
                ) : (
                <div id="panel-search" role="tabpanel" aria-labelledby="tab-search" className="flex max-h-[60vh] flex-col md:flex-row">
                <div
                    ref={listRef}
                    className="min-h-0 min-w-0 flex-1 overflow-y-auto p-1.5"
                    role="listbox"
                    aria-label="Search results"
                >
                    {results.length === 0 ? (
                        <div className="px-4 py-10 text-center text-ui-sm text-[var(--app-muted)]">
                            {query ? 'No matching commands or notes' : 'Type to search commands and notes'}
                        </div>
                    ) : (
                        <>
                            {(() => {
                                // Group results by category
                                const grouped = new Map<string, ScoredAction[]>();
                                for (const result of results) {
                                    const category = result.action.category || 'Other';
                                    if (!grouped.has(category)) grouped.set(category, []);
                                    grouped.get(category)!.push(result);
                                }

                                // Sort categories by their defined order
                                const sortedCategories = Array.from(grouped.keys()).sort((a, b) => {
                                    const orderA = getCategoryInfo(a).order;
                                    const orderB = getCategoryInfo(b).order;
                                    return orderA - orderB;
                                });

                                let flatIndex = 0;
                                return sortedCategories.map(category => {
                                    const categoryResults = grouped.get(category)!;
                                    const categoryInfo = getCategoryInfo(category);
                                    const isNotesCategory = category === 'Notes';

                                    return (
                                        <div key={category} className="space-y-1">
                                            <div className="flex items-center gap-2 px-2 py-1.5 text-ui-xs font-medium uppercase tracking-wider text-[var(--app-muted)]">
                                                <categoryInfo.icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                                <span>{categoryInfo.label}</span>
                                                <span className="ml-auto text-[var(--app-faint)]">{categoryResults.length}</span>
                                            </div>
                                            {categoryResults.map((result, localIndex) => {
                                                const action = result.action;
                                                const isSelected = flatIndex === selectedIndex;
                                                const isNote = action.id.startsWith('note:');
                                                const RowIcon = isNote ? NoteIcon : (ACTION_ICONS[action.id] ?? categoryInfo.icon);

                                                flatIndex++;
                                                return (
                                                    <button
                                                        key={action.id}
                                                        type="button"
                                                        onClick={() => executeAction(action)}
                                                        onMouseEnter={() => setSelectedIndex(flatIndex - 1)}
                                                        className={cn(
                                                            'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors',
                                                            isSelected
                                                                ? 'bg-[var(--app-raised)] text-[var(--app-text)]'
                                                                : 'text-[var(--app-text-secondary)] hover:bg-[var(--app-hover)]'
                                                        )}
                                                        role="option"
                                                        aria-selected={isSelected}
                                                    >
                                                        <RowIcon className={cn('h-4 w-4 shrink-0', isSelected ? 'text-[var(--app-accent-text)]' : 'text-[var(--app-faint)]')} aria-hidden="true" />
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center gap-2 truncate">
                                                                <span className="truncate text-ui-md font-medium">
                                                                    {highlightMatch(action.label, query)}
                                                                </span>
                                                                {action.shortcutDisplay && (
                                                                    <kbd className="ml-auto shrink-0 rounded border border-[var(--app-line)] px-1.5 py-0.5 font-mono text-ui-xs text-[var(--app-faint)]">
                                                                        {action.shortcutDisplay}
                                                                    </kbd>
                                                                )}
                                                            </div>
                                                            {action.description && (
                                                                <div className="truncate text-ui-xs text-[var(--app-muted)]">
                                                                    {highlightMatch(action.description, query)}
                                                                </div>
                                                            )}
                                                        </div>
                                                        {isNote && !isNotesCategory && (
                                                            <span className="shrink-0 rounded border border-[var(--app-line)] px-1.5 py-0.5 text-ui-xs text-[var(--app-faint)]">
                                                                Note
                                                            </span>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    );
                                });
                            })()}
                        </>
                    )}
                </div>
                {previewNote && <NotePreview note={previewNote}/>}
                </div>
                )}

                {/* Footer hint */}
                <div className="flex items-center justify-between border-t border-[var(--app-line)] px-4 py-2 text-ui-xs text-[var(--app-faint)]">
                    <span>{scope === 'search' ? '↑↓ navigate • → preview • Enter open • Esc close' : 'Esc close'}</span>
                    <span className="tabular-nums">
                        {scope === 'search'
                            ? results.length + ' ' + (results.length === 1 ? 'result' : 'results')
                            : scope === 'explore'
                                ? 'Public notes'
                                : 'Encrypted chat'}
                    </span>
                </div>
            </div>
        </div>
    </CommandPaletteErrorBoundary>
);
}