import {afterEach, describe, expect, it, vi} from 'vitest';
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

    describe('value-humanized variant (§3.2)', () => {
        afterEach(() => window.history.replaceState({}, '', '/'));

        const datedMatch = {
            note: {id: 'offer-1', title: 'React developer available', content: '<p>Frontend in Berlin</p>', tags: [], properties: []},
            result: {
                score: 0.93,
                matches: [{
                    requestProp: {key: 'deadline', operator: 'is', values: ['2026-10-24']},
                    offerProp: {key: 'deadline', operator: 'is', values: ['2026-10-24']},
                    reason: 'deadline matches',
                    details: {type: 'exact'},
                }],
                conflicts: [], missing: [], summary: 'Matched 1 of 1 requirements',
            },
            direction: 'outgoing',
        } as unknown as ScoredMatch;

        const openDetails = () => {
            const utils = render(<MatchItem match={datedMatch} isLocal/>);
            fireEvent.click(utils.getByTestId('match-explanation-toggle'));
            return utils.getByTestId('match-explanation-details');
        };

        // The badge line is always formatted; only the Request/Offer footer
        // dump is variant-gated, so assertions target its exact phrasing.
        it('renders raw storage values under value-raw', () => {
            window.history.replaceState({}, '', '/?variant.surface.propertyeditor=value-raw');
            const details = openDetails();
            expect(details).toHaveTextContent('Offer: deadline is 2026-10-24');
            expect(details).not.toHaveTextContent('Offer: deadline is 24 Oct 2026');
        });

        it('formats dates by default (value-humanized promoted, TODO46 #24)', () => {
            const details = openDetails();
            expect(details).toHaveTextContent('Offer: deadline is 24 Oct 2026');
            expect(details).not.toHaveTextContent('Offer: deadline is 2026-10-24');
        });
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
