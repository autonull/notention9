import React from 'react';
import { cn } from '../../utils/ui';
import { KeyIcon, SearchIcon, SparklesIcon, PlusCircleIcon, Heading1Icon, MapPinIcon, TagIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon, ArrowDownIcon } from '../ui/icons';
import { modShortcut, altShortcut } from '../../utils/platform';

export interface HelpShortcutCardProps {
    view: 'notes' | 'dashboard' | 'map' | 'network' | 'settings' | 'inbox' | 'graph' | 'timeline' | 'board' | 'canvas';
    className?: string;
}

const VIEW_SHORTCUTS: Record<string, Array<{ keys: string; label: string; icon: React.ComponentType<{ className?: string }> }>> = {
    notes: [
        { keys: modShortcut('N'), label: 'New note', icon: PlusCircleIcon },
        { keys: modShortcut('K'), label: 'Command palette', icon: SparklesIcon },
        { keys: modShortcut('/'), label: 'Search notes', icon: SearchIcon },
        { keys: modShortcut('Shift+P'), label: 'Add detail', icon: TagIcon },
        { keys: modShortcut('S'), label: 'Save note', icon: KeyIcon },
        { keys: `${altShortcut('↑')} / ${altShortcut('↓')}`, label: 'Prev / Next note', icon: ArrowUpIcon },
        { keys: altShortcut('←'), label: 'Back to list', icon: ArrowLeftIcon },
    ],
    dashboard: [
        { keys: modShortcut('N'), label: 'New note', icon: PlusCircleIcon },
        { keys: modShortcut('K'), label: 'Command palette', icon: SparklesIcon },
        { keys: modShortcut('/'), label: 'Search notes', icon: SearchIcon },
    ],
    map: [
        { keys: modShortcut('N'), label: 'New note', icon: PlusCircleIcon },
        { keys: modShortcut('K'), label: 'Command palette', icon: SparklesIcon },
        { keys: modShortcut('/'), label: 'Search notes', icon: SearchIcon },
        { keys: modShortcut('Shift+P'), label: 'Add location', icon: MapPinIcon },
    ],
    network: [
        { keys: modShortcut('N'), label: 'New note', icon: PlusCircleIcon },
        { keys: modShortcut('K'), label: 'Command palette', icon: SparklesIcon },
        { keys: modShortcut('/'), label: 'Search notes', icon: SearchIcon },
    ],
    inbox: [
        { keys: modShortcut('N'), label: 'New note', icon: PlusCircleIcon },
        { keys: modShortcut('K'), label: 'Command palette', icon: SparklesIcon },
        { keys: modShortcut('/'), label: 'Search', icon: SearchIcon },
        { keys: modShortcut('Enter'), label: 'Accept match', icon: ArrowRightIcon },
        { keys: 'Esc', label: 'Reject match', icon: ArrowLeftIcon },
    ],
    graph: [
        { keys: modShortcut('N'), label: 'New note', icon: PlusCircleIcon },
        { keys: modShortcut('K'), label: 'Command palette', icon: SparklesIcon },
        { keys: modShortcut('/'), label: 'Search', icon: SearchIcon },
    ],
    timeline: [
        { keys: modShortcut('N'), label: 'New note', icon: PlusCircleIcon },
        { keys: modShortcut('K'), label: 'Command palette', icon: SparklesIcon },
        { keys: modShortcut('/'), label: 'Search', icon: SearchIcon },
    ],
    board: [
        { keys: modShortcut('N'), label: 'New note', icon: PlusCircleIcon },
        { keys: modShortcut('K'), label: 'Command palette', icon: SparklesIcon },
        { keys: modShortcut('/'), label: 'Search', icon: SearchIcon },
    ],
    canvas: [
        { keys: modShortcut('N'), label: 'New note', icon: PlusCircleIcon },
        { keys: modShortcut('K'), label: 'Command palette', icon: SparklesIcon },
        { keys: modShortcut('/'), label: 'Search', icon: SearchIcon },
    ],
    settings: [
        { keys: modShortcut('K'), label: 'Command palette', icon: SparklesIcon },
        { keys: modShortcut('/'), label: 'Search settings', icon: SearchIcon },
        { keys: modShortcut(','), label: 'Open settings', icon: KeyIcon },
    ],
};

export function HelpShortcutCard({ view, className }: HelpShortcutCardProps) {
    const shortcuts = VIEW_SHORTCUTS[view] || VIEW_SHORTCUTS.notes;

    return (
        <div className={cn('help-shortcut-card rounded-xl border border-[var(--app-line)] bg-[var(--app-surface)] p-4', className)} data-testid={`help-shortcut-card-${view}`}>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--app-muted)]">
                <KeyIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Shortcuts for {view}</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {shortcuts.map(({ keys, label, icon: Icon }, index) => (
                    <button
                        key={index}
                        type="button"
                        className={cn(
                            'flex items-center gap-2 rounded-lg px-3 py-2 text-left transition-colors',
                            'hover:bg-[var(--app-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--app-accent)]'
                        )}
                        data-testid={`shortcut-${view}-${index}`}
                    >
                        <Icon className="h-4 w-4 shrink-0 text-[var(--app-accent-text)]" aria-hidden="true" />
                        <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-[var(--app-text)] truncate">{label}</div>
                            <kbd className="mt-0.5 shrink-0 rounded border border-[var(--app-line)] bg-[var(--app-raised)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--app-text-secondary)]">
                                {keys}
                            </kbd>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
}