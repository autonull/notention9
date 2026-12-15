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

    it('collapses to title + one-line why until details open (TODO50 §2.3 slice 2)', () => {
        const rich = {
            note: {id: 'offer-2', title: 'Quiet row note', content: '', tags: [], properties: []},
            result: {
                score: 0.93,
                matches: [{
                    requestProp: {key: 'skill', operator: 'contains', values: ['react']},
                    offerProp: {key: 'skill', operator: 'contains', values: ['react']},
                    reason: 'skill matches',
                    details: {type: 'exact'},
                }],
                conflicts: [{
                    requestProp: {key: 'rate', operator: 'lte', values: ['50']},
                    offerProp: {key: 'rate', operator: 'eq', values: ['75']},
                    reason: 'value mismatch',
                    details: {type: 'exact'},
                }],
                missing: [{key: 'availability', operator: 'is', values: ['weekends']}],
                assumptions: [{key: 'location', value: 'Berlin', confidence: 0.7, source: 'inferred'}],
                summary: 'Matched 1 of 2 requirements',
            },
            direction: 'outgoing',
        } as unknown as ScoredMatch;
        const onCorrect = vi.fn();
        const {getByTestId, queryByTestId} = render(<MatchItem match={rich} isLocal onClick={vi.fn()} onCorrect={onCorrect}/>);

        expect(getByTestId('match-open')).toHaveTextContent('Quiet row note');
        // Icon-only disclosure (TODO50 §2.4): Explain icon, no text label.
        expect(getByTestId('match-explanation-toggle')).toHaveAttribute('aria-label', 'Explain');
        expect(getByTestId('match-explanation-toggle')).toHaveTextContent('');
        expect(getByTestId('match-summary')).toHaveTextContent('Matched 1 of 2 requirements');
        // Strength bar (TODO50 #23): ticks + fraction visible, sentence sr-only.
        expect(getByTestId('match-strength')).toHaveTextContent('1/2');
        expect(getByTestId('match-strength')).toHaveTextContent('missing availability');
        expect(getByTestId('match-strength').querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('Matched 1 of 2 requirements');
        expect(queryByTestId('match-explanations')).not.toBeInTheDocument();
        expect(queryByTestId('match-correct-availability')).not.toBeInTheDocument();
        expect(document.body).not.toHaveTextContent('93% match');
        expect(document.body).not.toHaveTextContent('value mismatch');

        fireEvent.click(getByTestId('match-explanation-toggle'));
        expect(getByTestId('match-explanations')).toBeInTheDocument();
        expect(getByTestId('match-explanation-details')).toHaveTextContent('93% match');
        expect(getByTestId('match-explanation-details')).toHaveTextContent('value mismatch');
        expect(getByTestId('match-explanation-details')).toHaveTextContent('Assumed: location');
        fireEvent.click(getByTestId('match-correct-availability'));
        expect(onCorrect).toHaveBeenCalledWith('availability');
    });

    it('shows a uniform icon-only Respond arrow (§2.14)', () => {
        const incomplete = {...match, result: {...match.result, scoreBreakdown: {matched: 1, required: 3}}} as unknown as ScoredMatch;
        const complete = {...match, result: {...match.result, scoreBreakdown: {matched: 3, required: 3}}} as unknown as ScoredMatch;
        const a = render(<MatchItem match={incomplete} isLocal onRespond={vi.fn()}/>);
        const aRespond = a.getByTestId('match-respond-button');
        expect(aRespond).toHaveAttribute('aria-label', 'Respond');
        expect(aRespond).toHaveAttribute('data-variant', 'secondary');
        expect(aRespond.textContent).toBe('');
        a.unmount();
        const b = render(<MatchItem match={complete} isLocal onRespond={vi.fn()}/>);
        expect(b.getByTestId('match-respond-button')).toHaveAttribute('aria-label', 'Respond');
        expect(b.getByTestId('match-respond-button')).toHaveAttribute('data-variant', 'secondary');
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
