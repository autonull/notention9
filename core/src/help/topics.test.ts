import {describe, expect, it} from 'vitest';
import {readdirSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const topicsDir = join(dirname(fileURLToPath(import.meta.url)), 'topics');

const loadTopics = (subdir?: string) => {
    const dir = subdir ? join(topicsDir, subdir) : topicsDir;
    return readdirSync(dir)
        .filter(file => file.endsWith('.json'))
        .map(file => JSON.parse(readFileSync(join(dir, file), 'utf8')) as {id: string; relatedTopics?: string[]});
};

describe('help topics catalog', () => {
    const enTopics = loadTopics();
    const enIds = new Set(enTopics.map(topic => topic.id));

    it('loads the English catalog', () => {
        expect(enTopics.length).toBeGreaterThan(0);
        expect(enIds.size).toBe(enTopics.length);
    });

    it('every relatedTopics reference resolves to an existing topic', () => {
        const dangling = [...enTopics, ...loadTopics('es').map(topic => ({...topic, id: `es/${topic.id}`}))]
            .flatMap(topic => (topic.relatedTopics ?? [])
                .filter(ref => !enIds.has(ref))
                .map(ref => `${topic.id} -> ${ref}`));
        expect(dangling).toEqual([]);
    });

    it('no topic references itself or duplicates a reference', () => {
        for (const topic of enTopics) {
            const refs = topic.relatedTopics ?? [];
            expect(refs).not.toContain(topic.id);
            expect(new Set(refs).size).toBe(refs.length);
        }
    });
});
