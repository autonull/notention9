import {describe, expect, it, vi} from 'vitest';
import {StepExecutor} from './StepExecutor.js';
import type {HelpTopic} from '../types/help.js';

const topic: HelpTopic = {
    id: 'test-topic',
    title: 'Test',
    category: 'test',
    description: 'Test topic',
    difficulty: 'beginner',
    estimatedTimeMinutes: 1,
    tags: [],
    version: 1,
    steps: [{
        id: 'step-1',
        type: 'action',
        title: 'Fill the title',
        description: 'Fill',
        target: {testId: 'note-title-input'},
        action: {type: 'fill', value: 'My first note'},
    }],
} as unknown as HelpTopic;

describe('StepExecutor fill', () => {
    it('fills through the prototype setter and dispatches input events', async () => {
        const setter = vi.fn();
        const element = Object.create({set value(v: string) { setter(v); }});
        element.value = '';
        element.dispatchEvent = vi.fn(() => true);
        const executor = new StepExecutor(
            {getTopic: () => topic} as never,
            {findElement: () => element as never},
        );
        await executor.startTopic('test-topic');
        const result = await executor.executeCurrentStep();
        expect(result.success).toBe(true);
        expect(setter).toHaveBeenCalledWith('My first note');
        expect(element.dispatchEvent).toHaveBeenCalledTimes(2);
    });

    it('dispatches keydown/keyup for a key action', async () => {
        const keyTopic = {
            ...topic,
            steps: [{
                id: 'step-1',
                type: 'action',
                title: 'Press Enter',
                description: 'Press Enter',
                target: {testId: 'tag-input'},
                action: {type: 'key', value: 'Enter'},
            }],
        } as unknown as HelpTopic;
        const events: Array<{type: string, key?: string}> = [];
        const element = {
            dispatchEvent: (event: {type: string, key?: string}) => { events.push(event); return true; },
        };
        const executor = new StepExecutor(
            {getTopic: () => keyTopic} as never,
            {findElement: () => element as never},
        );
        await executor.startTopic('test-topic');
        const result = await executor.executeCurrentStep();
        expect(result.success).toBe(true);
        expect(events.map(e => e.type)).toEqual(['keydown', 'keyup']);
        expect(events[0].key).toBe('Enter');
    });

    it('reports failure when the fill target is absent', async () => {
        const executor = new StepExecutor(
            {getTopic: () => topic} as never,
            {findElement: () => null},
        );
        await executor.startTopic('test-topic');
        const result = await executor.executeCurrentStep();
        expect(result).toMatchObject({success: false, error: 'Element not found'});
    });
});
