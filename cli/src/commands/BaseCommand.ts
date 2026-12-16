import type { CommandContext } from './command.js';
import { observeBaseCommand, type BaseCommandEventAttributes, EventSeverity, createObservabilityWrapper, type ObservabilityWrapper } from '@notention/core';
import { buildFlagMaps, parseArgs, getBooleanFlag, getStringFlag, getNumberFlag, getFlag, type FlagDefinition, type ParsedArgs, type FlagMaps } from '@notention/core/utils/flagParsing';
import { printJson, printError, printSuccess, printWarning, printInfo, printResult, validatePositionalCount } from '@notention/core';

export type { FlagDefinition, ParsedArgs };

export interface CommandOptions {
    name: string;
    aliases?: string[];
    description: string;
    usage?: string;
    flags?: FlagDefinition[];
    examples?: string[];
}

/**
 * BaseCommand - Shared functionality for CLI commands
 * 
 * Provides:
 * - Flag parsing (boolean, string, number)
 * - JSON output support
 * - Error handling with context
 * - Help/usage display
 * 
 * @example
 * ```typescript
 * export const MyCommand = BaseCommand.create({
 *     name: 'my-command',
 *     description: 'Does something useful',
 *     flags: [
 *         { name: 'verbose', alias: 'v', type: 'boolean', description: 'Enable verbose output' },
 *         { name: 'output', alias: 'o', type: 'string', description: 'Output file path' },
 *         { name: 'count', type: 'number', description: 'Number of iterations' }
 *     ],
 *     execute: async (args, context) => {
 *         const verbose = args.getBooleanFlag('verbose');
 *         const output = args.getStringFlag('output');
 *         const count = args.getNumberFlag('count') ?? 1;
 *         // ... implementation
 *         return true;
 *     }
 * });
 * ```
 */
export abstract class BaseCommand {
    protected readonly options: CommandOptions;
    protected readonly flagMaps: FlagMaps;
    protected readonly observe: ObservabilityWrapper<BaseCommandEventAttributes>;

    protected constructor(options: CommandOptions) {
        this.options = options;
        this.flagMaps = buildFlagMaps(options.flags ?? []);
        
        this.observe = createObservabilityWrapper<BaseCommandEventAttributes>({
            observeFn: observeBaseCommand,
            staticAttrs: { 'command.name': this.options.name },
            errorKey: 'command.error',
            durationKey: 'command.duration.ms',
            operationKey: 'command.operation',
        });
    }

    /**
     * Parse raw command line arguments into positional args and flags
     */
    parseArgs(rawArgs: string[]): ParsedArgs {
        return this.observe.wrap('parseArgs', {}, () => {
            return parseArgs(rawArgs, this.flagMaps);
        }, (result: ParsedArgs) => ({ 'command.args.count': result.positional.length, 'command.flags': JSON.stringify(result.flags) }));
    }

    /**
     * Get a boolean flag value
     */
    getBooleanFlag(parsed: ParsedArgs, name: string): boolean {
        return this.observe.wrap('getFlag', {}, () => getBooleanFlag(parsed, name));
    }

    /**
     * Get a string flag value
     */
    getStringFlag(parsed: ParsedArgs, name: string): string | undefined {
        return this.observe.wrap('getFlag', {}, () => getStringFlag(parsed, name));
    }

    /**
     * Get a number flag value
     */
    getNumberFlag(parsed: ParsedArgs, name: string): number | undefined {
        return this.observe.wrap('getFlag', {}, () => getNumberFlag(parsed, name));
    }

    /**
     * Get a flag value with type inference
     */
    getFlag<T extends boolean | string | number>(parsed: ParsedArgs, name: string): T | undefined {
        return this.observe.wrap('getFlag', {}, () => getFlag<T>(parsed, name));
    }

    /**
     * Print result as JSON
     */
    printJson(data: unknown): void {
        printJson(data);
    }

    /**
     * Print result - respects --json flag if defined
     */
    printResult(parsed: ParsedArgs, data: unknown, defaultFormatter?: (data: unknown) => void): void {
        this.observe.wrap('printResult', {}, () => {
            printResult(parsed, data, defaultFormatter);
        });
    }

    /**
     * Print error with context
     */
    printError(message: string, error?: Error | unknown): void {
        printError(message, error, { debug: !!process.env.DEBUG });
    }

    /**
     * Print success message
     */
    printSuccess(message: string): void {
        printSuccess(message);
    }

    /**
     * Print warning message
     */
    printWarning(message: string): void {
        printWarning(message);
    }

    /**
     * Print info message
     */
    printInfo(message: string): void {
        printInfo(message);
    }

    /**
     * Validate positional arguments count
     */
    validatePositionalCount(parsed: ParsedArgs, min: number, max?: number): boolean {
        return validatePositionalCount(parsed, min, max, () => this.printUsage());
    }

    /**
     * Print usage/help
     */
    printUsage(): void {
        const aliases = this.options.aliases?.length ? ` (${this.options.aliases.join(', ')})` : '';
        console.log(`Usage: ${this.options.name}${aliases}`);
        if (this.options.description) {
            console.log(`\n${this.options.description}`);
        }
        if (this.options.usage) {
            console.log(`\n${this.options.usage}`);
        }
        if (this.options.flags && this.options.flags.length > 0) {
            console.log('\nFlags:');
            for (const flag of this.options.flags) {
                const alias = flag.alias ? `-${flag.alias}, ` : '    ';
                const type = flag.type === 'boolean' ? '' : ` <${flag.type}>`;
                const defaultStr = flag.default !== undefined ? ` (default: ${flag.default})` : '';
                console.log(`  ${alias}--${flag.name}${type}  ${flag.description}${defaultStr}`);
            }
        }
        if (this.options.examples && this.options.examples.length > 0) {
            console.log('\nExamples:');
            for (const example of this.options.examples) {
                console.log(`  ${example}`);
            }
        }
    }

    /**
     * Abstract execute method - must be implemented by subclasses
     */
    abstract execute(parsed: ParsedArgs, context: CommandContext): Promise<boolean>;

    /**
     * Factory method to create a command compatible with the existing registry
     */
    static create(options: CommandOptions & {
        execute: (this: BaseCommand, parsed: ParsedArgs, context: CommandContext) => Promise<boolean>;
        validate?: (args: string[]) => boolean;
    }) {
        // We'll create a subclass dynamically
        const commandInstance = new (class extends BaseCommand {
            async execute(parsed: ParsedArgs, context: CommandContext): Promise<boolean> {
                return options.execute.call(this, parsed, context);
            }
        })(options);

        // Return in the format expected by createCommand
        const result: {
            name: string;
            description: string;
            getDefaultConfig: () => Record<string, unknown>;
            validateConfig: () => { valid: boolean; errors: string[] };
            execute: (args: string[], context: CommandContext) => Promise<boolean>;
            validate: (args: string[]) => boolean;
            aliases?: string[];
            usage?: string;
        } = {
            name: options.name,
            description: options.description,
            getDefaultConfig: () => ({}),
            validateConfig: () => ({ valid: true, errors: [] }),
            execute: async (args: string[], context: CommandContext) => {
                try {
                    const parsed = commandInstance.parseArgs(args);
                    if (options.validate && !options.validate(args)) return true;
                    return commandInstance.execute(parsed, context);
                } catch (error) {
                    commandInstance.printError('Command failed', error);
                    return false;
                }
            },
            validate: options.validate ?? (() => true),
        };
        
        if (options.aliases && options.aliases.length > 0) {
            result.aliases = options.aliases;
        }
        if (options.usage) {
            result.usage = options.usage;
        }
        
        return result;
    }
}