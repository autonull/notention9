import {describe, expect, it} from 'vitest';
import type {Strategy} from '@notention/core/ui/strategy';
import {RESOLUTION_ORDER, strategyResolutionTrace} from '../../hooks/useStrategyResolver';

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
