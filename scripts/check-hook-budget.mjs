// Hook budget gate (TODO53 WS-1.2): counts useMemo/useCallback call sites
// in ui/src/**/*.tsx (budget 50) and reports .ts count.
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {join, extname} from 'node:path';

const UI_SRC = join(import.meta.dirname, '..', 'ui', 'src');
const TSX_BUDGET = 50;

function* walk(dir) {
    for (const entry of readdirSync(dir, {withFileTypes: true})) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) {
            yield* walk(full);
        } else if (entry.isFile() && (extname(entry.name) === '.tsx' || extname(entry.name) === '.ts')) {
            yield full;
        }
    }
}

function countCallSites(filePath) {
    const content = readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    let count = 0;
    let inImport = false;
    let inTestFile = false;

    // Check if this is a test file
    if (filePath.includes('.test.') || filePath.includes('.spec.') || filePath.includes('/tests/') || filePath.includes('\\tests\\')) {
        inTestFile = true;
    }

    for (const line of lines) {
        const trimmed = line.trim();

        // Skip import blocks
        if (trimmed.startsWith('import ') || trimmed.startsWith('export {')) {
            inImport = true;
        }
        if (inImport && (trimmed.endsWith(';') || trimmed.endsWith('}'))) {
            inImport = false;
        }
        if (inImport) continue;

        // Skip generated files
        if (filePath.includes('/generated/')) continue;

        // Count useMemo/useCallback call sites (not imports)
        if (!inTestFile) {
            const matches = line.match(/\b(useMemo|useCallback)\s*\(/g);
            if (matches) {
                count += matches.length;
            }
        }
    }

    return count;
}

let tsxCount = 0;
let tsCount = 0;
const tsxFiles = [];
const tsFiles = [];

for (const file of walk(UI_SRC)) {
    const ext = extname(file);
    const count = countCallSites(file);

    if (ext === '.tsx') {
        tsxCount += count;
        if (count > 0) tsxFiles.push({file, count});
    } else {
        tsCount += count;
        if (count > 0) tsFiles.push({file, count});
    }
}

console.log('=== Hook Budget Report ===');
console.log(`TSX call sites: ${tsxCount} / ${TSX_BUDGET} budget`);
console.log(`TS  call sites: ${tsCount} (audit only, no budget)`);
console.log('');

if (tsxFiles.length > 0) {
    console.log('--- TSX files with hooks ---');
    for (const {file, count} of tsxFiles.sort((a, b) => b.count - a.count)) {
        const rel = file.replace(UI_SRC + '/', '');
        console.log(`  ${count.toString().padStart(3)}  ${rel}`);
    }
}

if (tsFiles.length > 0) {
    console.log('\n--- Top TS files with hooks ---');
    for (const {file, count} of tsFiles.sort((a, b) => b.count - a.count).slice(0, 20)) {
        const rel = file.replace(UI_SRC + '/', '');
        console.log(`  ${count.toString().padStart(3)}  ${rel}`);
    }
}

if (tsxCount > TSX_BUDGET) {
    console.error(`\n❌ TSX hook budget exceeded: ${tsxCount} > ${TSX_BUDGET}`);
    process.exit(1);
} else {
    console.log(`\n✅ TSX hook budget OK: ${tsxCount} ≤ ${TSX_BUDGET}`);
}