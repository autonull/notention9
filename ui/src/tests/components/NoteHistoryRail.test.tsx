import {describe, expect, it, vi} from 'vitest';
import {render, screen, fireEvent} from '@testing-library/react';
import type {NotesSection} from '@notention/core';
import {NoteHistoryRail} from '../../components/sidebar/NoteHistoryRail';

const renderRail = (section: NotesSection = 'all', searchTerm = '', onSearchChange = vi.fn()) => render(
    <NoteHistoryRail
        notes={[]}
        counts={{all: 0, tasks: 0, tags: 0, trash: 0}}
        section={section}
        onSectionChange={vi.fn()}
        mode="list"
        onModeChange={vi.fn()}
        sortOrder="updatedAt_desc"
        onSortOrderChange={vi.fn()}
        group="none"
        onGroupChange={vi.fn()}
        selectedNoteId={null}
        onSelect={vi.fn()}
        searchTerm={searchTerm}
        onSearchChange={onSearchChange}
        share={22}
        onShareChange={vi.fn()}
    />,
);

describe('NoteHistoryRail View disclosure (TODO50 #3)', () => {
    it('shows search only by default; View reveals arrange and section tabs', () => {
        renderRail();
        expect(screen.getByLabelText('Search notes')).toBeTruthy();
        // The screen-reader status line stays mounted while collapsed.
        expect(screen.getByRole('status').textContent).toContain('0 notes in all');
        const toggle = screen.getByTestId('sidebar-view-toggle');
        expect(toggle.getAttribute('aria-expanded')).toBe('false');
        expect(screen.queryByTestId('arrange-trigger')).toBeNull();
        expect(screen.queryByRole('tablist', {name: 'Note filters'})).toBeNull();

        fireEvent.click(toggle);
        expect(toggle.getAttribute('aria-expanded')).toBe('true');
        expect(screen.getByTestId('arrange-trigger')).toBeTruthy();
        expect(screen.getByRole('tab', {name: /All/}).getAttribute('aria-selected')).toBe('true');
        expect(screen.getByRole('tab', {name: /Trash/})).toBeTruthy();

        fireEvent.click(toggle);
        expect(toggle.getAttribute('aria-expanded')).toBe('false');
        expect(screen.queryByTestId('arrange-trigger')).toBeNull();
    });

    it('clear-search × appears only with a term, clears it, and refocuses the field', () => {
        const onSearchChange = vi.fn();
        renderRail('all', 'winter', onSearchChange);
        expect(screen.queryByTestId('sidebar-search-clear')).toBeTruthy();

        fireEvent.click(screen.getByTestId('sidebar-search-clear'));
        expect(onSearchChange).toHaveBeenCalledWith('');
        expect(document.activeElement).toBe(screen.getByLabelText('Search notes'));
    });

    it('no clear-search × on an empty term', () => {
        renderRail();
        expect(screen.queryByTestId('sidebar-search-clear')).toBeNull();
    });

    it('starts expanded in a non-All section so the active filter is visible', () => {
        renderRail('trash');
        const toggle = screen.getByTestId('sidebar-view-toggle');
        expect(toggle.getAttribute('aria-expanded')).toBe('true');
        expect(toggle.textContent).toContain('View · Trash');
        expect(screen.getByTestId('arrange-trigger')).toBeTruthy();
        expect(screen.getByRole('tab', {name: /Trash/}).getAttribute('aria-selected')).toBe('true');
    });
});
