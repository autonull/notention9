import {afterEach, describe, expect, it} from 'vitest';
import {getSelectedVariant, getSelectedVariants, getDefaultVariant, hasExplicitVariant} from '../../dev/generatedMatchCard';

const setUrl = (url: string) => window.history.replaceState({}, '', url);
const setWidth = (width: number) => Object.defineProperty(window, 'innerWidth', {value: width, configurable: true});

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

describe('dimension-scoped variants (§3.1)', () => {
    afterEach(() => { setUrl('/'); setWidth(1024); });

    it('resolves each notesview dimension independently', () => {
        setUrl('/');
        expect(getSelectedVariants('surface.notesview')).toEqual({
            sidebar: 'sidebar-docked',
            board: 'board-scroll',
            density: 'dense',
        });
        expect(getDefaultVariant('surface.notesview', 'board')).toBeDefined();
        expect(getSelectedVariant('surface.notesview', 'sidebar')).toBe('sidebar-docked');
    });

    it('reads per-dimension params without disturbing other dimensions', () => {
        setUrl('/#/notes?variant.surface.notesview.board=board-fit-columns');
        expect(getSelectedVariant('surface.notesview', 'board')).toBe('board-fit-columns');
        expect(getSelectedVariant('surface.notesview', 'sidebar')).toBe('sidebar-docked');
        expect(hasExplicitVariant('surface.notesview', 'board')).toBe(true);
        expect(hasExplicitVariant('surface.notesview', 'sidebar')).toBe(false);
    });

    it('applies legacy surface params only to the dimension they belong to', () => {
        setUrl('/#/notes?variant.surface.notesview=sidebar-collapsed');
        expect(getSelectedVariant('surface.notesview', 'sidebar')).toBe('sidebar-collapsed');
        expect(getSelectedVariant('surface.notesview', 'board')).toBe('board-scroll');
        // Legacy single-slot resolution is unchanged for existing journeys.
        expect(getSelectedVariant('surface.notesview')).toBe('sidebar-collapsed');
    });

    it('activates the mobile board default from viewport alone (U9/M1)', () => {
        setUrl('/');
        setWidth(1440);
        expect(getSelectedVariant('surface.notesview', 'board')).toBe('board-scroll');
        setWidth(390);
        expect(getSelectedVariant('surface.notesview', 'board')).toBe('board-fit-columns');
        // Context defaults are not explicit overrides.
        expect(hasExplicitVariant('surface.notesview', 'board')).toBe(false);
    });
});
