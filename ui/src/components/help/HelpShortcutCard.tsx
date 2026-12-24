import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../utils/ui';
import { KeyIcon, SearchIcon, SparklesIcon, PlusCircleIcon, MapPinIcon, TagIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon } from '../ui/icons';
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

function getGridColumns(count: number): number {
    if (count <= 2) return count;
    if (count <= 4) return 2;
    return 3;
}

export function HelpShortcutCard({ view, className }: HelpShortcutCardProps) {
    const shortcuts = VIEW_SHORTCUTS[view] ?? VIEW_SHORTCUTS.notes ?? [];
    const [focusedIndex, setFocusedIndex] = useState(0);
    const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const cols = getGridColumns(shortcuts.length);

    useEffect(() => {
        buttonRefs.current[focusedIndex]?.focus();
    }, [focusedIndex]);

    const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
        let newIndex = focusedIndex;
        switch (e.key) {
            case 'ArrowRight':
                e.preventDefault();
                newIndex = Math.min(index + 1, shortcuts.length - 1);
                break;
            case 'ArrowLeft':
                e.preventDefault();
                newIndex = Math.max(index - 1, 0);
                break;
            case 'ArrowDown':
                e.preventDefault();
                newIndex = Math.min(index + cols, shortcuts.length - 1);
                break;
            case 'ArrowUp':
                e.preventDefault();
                newIndex = Math.max(index - cols, 0);
                break;
            case 'Home':
                e.preventDefault();
                newIndex = 0;
                break;
            case 'End':
                e.preventDefault();
                newIndex = shortcuts.length - 1;
                break;
            default:
                return;
        }
        setFocusedIndex(newIndex);
    };

    return (
        <div className={cn('help-shortcut-card rounded-xl border border-[var(--app-line)] bg-[var(--app-surface)] p-4', className)} data-testid={`help-shortcut-card-${view}`}>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--app-muted)]">
                <KeyIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Shortcuts for {view}</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" role="list" aria-label={`Shortcuts for ${view}`}>
                {shortcuts.map(({ keys, label, icon: Icon }, index) => (
                    <div key={index} role="listitem">
                        <button
                            ref={(el) => { buttonRefs.current[index] = el; }}
                            type="button"
                            tabIndex={index === focusedIndex ? 0 : -1}
                            onKeyDown={(e) => handleKeyDown(e, index)}
                            onFocus={() => setFocusedIndex(index)}
                            className={cn(
                                'flex items-center gap-2 rounded-lg px-3 py-2 text-left transition-colors',
                                'hover:bg-[var(--app-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--app-accent)]',
                                index === focusedIndex && 'ring-2 ring-[var(--app-accent)]'
                            )}
                            data-testid={`shortcut-${view}-${index}`}
                        >
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--app-line)] bg-[var(--app-raised)]">
                                <Icon className="h-4 w-4 text-[var(--app-accent-text)]" aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <div className="text-sm font-medium leading-4 text-[var(--app-text)]">{label}</div>
                                <kbd className="mt-0.5 shrink-0 rounded border border-[var(--app-line)] bg-[var(--app-raised)] px-1.5 py-0.5 font-mono text-ui-xs text-[var(--app-text-secondary)]">
                                    {keys}
                                </kbd>
                            </div>
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}