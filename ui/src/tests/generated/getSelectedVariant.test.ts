import {afterEach, describe, expect, it} from 'vitest';
import {getSelectedVariant} from '../../dev/generatedMatchCard';

const setUrl = (url: string) => window.history.replaceState({}, '', url);

describe('getSelectedVariant', () => {
    afterEach(() => setUrl('/'));

    it('falls back to the graph default variant', () => {
        setUrl('/');
        expect(getSelectedVariant('surface.notesview')).toBe('sidebar-docked');
        // Promoted default (TODO46 continuation #19); selectionData is generated.
        expect(getSelectedVariant('surface.match-card')).toBe('expanded-reason');
    });

    it('reads per-surface params from the hash query (hash-routed app)', () => {
        setUrl('/#/notes?variant.surface.notesview=board-fit-columns');
        expect(getSelectedVariant('surface.notesview')).toBe('board-fit-columns');
        // Other surfaces keep their defaults.
        expect(getSelectedVariant('surface.match-card')).toBe('expanded-reason');
    });

    it('reads per-surface params from the search query', () => {
        setUrl('/?variant.surface.timelineview=timeline-undated-lane');
        expect(getSelectedVariant('surface.timelineview')).toBe('timeline-undated-lane');
    });

    it('prefers surface-specific hash params over global search params', () => {
        setUrl('/?variant=board-scroll#/notes?variant.surface.notesview=sidebar-collapsed');
        expect(getSelectedVariant('surface.notesview')).toBe('sidebar-collapsed');
    });

    it('reads the global variant param from the hash query', () => {
        setUrl('/#/notes?variant=expanded-reason');
        expect(getSelectedVariant('surface.match-card')).toBe('expanded-reason');
    });

    it('ignores variants the surface does not declare', () => {
        setUrl('/#/notes?variant.surface.notesview=expanded-reason');
        expect(getSelectedVariant('surface.notesview')).toBe('sidebar-docked');
    });

    it('returns null for unknown surfaces', () => {
        setUrl('/#/notes?variant=compact');
        expect(getSelectedVariant('surface.unknown')).toBeNull();
    });
});
