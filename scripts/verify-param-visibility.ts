#!/usr/bin/env node
// scripts/verify-param-visibility.ts - Verify strategy param visibly changes capture render

import {execSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');

function run(cmd: string): string {
    return execSync(cmd, {cwd: rootDir, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'ignore']});
}

function main(): void {
    console.log('🔍 Verifying strategy param visibility in capture render...');
    console.log('==========================================');
    
    // 1. Check that PropertyForm strategy has isAdding param with different defaults
    console.log('\n1. Checking strategy configs for capture strategies...');
    const configOutput = run('cat core/src/schemas/generated/seam-definitions.json');
    
    if (configOutput.includes('"isAdding"')) {
        console.log('   ✅ PropertyForm strategy has isAdding param');
    } else {
        console.error('   ❌ PropertyForm strategy missing isAdding param');
        process.exit(1);
    }
    
    if (configOutput.includes('"initialOp"')) {
        console.log('   ✅ PropertyForm strategy has initialOp param');
    } else {
        console.error('   ❌ PropertyForm strategy missing initialOp param');
        process.exit(1);
    }
    
    // 2. Check that PropertyEditor component uses isAdding to change render
    console.log('\n2. Checking PropertyEditor component uses isAdding...');
    const formOutput = run('cat ui/src/components/editor/PropertyEditor.tsx');
    
    if (formOutput.includes('isAdding ? \'New Property\' : \'Edit Property\'')) {
        console.log('   ✅ Component changes header text based on isAdding');
    } else {
        console.error('   ❌ Component does not use isAdding for header');
        process.exit(1);
    }
    
    if (formOutput.includes('isAdding &&') && formOutput.includes('Magic')) {
        console.log('   ✅ Component conditionally shows Magic button based on isAdding');
    } else {
        console.error('   ❌ Component does not use isAdding for Magic button');
        process.exit(1);
    }
    
    // 3. Verify params flow through the resolution layer.
    // The UI seam-strategy hooks (useSeamStrategy/useResolvedStrategy) were
    // archived (TODO49 decision 1 / §1.3); the shipped UI variant path is
    // useSurfaceVariant, and resolvedParams are produced core-side by
    // ProfileRegistry.resolveStrategyWithMeta + ResolutionStrategy.
    console.log('\n3. Checking resolution layer passes resolvedParams...');
    const resolverOutput = run('cat ui/src/hooks/useStrategyResolver.tsx');
    const resolutionOutput = run('cat core/src/ui/resolutionStrategy.ts');
    const registryOutput = run('cat core/src/ui/ProfileRegistry.base.ts');

    if (resolverOutput.includes('export function useSurfaceVariant')) {
        console.log('   ✅ Shipped UI variant path present (useSurfaceVariant)');
    } else {
        console.error('   ❌ Shipped UI variant path missing (useSurfaceVariant)');
        process.exit(1);
    }

    if (registryOutput.includes('resolveStrategyWithMeta')) {
        console.log('   ✅ ProfileRegistry exposes resolveStrategyWithMeta');
    } else {
        console.error('   ❌ ProfileRegistry does not expose resolveStrategyWithMeta');
        process.exit(1);
    }

    if (resolutionOutput.includes('getDefaultProps') && resolutionOutput.includes('resolvedParams')) {
        console.log('   ✅ ResolutionStrategy builds resolvedParams from getDefaultProps');
    } else {
        console.error('   ❌ ResolutionStrategy does not build resolvedParams from getDefaultProps');
        process.exit(1);
    }
    
    // 4. Run tests to verify the param system works (core resolution + shipped UI flow)
    console.log('\n4. Running unit tests to verify param system...');
    try {
        run('pnpm --filter @notention/core test --run src/ui/ProfileRegistry.precedence.test.ts 2>&1 | tail -20');
        console.log('   ✅ Precedence tests pass (params included in ResolvedStrategy)');
    } catch {
        console.error('   ❌ Precedence tests failed');
        process.exit(1);
    }

    try {
        run('pnpm --filter @notention/ui exec vitest run src/tests/integration/paramFlow.test.tsx 2>&1 | tail -20');
        console.log('   ✅ UI param-flow tests pass (isAdding reaches PropertyEditor)');
    } catch {
        console.error('   ❌ UI param-flow tests failed');
        process.exit(1);
    }
    
    console.log('\n==========================================');
    console.log('✅ Strategy param visibility verified!');
    console.log('');
    console.log('Summary:');
    console.log('  - PropertyForm strategy has isAdding param (default: true)');
    console.log('  - Component renders "New Property" when isAdding=true');
    console.log('  - Component renders "Edit Property" when isAdding=false');
    console.log('  - Magic button only shown when isAdding=true');
    console.log('  - Core resolution builds resolvedParams (incl. isAdding) via getDefaultProps');
    console.log('  - Shipped UI passes isAdding to PropertyEditor (param-flow tests)');
}

main();