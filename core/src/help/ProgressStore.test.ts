import {describe, it, expect} from 'vitest';
import {ProgressStore} from './ProgressStore.js';

describe('ProgressStore step advancement', () => {
    it('advanceStep moves the index without marking the step completed (skip path)', () => {
        const store = new ProgressStore();
        store.startTopic('topic-a');

        const advanced = store.advanceStep('topic-a', 2);

        expect(advanced?.currentStepIndex).toBe(2);
        expect(advanced?.completedSteps).toEqual([]);
    });

    it('updateStep marks the step completed', () => {
        const store = new ProgressStore();
        store.startTopic('topic-a');

        const updated = store.updateStep('topic-a', 1, 'step-1');

        expect(updated?.currentStepIndex).toBe(1);
        expect(updated?.completedSteps).toEqual(['step-1']);
    });

    it('advanceStep is a no-op for an unknown topic', () => {
        const store = new ProgressStore();

        expect(store.advanceStep('missing', 1)).toBeUndefined();
    });
});
