import {describe, expect, it, vi} from 'vitest';
import {render, fireEvent} from '@testing-library/react';
import {Tabs} from '../../components/ui/kit';

const options = [
    {id: 'next' as const, label: 'Next'},
    {id: 'matches' as const, label: 'Matches'},
    {id: 'replies' as const, label: 'Replies'},
];

const renderTabs = (value: 'next' | 'matches' | 'replies' = 'next', disabled?: (id: string) => boolean) => {
    const onChange = vi.fn();
    const {getAllByRole} = render(
        <Tabs options={options} value={value} onChange={onChange} label="Note context" disabled={disabled}/>,
    );
    return {tabs: getAllByRole('tab') as HTMLButtonElement[], onChange};
};

describe('Tabs keyboard', () => {
    it('keeps one tab stop on the selected tab', () => {
        const {tabs} = renderTabs('matches');
        expect(tabs.map(tab => tab.tabIndex)).toEqual([-1, 0, -1]);
    });

    it('falls back to the first enabled tab when the selection is disabled', () => {
        const {tabs} = renderTabs('matches', id => id === 'matches');
        expect(tabs.map(tab => tab.tabIndex)).toEqual([0, -1, -1]);
    });

    it('moves with arrows and wraps', () => {
        const {tabs, onChange} = renderTabs('next');
        tabs[0].focus();
        fireEvent.keyDown(tabs[0], {key: 'ArrowRight'});
        expect(document.activeElement).toBe(tabs[1]);
        expect(onChange).toHaveBeenCalledWith('matches');

        fireEvent.keyDown(tabs[1], {key: 'ArrowLeft'});
        expect(document.activeElement).toBe(tabs[0]);

        fireEvent.keyDown(tabs[0], {key: 'ArrowLeft'});
        expect(document.activeElement).toBe(tabs[2]);
    });

    it('jumps to the ends with Home and End', () => {
        const {tabs} = renderTabs('matches');
        fireEvent.keyDown(tabs[1], {key: 'End'});
        expect(document.activeElement).toBe(tabs[2]);

        fireEvent.keyDown(tabs[2], {key: 'Home'});
        expect(document.activeElement).toBe(tabs[0]);
    });

    it('skips disabled tabs', () => {
        const {tabs} = renderTabs('next', id => id === 'matches');
        fireEvent.keyDown(tabs[0], {key: 'ArrowRight'});
        expect(document.activeElement).toBe(tabs[2]);
    });
});
