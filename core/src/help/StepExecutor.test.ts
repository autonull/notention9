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

    const fillTopic = (target: object, value: string) => ({
        ...topic,
        steps: [{id: 'step-1', type: 'action', title: 'Fill', description: 'Fill', target, action: {type: 'fill', value}}],
    } as unknown as HelpTopic);

    it('fills a contenteditable via execCommand insertText at the collapsed end', async () => {
        const execCommand = vi.fn(() => true);
        const range = {selectNodeContents: vi.fn(), collapse: vi.fn()};
        const selection = {removeAllRanges: vi.fn(), addRange: vi.fn(), rangeCount: 0};
        const element = {
            isContentEditable: true,
            focus: vi.fn(),
            dispatchEvent: vi.fn(() => true),
            ownerDocument: {
                execCommand,
                createRange: () => range,
                getSelection: () => selection,
            },
        };
        const executor = new StepExecutor(
            {getTopic: () => fillTopic({selector: '.ProseMirror'}, ' /Weekly')} as never,
            {findElement: () => element as never},
        );
        await executor.startTopic('test-topic');
        const result = await executor.executeCurrentStep();
        expect(result.success).toBe(true);
        expect(element.focus).toHaveBeenCalled();
        expect(range.collapse).toHaveBeenCalledWith(false);
        expect(execCommand).toHaveBeenCalledWith('insertText', false, ' /Weekly');
    });

    it('falls back to range insert + input event when execCommand is unavailable', async () => {
        const insertNode = vi.fn();
        const element = {
            isContentEditable: true,
            focus: vi.fn(),
            dispatchEvent: vi.fn(() => true),
            ownerDocument: {
                execCommand: vi.fn(() => false),
                createRange: () => ({selectNodeContents: vi.fn(), collapse: vi.fn(), insertNode}),
                createTextNode: (text: string) => ({text}),
                getSelection: () => null,
            },
        };
        const executor = new StepExecutor(
            {getTopic: () => fillTopic({selector: '.ProseMirror'}, 'hello')} as never,
            {findElement: () => element as never},
        );
        await executor.startTopic('test-topic');
        const result = await executor.executeCurrentStep();
        expect(result.success).toBe(true);
        expect(insertNode).toHaveBeenCalledWith({text: 'hello'});
        expect(element.dispatchEvent).toHaveBeenCalledTimes(1);
    });

    it('reports failure when a contenteditable insert is impossible', async () => {
        const element = {
            isContentEditable: true,
            focus: vi.fn(),
            dispatchEvent: vi.fn(() => true),
            ownerDocument: {execCommand: vi.fn(() => false), getSelection: () => null},
        };
        const executor = new StepExecutor(
            {getTopic: () => fillTopic({selector: '.ProseMirror'}, 'hello')} as never,
            {findElement: () => element as never},
        );
        await executor.startTopic('test-topic');
        const result = await executor.executeCurrentStep();
        expect(result).toMatchObject({success: false, error: 'Contenteditable insert failed'});
    });

    it('validates elementContainsText against the target text', async () => {
        const validationTopic = {
            ...topic,
            steps: [{
                id: 'step-1',
                type: 'validation',
                title: 'Message shown',
                description: 'Message shown',
                validation: {type: 'elementContainsText', target: {testId: 'note-chat'}, expectedValue: 'Hello from the guided tour'},
            }],
        } as unknown as HelpTopic;
        const element = {textContent: 'Chats Hello from the guided tour 10:56 PM'};
        const executor = new StepExecutor(
            {getTopic: () => validationTopic} as never,
            {findElement: () => element as never},
        );
        await executor.startTopic('test-topic');
        expect((await executor.executeCurrentStep()).success).toBe(true);

        const missing = new StepExecutor(
            {getTopic: () => validationTopic} as never,
            {findElement: () => ({textContent: 'Chats'} as never)},
        );
        await missing.startTopic('test-topic');
        expect((await missing.executeCurrentStep()).success).toBe(false);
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
