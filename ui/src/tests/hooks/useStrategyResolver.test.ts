import {afterEach, describe, expect, it} from 'vitest';
import type {Strategy} from '@notention/core/ui/strategy';
import {
    RESOLUTION_ORDER,
    resolveGeneratedSurface,
    strategyResolutionTrace,
} from '../../hooks/useStrategyResolver';

const strategy = {
    id: 'strategy.match.hand-built',
} as unknown as Strategy;

const paths = (trace: ReturnType<typeof strategyResolutionTrace>) =>
    Object.fromEntries(trace.stateChanges?.map(({path, to}) => [path, to]) ?? []);

describe('strategyResolutionTrace', () => {
    it('records the resolution order and the resolved strategy', () => {
        const trace = strategyResolutionTrace('match', strategy);
        expect(trace.outcome).toBe('ok');
        expect(paths(trace)['uisg.order']).toBe(RESOLUTION_ORDER.join(' -> '));
        expect(paths(trace)['uisg.surface']).toBe('match');
        expect(paths(trace)['uisg.strategy']).toBe('strategy.match.hand-built');
        expect(paths(trace)['uisg.fallback']).toBeUndefined();
    });

    it('records an immediate fallback when no strategy resolves', () => {
        const trace = strategyResolutionTrace('match', undefined);
        expect(trace.outcome).toBe('failed');
        expect(paths(trace)['uisg.strategy']).toBe('none');
        expect(paths(trace)['uisg.fallback']).toBe('no strategy for seam role');
    });
});

describe('resolveGeneratedSurface', () => {
    const selectCandidate = (search: string) => window.history.replaceState({}, '', `/${search}`);

    afterEach(() => selectCandidate(''));

    it('selects the generated component through the resolver order', () => {
        selectCandidate('?generated=match-card');
        const resolution = resolveGeneratedSurface('surface.match-card', false);
        expect(resolution.component).toBe('MatchCard');
        expect(resolution.fallback).toBeUndefined();
        expect(paths(resolution.trace)['uisg.order']).toBe(RESOLUTION_ORDER.join(' -> '));
        expect(paths(resolution.trace)['uisg.component']).toBe('MatchCard');
    });

    it('falls back to the hand-built card when callbacks are hand-built only', () => {
        selectCandidate('?generated=match-card');
        const resolution = resolveGeneratedSurface('surface.match-card', true);
        expect(resolution.component).toBeNull();
        expect(resolution.fallback).toBe('hand-built-only-callbacks');
        expect(resolution.trace.outcome).toBe('blocked');
        expect(paths(resolution.trace)['uisg.component']).toBe('hand-built');
    });

    it('keeps the hand-built card when no candidate is requested', () => {
        const resolution = resolveGeneratedSurface('surface.match-card', false);
        expect(resolution.component).toBeNull();
        expect(resolution.fallback).toBe('not-requested');
    });

    it('rejects an unknown surface', () => {
        selectCandidate('?generated=match-card');
        expect(resolveGeneratedSurface('surface.unknown', false).component).toBeNull();
    });
});
