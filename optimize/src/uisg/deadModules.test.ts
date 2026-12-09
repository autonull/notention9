import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { findDeadModules } from './deadModules.js';

describe('findDeadModules', () => {
    let dir: string;
    beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'uisg-dead-')); });
    afterEach(() => rmSync(dir, { recursive: true, force: true }));

    const put = (rel: string, body: string) => {
        const path = join(dir, rel);
        mkdirSync(join(path, '..'), { recursive: true });
        writeFileSync(path, body);
    };

    it('flags modules unreachable from cli2, index, tests, and external importers', () => {
        put('uisg/cli2.ts', `import { a } from './a.js';\nvoid a;`);
        put('uisg/a.ts', `import { b } from './nested/b.js';\nexport const a = b;`);
        put('uisg/nested/b.ts', `export const b = 1;`);
        put('uisg/orphan.ts', `export const orphan = 1;`);
        put('uisg/only-test.ts', `export const t = 1;`);
        put('uisg/only-test.test.ts', `import { t } from './only-test.js';\nvoid t;`);
        put('outside.ts', `import { e } from './uisg/external.js';\nvoid e;`);
        put('uisg/external.ts', `export const e = 1;`);

        expect(findDeadModules(join(dir, 'uisg'), [dir])).toEqual(['orphan.ts']);
    });

    it('treats the package index as an entrypoint', () => {
        put('uisg/index.ts', `export { a } from './a.js';`);
        put('uisg/a.ts', `export const a = 1;`);
        put('uisg/cli2.ts', ``);
        expect(findDeadModules(join(dir, 'uisg'))).toEqual([]);
    });
});
