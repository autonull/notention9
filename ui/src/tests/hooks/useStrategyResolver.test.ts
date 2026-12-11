import {afterEach, describe, expect, it} from 'vitest';
import {
    RESOLUTION_ORDER,
    resolveGeneratedSurface,
} from '../../hooks/useStrategyResolver';

const paths = (trace: {stateChanges?: Array<{path: string; to?: unknown}>}) =>
    Object.fromEntries(trace.stateChanges?.map(({path, to}) => [path, to]) ?? []);

describe('resolveGeneratedSurface', () => {
    const selectCandidate = (search: string) => window.history.replaceState({}, '', `/${search}`);

    afterEach(() => selectCandidate(''));

    it('selects the generated component via variant param', () => {
        selectCandidate('?variant=compact');
        const resolution = resolveGeneratedSurface('surface.match-card', false);
        expect(resolution.component).toBe('MatchCard');
        expect(resolution.fallback).toBeUndefined();
        expect(paths(resolution.trace)['uisg.order']).toBe(RESOLUTION_ORDER.join(' -> '));
        expect(paths(resolution.trace)['uisg.component']).toBe('MatchCard');
    });

    it('falls back to the hand-built card when callbacks are hand-built only', () => {
        selectCandidate('?variant=compact');
        const resolution = resolveGeneratedSurface('surface.match-card', true);
        expect(resolution.component).toBeNull();
        expect(resolution.fallback).toBe('hand-built-only-callbacks');
        expect(resolution.trace.outcome).toBe('blocked');
        expect(paths(resolution.trace)['uisg.component']).toBe('hand-built');
    });

    it('selects default variant from graph when no URL params', () => {
        const resolution = resolveGeneratedSurface('surface.match-card', false);
        expect(resolution.component).toBe('MatchCard');
        expect(resolution.fallback).toBeUndefined();
    });

    it('rejects an unknown surface', () => {
        selectCandidate('?variant=compact');
        expect(resolveGeneratedSurface('surface.unknown', false).component).toBeNull();
    });
});
