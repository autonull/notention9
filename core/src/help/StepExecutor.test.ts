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
            {findElement: () => null, actionTargetTimeoutMs: 0},
        );
        await executor.startTopic('test-topic');
        const result = await executor.executeCurrentStep();
        expect(result).toMatchObject({success: false, error: 'Element not found'});
    });

    it('waits for a late-appearing fill target (#99)', async () => {
        const setter = vi.fn();
        const element = Object.create({set value(v: string) { setter(v); }});
        element.value = '';
        element.dispatchEvent = vi.fn(() => true);
        let lookups = 0;
        const executor = new StepExecutor(
            {getTopic: () => topic} as never,
            {findElement: () => (++lookups > 3 ? element : null) as never},
        );
        await executor.startTopic('test-topic');
        const result = await executor.executeCurrentStep();
        expect(result.success).toBe(true);
        expect(setter).toHaveBeenCalledWith('My first note');
    });
});

describe('StepExecutor click fallbackTarget', () => {
    const clickTopic = (withFallback = true) => ({
        ...topic,
        steps: [{
            id: 'step-1',
            type: 'action',
            title: 'Open settings section',
            description: 'Open settings section',
            target: {testId: 'setting-nostr'},
            ...(withFallback ? {fallbackTarget: {testId: 'settings-section-select'}} : {}),
            action: {type: 'click', value: 'nostr'},
        }],
    } as unknown as HelpTopic);
    const button = (visible: boolean) => ({
        click: vi.fn(),
        tagName: 'BUTTON',
        offsetParent: visible ? {} : null,
        getClientRects: () => visible ? [{}] : [],
    });
    const executorFor = (primary: unknown, fallback: unknown, withFallback = true, timeoutMs?: number) => new StepExecutor(
        {getTopic: () => clickTopic(withFallback)} as never,
        {findElement: (target: {testId?: string}) => (target.testId === 'setting-nostr' ? primary : fallback) as never, actionTargetTimeoutMs: timeoutMs},
    );

    it('clicks the visible primary and leaves the fallback untouched', async () => {
        const primary = button(true);
        const fallback = button(true);
        const executor = executorFor(primary, fallback);
        await executor.startTopic('test-topic');
        expect((await executor.executeCurrentStep()).success).toBe(true);
        expect(primary.click).toHaveBeenCalledTimes(1);
        expect(fallback.click).not.toHaveBeenCalled();
    });

    it('sets the fallback select value when the primary is hidden', async () => {
        const setter = vi.fn();
        const primary = button(false);
        const fallback = Object.create({set value(v: string) { setter(v); }});
        fallback.tagName = 'SELECT';
        fallback.value = '';
        fallback.dispatchEvent = vi.fn(() => true);
        const executor = executorFor(primary, fallback);
        await executor.startTopic('test-topic');
        expect((await executor.executeCurrentStep()).success).toBe(true);
        expect(primary.click).not.toHaveBeenCalled();
        expect(setter).toHaveBeenCalledWith('nostr');
        expect(fallback.dispatchEvent).toHaveBeenCalledTimes(2);
    });

    it('clicks the fallback when the primary is absent', async () => {
        const fallback = button(true);
        const executor = executorFor(null, fallback);
        await executor.startTopic('test-topic');
        expect((await executor.executeCurrentStep()).success).toBe(true);
        expect(fallback.click).toHaveBeenCalledTimes(1);
    });

    it('still clicks a hidden primary when no fallback is declared', async () => {
        const primary = button(false);
        const executor = executorFor(primary, null, false);
        await executor.startTopic('test-topic');
        expect((await executor.executeCurrentStep()).success).toBe(true);
        expect(primary.click).toHaveBeenCalledTimes(1);
    });

    it('reports failure when primary and fallback are both absent', async () => {
        const executor = executorFor(null, null, true, 0);
        await executor.startTopic('test-topic');
        expect(await executor.executeCurrentStep()).toMatchObject({success: false, error: 'Element not found'});
    });

    it('does not re-click an already-open rail section toggle (TODO50 §2.3 slice 2)', async () => {
        const toggle = {
            click: vi.fn(),
            tagName: 'BUTTON',
            offsetParent: {},
            getClientRects: () => [{}],
            getAttribute: (name: string) => name === 'data-testid' ? 'note-section-matches-toggle' : name === 'aria-expanded' ? 'true' : null,
        };
        const executor = new StepExecutor(
            {getTopic: () => ({
                ...topic,
                steps: [{
                    id: 'step-1',
                    type: 'action',
                    title: 'Open Matches',
                    description: 'Open Matches',
                    target: {testId: 'note-section-matches-toggle'},
                    action: {type: 'click'},
                }],
            })} as never,
            {findElement: () => toggle as never},
        );
        await executor.startTopic('test-topic');
        expect((await executor.executeCurrentStep()).success).toBe(true);
        expect(toggle.click).not.toHaveBeenCalled();
    });

    it('waits for a late-mounted primary instead of failing (#99)', async () => {
        const primary = button(true);
        let lookups = 0;
        const executor = new StepExecutor(
            {getTopic: () => clickTopic(false)} as never,
            {findElement: () => (++lookups > 3 ? primary : null) as never},
        );
        await executor.startTopic('test-topic');
        expect((await executor.executeCurrentStep()).success).toBe(true);
        expect(primary.click).toHaveBeenCalledTimes(1);
    });
});

