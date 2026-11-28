/**
 * Build-Time Codegen Pipeline - Main Pipeline
 * 
 * Orchestrates all codegen targets:
 * - Strategy resolution decision trees
 * - Property validation → TypeScript types
 * - Routes → type-safe navigation
 * - Metaphors → component registry
 * - Reactive store selectors
 * 
 * @example
 * ```typescript
 * import { runCodegenPipeline } from '@notention/optimize/codegenPipeline';
 * 
 * await runCodegenPipeline({
 *   graphPath: 'doc/uisg/graph.json',
 *   outputDir: 'core/src/generated',
 *   targets: ['strategy-decision-trees', 'property-types', 'route-types', 'metaphor-registry', 'reactive-selectors']
 * });
 * ```
 */

import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { ROOT } from './uisg/paths.js';
import type { UisgGraph } from './uisg/types.js';

import { loadGraph } from './codegenGraph.js';
import { generateStrategyDecisionTrees, emitStrategyDecisionTrees } from './codegenDecisionTrees.js';
import { extractPropertyTypes, generatePropertyTypes } from './codegenPropertyTypes.js';
import { extractRoutes, generateRouteTypes } from './codegenRouteTypes.js';
import { extractMetaphors, generateMetaphorRegistry } from './codegenMetaphorRegistry.js';
import { generateReactiveSelectors } from './codegenReactiveSelectors.js';

import type {
    CodegenPipelineOptions,
    CodegenTarget,
    CodegenResult,
} from './codegenTypes.js';

// ============================================================================
// Main Pipeline
// ============================================================================

export async function runCodegenPipeline(options: CodegenPipelineOptions): Promise<CodegenResult> {
    const { graphPath, outputDir, targets, write = true, dryRun = false, verbose = false } = options;
    
    const result: CodegenResult = {
        generated: [],
        skipped: [],
        errors: [],
    };

    try {
        if (verbose) console.log(`Loading graph from ${graphPath}...`);
        const graph = loadGraph(graphPath);
        
        if (verbose) console.log(`Graph loaded: ${graph.nodes.length} nodes, ${graph.edges.length} edges`);

        const allTargets: CodegenTarget[] = targets.includes('all') 
            ? ['strategy-decision-trees', 'property-types', 'route-types', 'metaphor-registry', 'reactive-selectors']
            : targets;

        const outputDirFull = resolve(ROOT, outputDir);
        if (write && !dryRun && !existsSync(outputDirFull)) {
            mkdirSync(outputDirFull, { recursive: true });
        }

        // Target 1: Strategy Decision Trees
        if (allTargets.includes('strategy-decision-trees')) {
            try {
                if (verbose) console.log('Generating strategy decision trees...');
                const trees = generateStrategyDecisionTrees(graph);
                const content = emitStrategyDecisionTrees(trees);
                const outPath = join(outputDirFull, 'strategyDecisionTrees.ts');
                
                if (write && !dryRun) {
                    writeFileSync(outPath, content);
                }
                result.generated.push(outPath);
            } catch (e) {
                result.errors.push(`strategy-decision-trees: ${(e as Error).message}`);
            }
        }

        // Target 2: Property Types
        if (allTargets.includes('property-types')) {
            try {
                if (verbose) console.log('Generating property validation types...');
                const propertyTypes = extractPropertyTypes(graph);
                const content = generatePropertyTypes(propertyTypes);
                const outPath = join(outputDirFull, 'propertyTypes.ts');
                
                if (write && !dryRun) {
                    writeFileSync(outPath, content);
                }
                result.generated.push(outPath);
            } catch (e) {
                result.errors.push(`property-types: ${(e as Error).message}`);
            }
        }

        // Target 3: Route Types
        if (allTargets.includes('route-types')) {
            try {
                if (verbose) console.log('Generating route types...');
                const routes = extractRoutes(graph);
                const content = generateRouteTypes(routes);
                const outPath = join(outputDirFull, 'routeTypes.ts');
                
                if (write && !dryRun) {
                    writeFileSync(outPath, content);
                }
                result.generated.push(outPath);
            } catch (e) {
                result.errors.push(`route-types: ${(e as Error).message}`);
            }
        }

        // Target 4: Metaphor Registry
        if (allTargets.includes('metaphor-registry')) {
            try {
                if (verbose) console.log('Generating metaphor registry...');
                const metaphors = extractMetaphors(graph);
                const content = generateMetaphorRegistry(metaphors);
                const outPath = join(outputDirFull, 'metaphorRegistry.ts');
                
                if (write && !dryRun) {
                    writeFileSync(outPath, content);
                }
                result.generated.push(outPath);
            } catch (e) {
                result.errors.push(`metaphor-registry: ${(e as Error).message}`);
            }
        }

        // Target 5: Reactive Selectors
        if (allTargets.includes('reactive-selectors')) {
            try {
                if (verbose) console.log('Generating reactive store selectors...');
                const content = generateReactiveSelectors(graph);
                const outPath = join(outputDirFull, 'reactiveSelectors.ts');
                
                if (write && !dryRun) {
                    writeFileSync(outPath, content);
                }
                result.generated.push(outPath);
            } catch (e) {
                result.errors.push(`reactive-selectors: ${(e as Error).message}`);
            }
        }

        if (verbose) {
            console.log(`\nGenerated ${result.generated.length} files:`);
            for (const f of result.generated) console.log(`  - ${f}`);
            if (result.errors.length > 0) {
                console.log(`\nErrors (${result.errors.length}):`);
                for (const e of result.errors) console.log(`  - ${e}`);
            }
        }

    } catch (e) {
        result.errors.push(`Pipeline failed: ${(e as Error).message}`);
    }

    return result;
}

// ============================================================================
// CLI Entry Point
// ============================================================================

if (import.meta.url === `file://${process.argv[1]}`) {
    const argv = process.argv.slice(2);
    
    const options: CodegenPipelineOptions = {
        graphPath: argv.find(a => a.startsWith('--graph='))?.split('=')[1] ?? 'doc/uisg/graph.json',
        outputDir: argv.find(a => a.startsWith('--out='))?.split('=')[1] ?? 'core/src/generated',
        targets: argv.includes('--all') 
            ? ['all'] 
            : argv.filter(a => a.startsWith('--target=')).map(a => a.split('=')[1] as CodegenTarget),
        write: !argv.includes('--dry-run'),
        dryRun: argv.includes('--dry-run'),
        verbose: argv.includes('--verbose'),
    };

    if (options.targets.length === 0) {
        options.targets = ['all'];
    }

    const result = await runCodegenPipeline(options);
    
    if (result.errors.length > 0) {
        console.error('Errors:');
        for (const e of result.errors) console.error(`  ${e}`);
        process.exit(1);
    }
    
    console.log(`Codegen complete: ${result.generated.length} files generated`);
}