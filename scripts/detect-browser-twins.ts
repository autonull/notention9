#!/usr/bin/env node --experimental-strip-types
/**
 * Auto-detect browser twins (.browser.ts files) from filesystem
 * Run with: node --experimental-strip-types scripts/detect-browser-twins.ts
 */

import pkg from 'glob';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = resolve(__dirname, '..');

async function findBrowserTwins(): Promise<string[]> {
    const globber = pkg.glob('**/*.browser.ts', {
        cwd: resolve(PROJECT_ROOT, 'core/src'),
        absolute: false,
    });

    const files: string[] = [];
    globber.on('match', (file: string) => files.push(file));

    await new Promise<void>((resolve, reject) => {
        globber.on('end', () => resolve());
        globber.on('error', (err: Error) => reject(err));
    });

    return files
        .map(f => f.replace(/\.browser\.ts$/, ''))
        .map(f => f.replace(/\\/g, '/'))
        .sort();
}

async function main() {
    const twins = await findBrowserTwins();

    console.log('Detected browser twins:');
    twins.forEach(t => console.log(`  ${t}`));

    // Also check for corresponding non-browser files
    const missing = twins.filter(t => {
        const nonBrowser = `${t}.ts`;
        return !existsSync(resolve(PROJECT_ROOT, 'core/src', nonBrowser));
    });

    if (missing.length > 0) {
        console.log('\n⚠️  Missing non-browser counterparts:');
        missing.forEach(t => console.log(`  ${t}.ts`));
    }

    // Output as tsup BROWSER_TWINS format
    console.log('\n--- tsup BROWSER_TWINS format ---');
    console.log('const BROWSER_TWINS = [');
    twins.forEach(t => console.log(`    '${t}',`));
    console.log('];');

    // Output as vite CORE_BROWSER_TWINS format
    console.log('\n--- vite CORE_BROWSER_TWINS format ---');
    console.log('const CORE_BROWSER_TWINS = [');
    twins.forEach(t => console.log(`    '${t}',`));
    console.log('];');

    return twins;
}

main().catch(console.error);