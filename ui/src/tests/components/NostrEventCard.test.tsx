import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {fireEvent, render, screen} from '@testing-library/react';
import {NostrEventCard, type ScoredNostrEvent} from '../../components/network/NostrEventCard';

const view = vi.hoisted(() => ({
    setActiveView: vi.fn(),
    setSelectedChatPubkey: vi.fn(),
}));

vi.mock('../../hooks/useViewContext', () => ({
    useView: () => view,
}));

const pubkey = 'aa'.repeat(32);
const event = {
    id: 'test-event',
    pubkey,
    created_at: 1765776000,
    kind: 1,
    tags: [['property', 'intent', 'is', 'offer']],
    content: 'Garden help on Saturdays',
    sig: 'test-sig',
} as unknown as ScoredNostrEvent;

describe('NostrEventCard actions (§2.15, chips §2.27)', () => {
    it('shows icon-only Apply/Save/Chat chips with accessible names', () => {
        const onApplyMatch = vi.fn();
        const onFork = vi.fn();
        render(<NostrEventCard event={event} profile={undefined} onApplyMatch={onApplyMatch} onFork={onFork}/>);

        for (const name of ['Apply match', 'Save', 'Chat']) {
            const button = screen.getByRole('button', {name});
            expect(button).toHaveAttribute('data-variant', 'secondary');
            expect(button.textContent).toBe('');
        }
    });

    it('wires Save, Chat, and Apply match to their handlers', () => {
        const onApplyMatch = vi.fn();
        const onFork = vi.fn();
        render(<NostrEventCard event={event} profile={undefined} onApplyMatch={onApplyMatch} onFork={onFork}/>);

        fireEvent.click(screen.getByRole('button', {name: 'Save'}));
        expect(onFork).toHaveBeenCalledTimes(1);

        fireEvent.click(screen.getByRole('button', {name: 'Chat'}));
        expect(view.setSelectedChatPubkey).toHaveBeenCalledWith(pubkey);
        expect(view.setActiveView).toHaveBeenCalledWith('notes');

        fireEvent.click(screen.getByRole('button', {name: 'Apply match'}));
        expect(onApplyMatch).toHaveBeenCalledWith(event);
    });

    it('hides Apply match when the event carries no properties', () => {
        const bare = {...event, tags: []} as unknown as ScoredNostrEvent;
        render(<NostrEventCard event={bare} profile={undefined} onApplyMatch={vi.fn()} onFork={vi.fn()}/>);
        expect(screen.queryByRole('button', {name: 'Apply match'})).not.toBeInTheDocument();
        expect(screen.getByRole('button', {name: 'Save'})).toBeInTheDocument();
    });
});
