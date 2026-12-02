import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from './paths.js';
import { scanSurfaces } from './scan.js';

const UI_SRC = resolve(ROOT, 'ui/src');
const uiFiles = readdirSync(UI_SRC, { recursive: true, encoding: 'utf8' })
    .map(file => resolve(UI_SRC, file))
    .filter(file => file.endsWith('.tsx') && statSync(file, { throwIfNoEntry: false })?.isFile());

describe('scanSurfaces', () => {
    it('includes product surfaces and excludes framework components', () => {
        const components = new Set(scanSurfaces().map(({ component }) => component));
        for (const component of ['QuickCapture', 'NotesView', 'SettingsView']) {
            expect(components.has(component), component).toBe(true);
        }
        for (const component of [
            'BaseEditor', 'BaseList', 'BaseModal', 'BasePanel', 'SharedEmptyState',
            'ActionableEmptyState', 'FlagsPanel', 'GraphEditor',
        ]) {
            expect(components.has(component), component).toBe(false);
        }
    });

    it('keeps one generated match surface', () => {
        const generated = uiFiles.filter(file =>
            file.startsWith(resolve(UI_SRC, 'components')) &&
            !file.endsWith('Props.ts') &&
            readFileSync(file, 'utf8').includes('Source surface: surface.match-'));
        expect(generated.map(file => file.replace(ROOT + '/', ''))).toEqual([
            'ui/src/components/items/MatchCard.tsx',
        ]);
        expect(statSync(resolve(UI_SRC, 'components/items/MatchItem.tsx'), { throwIfNoEntry: false })).toBeUndefined();
    });
});