describe('StepExecutor arrival scroll + reloadTopic (#52)', () => {
    it('scrolls the acted-on element into view before clicking it', async () => {
        const scrolled = vi.fn();
        const acted = {
            click: vi.fn(),
            tagName: 'BUTTON',
            offsetParent: {},
            getClientRects: () => [{}],
            scrollIntoView: scrolled,
        };
        const executor = new StepExecutor(
            {getTopic: () => ({
                ...topic,
                steps: [{
                    id: 'step-1',
                    type: 'action',
                    title: 'Click it',
                    description: 'Click it',
                    target: {testId: 'setting-nostr'},
                    action: {type: 'click'},
                }],
            })} as never,
            {findElement: () => acted as never},
        );
        await executor.startTopic('test-topic');
        expect((await executor.executeCurrentStep()).success).toBe(true);
        expect(scrolled).toHaveBeenCalledWith({behavior: 'auto', block: 'start'});
        expect(acted.click).toHaveBeenCalledTimes(1);
    });

    it('scrolls ancestors by the clamped proportional excess below the visible bottom (#55)', async () => {
        // Element rect is driven by the stubs below: scrolling an
        // ancestor shifts it up by the applied delta, like layout.
        const rect = {top: 600, bottom: 640};
        const scroller = (scrollHeight: number, clientHeight: number) => {
            const el = {
                scrollHeight,
                clientHeight,
                scrollTop: 0,
                parentElement: null as unknown,
                scrollTo: vi.fn(({top}: {top: number}) => {
                    rect.top -= top - el.scrollTop;
                    rect.bottom -= top - el.scrollTop;
                    el.scrollTop = top;
                }),
            };
            return el;
        };
        const outer = scroller(2000, 500);
        const inner = scroller(600, 500); // only 100 of scroll room
        inner.parentElement = outer;
        const acted = {
            click: vi.fn(),
            tagName: 'BUTTON',
            offsetParent: {},
            getClientRects: () => [{}],
            getBoundingClientRect: () => ({...rect}),
            parentElement: inner,
            scrollIntoView: vi.fn(),
        };
        const executor = new StepExecutor(
            {getTopic: () => ({
                ...topic,
                steps: [{
                    id: 'step-1',
                    type: 'action',
                    title: 'Click it',
                    description: 'Click it',
                    target: {testId: 'setting-nostr'},
                    action: {type: 'click'},
                }],
            })} as never,
            {findElement: () => acted as never, getVisibleBottom: () => 400},
        );
        await executor.startTopic('test-topic');
        expect((await executor.executeCurrentStep()).success).toBe(true);
        // Excess is 240 (640-400): inner clamps at its 100 max, outer
        // accumulates the remaining 140; no scrollIntoView fallback.
        expect(inner.scrollTop).toBe(100);
        expect(outer.scrollTop).toBe(140);
        expect(rect.bottom).toBeLessThanOrEqual(400);
        expect(acted.scrollIntoView).not.toHaveBeenCalled();
        expect(acted.click).toHaveBeenCalledTimes(1);
    });

    const explanationTopic = (titles: string[]) => ({
        ...topic,
        steps: titles.map((title, i) => ({
            id: `step-${i + 1}`,
            type: 'explanation',
            title,
            description: title,
        })),
    } as unknown as HelpTopic);

    it('reloadTopic swaps the loaded copy at the same step, clamped, without executing', async () => {
        let current: HelpTopic = explanationTopic(['One', 'Two', 'Three']);
        const executor = new StepExecutor({getTopic: () => current} as never, {});
        await executor.startTopic('test-topic');
        await executor.nextStep();
        await executor.nextStep();
        expect(executor.getContext().currentStepIndex).toBe(2);

        // Mid-tour locale switch: a shorter localized copy replaces the
        // open topic; the index clamps and no step re-executes.
        current = explanationTopic(['Uno', 'Dos']);
        expect(executor.reloadTopic('test-topic')).toBe(true);
        expect(executor.getContext().currentStepIndex).toBe(1);
        expect(executor.getCurrentStep()?.title).toBe('Dos');

        // A steps-less index entry is not a reloadable copy.
        current = {...explanationTopic(['Uno']), steps: undefined} as unknown as HelpTopic;
        expect(executor.reloadTopic('test-topic')).toBe(false);
        expect(executor.getCurrentStep()?.title).toBe('Dos');
    });
});
