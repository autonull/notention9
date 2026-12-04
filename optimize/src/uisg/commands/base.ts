/**
 * Base class for UISG subcommands - eliminates duplication across CLI subcommands
 */

import { ROOT } from '../paths.js';
import { loadGraph, saveGraph, type UisgGraph } from '../index.js';
import { buildComponentRegistry, validateAgainstRegistry } from '../registry.js';
import { validateGraph, type ValidationResult } from '../validate.js';
import type { Flags } from './types.js';

export interface CommandOptions {
    flags: Flags;
    positionals: string[];
    dry: boolean;
    json: boolean;
}

export interface CommandResult {
    exitCode: number;
    message?: string;
}

export abstract class BaseCommand {
    protected options: CommandOptions;
    protected graph: UisgGraph | null = null;
    protected graphPath: string;
    protected registry: ReturnType<typeof buildComponentRegistry> | null = null;

    constructor(options: CommandOptions) {
        this.options = options;
        this.graphPath = ROOT / 'doc/uisg/graph.json';
    }

    async run(): Promise<number> {
        try {
            return await this.execute();
        } catch (error) {
            console.error(`❌ ${this.getName()} failed: ${error instanceof Error ? error.message : String(error)}`);
            return 1;
        }
    }

    protected abstract execute(): Promise<number>;
    protected abstract getName(): string;

    protected get flags(): Flags {
        return this.options.flags;
    }

    protected get positionals(): string[] {
        return this.options.positionals;
    }

    protected get dry(): boolean {
        return this.options.dry;
    }

    protected get json(): boolean {
        return this.options.json;
    }

    protected loadGraph(): UisgGraph {
        if (!this.graph) {
            this.graph = loadGraph(this.flags);
        }
        return this.graph;
    }

    protected getRegistry() {
        if (!this.registry) {
            this.registry = buildComponentRegistry();
        }
        return this.registry;
    }

    protected validateRegistry(graph: UisgGraph): { ok: boolean; errors: string[] } {
        return validateAgainstRegistry(graph, this.getRegistry());
    }

    protected validateAndLoadGraph(): { graph: UisgGraph; validation: ValidationResult; registryValidation: { ok: boolean; errors: string[] } } {
        const graph = this.loadGraph();
        const validation = validateGraph(graph);
        const registryValidation = this.validateRegistry(graph);
        return { graph, validation, registryValidation };
    }

    protected printValidationResult(validation: ValidationResult, registryValidation: { ok: boolean; errors: string[] }): boolean {
        for (const { severity, code, message, ref } of validation.issues) {
            console.log(`${severity.toUpperCase().padEnd(7)} ${code.padEnd(18)} ${message}${ref ? ` [${ref}]` : ''}`);
        }
        for (const error of registryValidation.errors) {
            console.log(`ERROR   registry          ${error}`);
        }
        const ok = validation.ok && registryValidation.ok;
        console.log(ok ? `OK ${this.graphPath}` : `FAILED ${this.graphPath}`);
        return ok;
    }

    protected logStep(step: string): void {
        console.log(`\n━━━ ${step} ━━━`);
    }

    protected logInfo(message: string): void {
        console.log(`  ${message}`);
    }

    protected logSuccess(message: string): void {
        console.log(`  ✅ ${message}`);
    }

    protected logWarning(message: string): void {
        console.log(`  ⚠️  ${message}`);
    }

    protected logError(message: string): void {
        console.log(`  ❌ ${message}`);
    }

    protected printDryRun(data?: unknown): void {
        if (this.dry) {
            console.log('\n🔍 Dry run - no files written');
            if (this.json && data) console.log(JSON.stringify(data, null, 2));
        }
    }

    protected printArtifacts(artifacts: string[]): void {
        if (!this.dry) {
            console.log(`\n✅ Artifacts written`);
            for (const artifact of artifacts) {
                console.log(`   - ${artifact}`);
            }
        }
    }
}