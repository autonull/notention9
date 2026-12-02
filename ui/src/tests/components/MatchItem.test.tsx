import {describe, expect, it, vi} from 'vitest';
import {render, fireEvent} from '@testing-library/react';
import type {ScoredMatch} from '@notention/core';
import {MatchItem} from '../../components/match/MatchItem';

const match = {
    note: {id: 'offer-1', title: 'React developer available', content: '<p>Frontend in Berlin</p>', tags: [], properties: []},
    result: {score: 0.93, matches: [], conflicts: [], missing: [], summary: 'Matched 3 of 3 requirements'},
    direction: 'outgoing',
} as unknown as ScoredMatch;

describe('MatchItem ergonomics', () => {
    it('opens the matched note from a keyboard focusable control', () => {
        const onClick = vi.fn();
        const {getByTestId} = render(<MatchItem match={match} isLocal onClick={onClick}/>);
        const open = getByTestId('match-open');

        expect(open.tagName).toBe('BUTTON');
        open.focus();
        fireEvent.keyDown(open, {key: 'Enter'});
        fireEvent.click(open);

        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('names the explanation panel it expands', () => {
        const {getByTestId} = render(<MatchItem match={match} isLocal/>);
        const toggle = getByTestId('match-explanation-toggle');
        const panelId = toggle.getAttribute('aria-controls');

        expect(toggle).toHaveAttribute('aria-expanded', 'false');
        fireEvent.click(toggle);
        expect(toggle).toHaveAttribute('aria-expanded', 'true');
        expect(document.getElementById(panelId!)).toBe(getByTestId('match-explanation-details'));
    });

    it('keeps Respond from opening the note', () => {
        const onClick = vi.fn();
        const onRespond = vi.fn();
        const {getByTestId} = render(
            <MatchItem match={match} isLocal onClick={onClick} onRespond={onRespond}/>,
        );

        fireEvent.click(getByTestId('match-respond-button'));

        expect(onRespond).toHaveBeenCalledTimes(1);
        expect(onClick).not.toHaveBeenCalled();
    });
});
