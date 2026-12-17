#!/usr/bin/env tsx
// Fix test import paths in generated test files

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const testDir = resolve(__dirname, '../ui/src/tests/generated');
const files = readdirSync(testDir).filter(f => f.endsWith('.test.tsx'));

for (const file of files) {
    const filePath = resolve(testDir, file);
    let content = readFileSync(filePath, 'utf8');
    
    // Fix import paths from '../editors/' to '../../components/editors/'
    content = content.replace(
        /from\s+'\.\.\/editors\//g,
        "from '../../components/editors/"
    );
    
    // Also fix any other relative imports that might be wrong
    content = content.replace(
        /from\s+'\.\.\/items\//g,
        "from '../../components/items/"
    );
    content = content.replace(
        /from\s+'\.\.\/panels\//g,
        "from '../../components/panels/"
    );
    content = content.replace(
        /from\s+'\.\.\/status\//g,
        "from '../../components/status/"
    );
    
    writeFileSync(filePath, content);
    console.log(`Fixed: ${file}`);
}

console.log('Done fixing test imports');