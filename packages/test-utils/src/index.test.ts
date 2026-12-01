import { describe, it, expect } from 'vitest';
import { 
    createMockNote, 
    createMockProperty,
    createMockOntology,
    createMockStrategy,
    setupTestEnvironment,
    cleanupTestEnvironment,
    initMemoryGuard,
    createTestNote,
    defaultTestNote,
    withTimeout,
    notentionMatchers,
    extendExpect,
    waitFor,
    createDeferred,
    retry,
} from './index.js';

describe('@notention/test-utils', () => {
    it('exports core mock factories', () => {
        const note = createMockNote({ id: 'test-1', content: 'Hello' });
        expect(note.id).toBe('test-1');
        expect(note.content).toBe('Hello');

        const prop = createMockProperty('test', 'eq', ['a']);
        expect(prop.key).toBe('test');

        const ontology = createMockOntology([]);
        expect(Array.isArray(ontology)).toBe(true);

        const strategy = createMockStrategy('capture', { id: 'test-strategy' });
        expect(strategy.id).toBe('test-strategy');
    });

    it('exports test environment setup', () => {
        expect(typeof setupTestEnvironment).toBe('function');
        expect(typeof cleanupTestEnvironment).toBe('function');
        expect(typeof initMemoryGuard).toBe('function');
    });

    it('exports UI test helpers', () => {
        const testNote = createTestNote({ title: 'Test' });
        expect(testNote.title).toBe('Test');
        expect(defaultTestNote.title).toBeDefined();
    });

    it('exports async helpers', () => {
        expect(typeof withTimeout).toBe('function');
        expect(typeof waitFor).toBe('function');
        expect(typeof createDeferred).toBe('function');
        expect(typeof retry).toBe('function');
    });

    it('exports custom matchers', () => {
        expect(typeof notentionMatchers.toBeValidNote).toBe('function');
        expect(typeof notentionMatchers.toHaveNoteProperty).toBe('function');
        expect(typeof notentionMatchers.toMatchJourneyStep).toBe('function');
        expect(typeof extendExpect).toBe('function');
    });

    it('has playwright types exported', async () => {
        const playwright = await import('./playwright.js');
        expect(typeof playwright.test).toBe('function');
        expect(typeof playwright.expect).toBe('function');
    });
});