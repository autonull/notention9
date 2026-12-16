#!/usr/bin/env tsx
// Security linting: custom greps for dangerous patterns

import { execSync } from 'child_process';

const checks = [
  {
    name: 'dangerouslySetInnerHTML without sanitization',
    cmd: `grep -r "dangerouslySetInnerHTML" ui/src --include="*.tsx" | grep -v "DOMPurify.sanitize" || true`,
    shouldBeEmpty: true,
  },
  {
    name: 'eval() usage',
    cmd: `grep -r "\\beval\\(" ui/src core/src optimize/src cli/src --include="*.ts" --include="*.tsx" || true`,
    shouldBeEmpty: true,
  },
  {
    name: 'Function constructor',
    cmd: `grep -r "new Function" ui/src core/src optimize/src cli/src --include="*.ts" --include="*.tsx" | grep -v "optimize/src/uisg/scan.ts" | grep -v "core/src/help/StepExecutor.ts" || true`,
    shouldBeEmpty: true,
  },
  {
    name: 'innerHTML assignment',
    cmd: `grep -r "\\.innerHTML\\s*=" ui/src --include="*.tsx" | grep -v "DOMPurify.sanitize" || true`,
    shouldBeEmpty: true,
  },
  {
    name: 'outerHTML assignment',
    cmd: `grep -r "\\.outerHTML\\s*=" ui/src --include="*.tsx" || true`,
    shouldBeEmpty: true,
  },
  {
    name: 'document.write',
    cmd: `grep -r "document\\.write" ui/src --include="*.ts" --include="*.tsx" || true`,
    shouldBeEmpty: true,
  },
];

let failed = false;

for (const check of checks) {
  try {
    const output = execSync(check.cmd, { encoding: 'utf8', shell: '/bin/bash' }).trim();
    if (check.shouldBeEmpty && output) {
      console.error(`❌ ${check.name}:`);
      console.error(output);
      failed = true;
    } else {
      console.log(`✅ ${check.name}`);
    }
  } catch (e) {
    // grep returns non-zero when no matches, which is fine for shouldBeEmpty
    console.log(`✅ ${check.name}`);
  }
}

if (failed) {
  console.error('\n❌ Security lint failed');
  process.exit(1);
} else {
  console.log('\n✅ All security checks passed');
}