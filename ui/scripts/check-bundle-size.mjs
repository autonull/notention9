// Local bundle regression gate: fails when the main chunk
// exceeds the 305 KB gzipped ratchet budget (TODO53 WS-1.1).
// Current baseline: ~163 KB gzipped, leaving ~47% headroom.
import {readFileSync, readdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {join} from 'node:path';

const assetsDir = join(import.meta.dirname, '..', 'dist', 'assets');
const MAIN_BUDGET_KB = 305;

let files;
try {
    files = readdirSync(assetsDir);
} catch {
    console.error(`No dist assets in ${assetsDir}. Run \`pnpm build\` first.`);
    process.exit(1);
}

const sized = files
    .filter((f) => f.endsWith('.js'))
    .map((f) => ({
        name: f,
        gzKb: gzipSync(readFileSync(join(assetsDir, f))).length / 1024,
    }))
    .sort((a, b) => b.gzKb - a.gzKb);

for (const {name, gzKb} of sized.slice(0, 10)) {
    console.log(`${gzKb.toFixed(1).padStart(9)} kB gz  ${name}`);
}

const main = sized.find(({name}) => name.startsWith('main-'));
if (!main) {
    console.error('No main-*.js chunk found in dist/assets.');
    process.exit(1);
}
if (main.gzKb > MAIN_BUDGET_KB) {
    console.error(`\nMain chunk ${main.gzKb.toFixed(1)} kB gz exceeds ${MAIN_BUDGET_KB} kB budget.`);
    process.exit(1);
}
console.log(`\nMain chunk ${main.gzKb.toFixed(1)} kB gz within ${MAIN_BUDGET_KB} kB budget.`);
