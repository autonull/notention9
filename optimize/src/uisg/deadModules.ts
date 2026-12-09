import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

const ENTRY = new Set(['cli2.ts', 'index.ts']);
const toPosix = (p: string): string => p.split(sep).join('/');

function tsFiles(dir: string): string[] {
    if (!existsSync(dir)) return [];
    return readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
        entry.isDirectory() ? tsFiles(join(dir, entry.name))
            : entry.name.endsWith('.ts') ? [join(dir, entry.name)] : []);
}

function resolveSpecifier(fromFile: string, spec: string, known: Set<string>): string | undefined {
    if (!spec.startsWith('.')) return undefined;
    const base = resolve(dirname(fromFile), spec);
    const candidates = [base.replace(/\.js$/, '.ts'), `${base}.ts`, join(base, 'index.ts')];
    return candidates.find(c => known.has(c));
}

const specifiersOf = (file: string): string[] =>
    [...readFileSync(file, 'utf8').matchAll(/(?:from\s+|import\s*\(?\s*|require\s*\(\s*)['"]([^'"]+)['"]/g)].map(m => m[1]!);

/**
 * Modules in the uisg tree unreachable from any live entrypoint:
 * cli2 (CLI), index (package export), *.test.ts (test runner), or a
 * direct import from outside the tree. Keeps dead modules from
 * accumulating (TODO46 U1; enforced by `uisg check`).
 */
export function findDeadModules(uisgDir: string, externalDirs: string[] = []): string[] {
    const root = resolve(uisgDir);
    const files = tsFiles(root);
    const known = new Set(files);
    const graph = new Map(files.map(f => [f, specifiersOf(f)
        .map(s => resolveSpecifier(f, s, known))
        .filter((x): x is string => Boolean(x))]));

    const roots = new Set(files.filter(f =>
        ENTRY.has(f.split(sep).pop()!) || f.endsWith('.test.ts')));
    for (const dir of externalDirs) {
        for (const f of tsFiles(resolve(dir))) {
            if (f.startsWith(root + sep)) continue;
            for (const s of specifiersOf(f)) {
                const hit = resolveSpecifier(f, s, known);
                if (hit) roots.add(hit);
            }
        }
    }

    const seen = new Set(roots);
    const stack = [...roots];
    while (stack.length) {
        for (const next of graph.get(stack.pop()!) ?? []) {
            if (!seen.has(next)) { seen.add(next); stack.push(next); }
        }
    }
    return files.filter(f => !seen.has(f)).map(f => toPosix(relative(root, f))).sort();
}
