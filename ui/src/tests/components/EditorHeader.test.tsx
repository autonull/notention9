import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {fireEvent, render, screen} from '@testing-library/react';
import {EditorHeader} from '../../components/editor/EditorHeader';

const renderHeader = (props: {isContextOpen?: boolean; waitingCount?: number} = {}) => {
    const onToggleContext = vi.fn();
    render(
        <EditorHeader
            onPublish={vi.fn()}
            isPublishing={false}
            isPublished={false}
            onToggleContext={onToggleContext}
            {...props}
        />,
    );
    return {onToggleContext, toggle: screen.getByTestId('context-toggle')};
};

describe('EditorHeader context toggle (TODO50 #4)', () => {
    it('shows no badge when nothing is waiting', () => {
        const {toggle} = renderHeader({waitingCount: 0});
        expect(toggle.getAttribute('aria-label')).toBe('Context');
        expect(toggle.getAttribute('aria-pressed')).toBe('false');
        expect(toggle.textContent).toBe('');
        expect(toggle.getAttribute('title')).toBeNull();
        expect(toggle.querySelector('[aria-hidden="true"]')).toBeNull();
    });

    it('badges the waiting count on the icon while closed', () => {
        const closed = renderHeader({waitingCount: 3});
        expect(closed.toggle.getAttribute('aria-label')).toBe('Context (3)');
        expect(closed.toggle.textContent).toContain('3');
        expect(closed.toggle.querySelector('[aria-hidden="true"]')).not.toBeNull();
        fireEvent.click(closed.toggle);
        expect(closed.onToggleContext).toHaveBeenCalledTimes(1);
    });

    it('shows the Context tooltip on focus (TODO50 #19)', async () => {
        const {toggle} = renderHeader();
        fireEvent.focus(toggle);
        expect(await screen.findByRole('tooltip')).toHaveTextContent('Context');
    });

    it('keeps the count badge while open', () => {
        const {toggle} = renderHeader({isContextOpen: true, waitingCount: 2});
        expect(toggle.getAttribute('aria-label')).toBe('Context (2)');
        expect(toggle.getAttribute('aria-pressed')).toBe('true');
        expect(toggle.textContent).toContain('2');
        expect(toggle.querySelector('[aria-hidden="true"]')).not.toBeNull();
    });
});
