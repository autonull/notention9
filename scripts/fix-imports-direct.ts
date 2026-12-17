import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const filePath = resolve(__dirname, '../ui/src/tests/generated/DescribeItComposer.test.tsx');
let content = readFileSync(filePath, 'utf8');
console.log('Before:', content.includes("from '../editors/"));
content = content.replace(/from\s+'\.\.\/editors\//g, "from '../../components/editors/");
console.log('After:', content.includes("from '../editors/"));
writeFileSync(filePath, content);
console.log('Written');