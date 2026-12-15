import React, {useState, useEffect} from 'react';
import type {Note} from '@notention/core';
import {ArrowUturnLeftIcon, PinIcon, TrashIcon} from '../ui/icons';
import {IconButton} from '../ui/Button';
import {cn} from '../../utils/ui';
import {useSwipeActions, type SwipeActionItem} from '../../hooks/useTouchGestures';
import {useNoteDisplay, useHighlightedText, useHighlightedPreview, getNoteItemClasses, getPropertyBadgeClasses, getRelativeTimeClasses, formatPropertyChip} from './useNoteDisplay';
import {noteAccentClass} from '../../utils/noteAccent';

interface NoteListItemProps {
    note: Note;
    isSelected: boolean;
    onSelect: () => void;
    onDelete?: (() => void) | undefined;
    onPin?: (() => void) | undefined;
    isTrash?: boolean | undefined;
    onRestore?: (() => void) | undefined;
    searchTerm?: string | undefined;
    tabIndex?: 0 | -1 | undefined;
}

export const NoteListItem = React.memo(({
    note,
    isSelected,
    onSelect,
    onDelete,
    onPin,
    isTrash = false,
    onRestore,
    searchTerm = '',
    tabIndex = 0,
}: NoteListItemProps) => {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const {
        contentPreview,
        relativeTime,
        displayProperties,
        isPinned,
        isLowPriority,
        isVeryLowPriority
    } = useNoteDisplay(note);

    const highlightedTitle = useHighlightedText(note.title || 'Untitled note', searchTerm);
    const highlightedPreview = useHighlightedPreview(contentPreview, searchTerm);

    const metaChips = displayProperties.length > 0
        ? displayProperties.map(formatPropertyChip)
        : note.tags.slice(0, 1).map(tag => `#${tag}`);

    const swipeActions: SwipeActionItem[] = isMobile ? [
        ...(!isTrash && onPin ? [{
            id: 'pin',
            label: isPinned ? 'Unpin' : 'Pin',
            icon: <PinIcon className="w-5 h-5"/>,
            onClick: () => onPin!(),
            variant: isPinned ? 'default' : 'primary',
            backgroundColor: isPinned ? 'var(--color-info)' : 'var(--color-success)',
        } as const] : []),
        ...(isTrash && onRestore ? [{
            id: 'restore',
            label: 'Restore',
            icon: <ArrowUturnLeftIcon className="w-5 h-5"/>,
            onClick: () => onRestore!(),
            variant: 'primary',
            backgroundColor: 'var(--color-success)',
        } as const] : []),
        {
            id: 'delete',
            label: isTrash ? 'Delete' : 'Trash',
            icon: <TrashIcon className="w-5 h-5"/>,
            onClick: () => onDelete?.(),
            variant: 'destructive',
            backgroundColor: 'var(--color-error)',
        } as const,
    ] : [];

    const {
        ref: swipeRef,
        style: swipeStyle,
        offset,
        activeSide,
        handleTouchStart,
        handleTouchMove,
        handleTouchEnd
    } = useSwipeActions({
        leftActions: [],
        rightActions: swipeActions,
        threshold: 80,
    });

    const divRef = swipeRef as React.LegacyRef<HTMLDivElement>;
    const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => handleTouchStart(e as unknown as TouchEvent);
    const onTouchMove = (e: React.TouchEvent<HTMLDivElement>) => handleTouchMove(e as unknown as TouchEvent);
    const onTouchEnd = () => handleTouchEnd();

    const moveRowFocus = (e: React.KeyboardEvent<HTMLDivElement>, target: number | 'first' | 'last') => {
        const rows = Array.from(
            e.currentTarget.closest('[role="list"]')?.querySelectorAll<HTMLElement>('[data-row]') ?? [],
        );
        const index = rows.indexOf(e.currentTarget);
        const next = target === 'first' ? rows[0] : target === 'last' ? rows.at(-1) : rows[index + target];
        if (!next) return;
        e.preventDefault();
        next.focus();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect();
        } else if (e.key === 'Delete' || e.key === 'Backspace') {
            e.preventDefault();
            e.stopPropagation();
            onDelete?.();
        } else if (e.key.toLowerCase() === 'p' && onPin) {
            e.preventDefault();
            e.stopPropagation();
            onPin();
        } else if (e.key === 'ArrowDown') {
            moveRowFocus(e, 1);
        } else if (e.key === 'ArrowUp') {
            moveRowFocus(e, -1);
        } else if (e.key === 'Home') {
            moveRowFocus(e, 'first');
        } else if (e.key === 'End') {
            moveRowFocus(e, 'last');
        }
    };

    const itemClasses = getNoteItemClasses(isSelected, {
        contentPreview: '',
        relativeTime: '',
        displayProperties: [],
        isPublic: false,
        isImported: false,
        isPinned,
        isTrash,
        priority: 1,
        isLowPriority,
        isVeryLowPriority
    }, isMobile, 'list');

    return (
        <div
            ref={divRef}
            data-row="true"
            data-testid={isSelected ? 'note-item-selected' : undefined}
            style={swipeStyle as React.CSSProperties}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            role={isTrash ? undefined : 'button'}
            tabIndex={isTrash ? undefined : tabIndex}
            aria-current={!isTrash && isSelected ? 'true' : undefined}
            onClick={isTrash ? undefined : onSelect}
            onKeyDown={isTrash ? undefined : handleKeyDown}
            className={cn(itemClasses, noteAccentClass(note))}
        >
            <span
                aria-hidden="true"
                className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--note-accent)]"
            />

            <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-1.5">
                    <h3 className={cn(
                        'truncate text-ui-lg font-medium leading-5 transition-colors',
                        isSelected ? 'text-[var(--app-text)]' : 'text-[var(--app-text-secondary)]'
                    )}>
                        {highlightedTitle}
                    </h3>
                    {isPinned && <PinIcon className="h-3 w-3 shrink-0 text-[var(--app-accent-text)]"/>}
                </div>
                <p className="truncate text-ui-sm leading-5 text-[var(--app-muted)]">
                    {highlightedPreview}
                </p>
                <div className={cn(
                    'mt-0.5 flex min-w-0 items-center gap-1.5 transition-opacity',
                    // Row metadata is hover/focus-revealed on desktop (TODO50 #3);
                    // touch rows and Trash rows keep it visible but quiet.
                    !isMobile && !isTrash && 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100',
                )}>
                    {metaChips.slice(0, 1).map((label, i) => (
                        <span key={`${label}-${i}`} className={getPropertyBadgeClasses(isSelected)}>
                            {label}
                        </span>
                    ))}
                    <span className={cn('ml-auto shrink-0', getRelativeTimeClasses(isSelected))}>
                        {relativeTime}
                    </span>
                </div>
            </div>

            {!isMobile && (
                <div className={cn(
                    'flex shrink-0 items-center gap-0.5 transition-opacity',
                    isTrash ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                )}>
                    {isTrash && onRestore && (
                        <IconButton
                            onClick={(e) => { e.stopPropagation(); onRestore(); }}
                            tabIndex={-1}
                            className="p-1"
                            icon={() => <ArrowUturnLeftIcon className="h-3.5 w-3.5"/>}
                            size="xs"
                            variant="ghost"
                            aria-label="Restore note"
                            title="Restore note"
                        />
                    )}
                    {onPin && !isTrash && (
                        <IconButton
                            onClick={(e) => { e.stopPropagation(); onPin(); }}
                            tabIndex={-1}
                            className={cn('p-1', isPinned ? 'text-[var(--app-accent-text)]' : undefined)}
                            icon={PinIcon}
                            size="xs"
                            variant="ghost"
                            aria-label={isPinned ? 'Unpin note' : 'Pin note'}
                            title={isPinned ? 'Unpin note' : 'Pin note'}
                        />
                    )}
                    <IconButton
                        onClick={(e) => { e.stopPropagation(); onDelete?.(); }}
                        tabIndex={-1}
                        className={cn(
                            'p-1',
                            // Permanent delete (already trashed) carries the error
                            // tint at rest (TODO50 §2.28); move-to-trash is recoverable.
                            isTrash ? 'text-[var(--color-error-text)]' : 'hover:text-[var(--color-error-text)]'
                        )}
                        icon={TrashIcon}
                        size="xs"
                        variant="ghost"
                        aria-label={isTrash ? 'Delete permanently' : 'Move to trash'}
                        title={isTrash ? 'Delete permanently' : 'Move to trash'}
                    />
                </div>
            )}

            {isMobile && activeSide && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-end pr-4" aria-hidden="true">
                    {swipeActions.slice(-3).map((action, idx) => (
                        <div
                            key={action.id}
                            className="mr-1 flex h-10 w-10 items-center justify-center rounded-lg text-xs font-medium text-white transition-opacity"
                            style={{
                                backgroundColor: action.backgroundColor,
                                opacity: Math.min(Math.abs(offset) / 180, 1),
                                transform: `translateX(${offset > 0 ? 0 : Math.min(Math.abs(offset) - idx * 60, 60)}px)`
                            }}
                        >
                            {action.icon}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
});

NoteListItem.displayName = 'NoteListItem';
