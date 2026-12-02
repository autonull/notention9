import {describe, expect, it} from 'vitest';
import {missingDetailKeyFor} from '../../hooks/useOntologyMatching';

describe('missingDetailKeyFor', () => {
    it('asks for nothing on a complete note', () => {
        expect(missingDetailKeyFor([])).toBeNull();
    });

    it('asks once for a missing detail that can change a match', () => {
        expect(missingDetailKeyFor(['deadline', 'role'])).toBe('deadline');
    });
});
