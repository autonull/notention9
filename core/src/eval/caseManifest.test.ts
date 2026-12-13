import {describe, expect, it} from 'vitest';
import {generateManifest, readManifest} from './caseManifest.js';

describe('case manifest hash', () => {
    it('is stable across regenerations (generatedAt excluded)', () => {
        expect(generateManifest().hash).toBe(generateManifest().hash);
    });

    it('matches the committed manifest on disk', () => {
        expect(generateManifest().hash).toBe(readManifest().hash);
    });
});
