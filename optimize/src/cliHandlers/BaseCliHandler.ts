/**
 * BaseCliHandler - Shared functionality for optimize CLI handlers
 * 
 * Provides:
 * - Common flag parsing (using shared flagParsing module)
 * - JSON output support
 * - Error handling with context
 * - Consistent return codes (0 = success, 1 = failure)
 * 
 * @example
 * ```typescript
 * export async function handleMyCommand(args: string[]): Promise<number> {
 *     const parsed = BaseCliHandler.parseArgs(args, {
 *         flags: [
 *             { name: 'verbose', type: 'boolean', description: 'Verbose output' },
 *             { name: 'output', type: 'string', description: 'Output file' }
 *         ]
 *     });
 *     
 *     const verbose = BaseCliHandler.getBooleanFlag(parsed, 'verbose');
 *     // ... implementation
 *     return BaseCliHandler.success();
 * }
 * ```
 */
import { buildFlagMaps, parseArgs, getBooleanFlag, getStringFlag, getNumberFlag, getFlag, type FlagDefinition, type ParsedArgs, type FlagMaps } from '@notention/core/utils/flagParsing';
import { printJson, printError, printSuccess, printWarning, printInfo, printResult, validatePositionalCount } from '@notention/core/utils/cliOutput.js';

export type { ParsedArgs, FlagDefinition, FlagMaps };

export class BaseCliHandler {
    /**
     * Parse command line arguments using shared flag parsing logic
     */
    static parseArgs(rawArgs: string[], flagDefinitions: FlagDefinition[]): ParsedArgs {
        const { flagMap, aliasMap } = buildFlagMaps(flagDefinitions);
        return parseArgs(rawArgs, { flagMap, aliasMap });
    }

    /**
     * Get a boolean flag value
     */
    static getBooleanFlag(parsed: ParsedArgs, name: string): boolean {
        return getBooleanFlag(parsed, name);
    }

    /**
     * Get a string flag value
     */
    static getStringFlag(parsed: ParsedArgs, name: string): string | undefined {
        return getStringFlag(parsed, name);
    }

    /**
     * Get a number flag value
     */
    static getNumberFlag(parsed: ParsedArgs, name: string): number | undefined {
        return getNumberFlag(parsed, name);
    }

    /**
     * Get a flag value with type inference
     */
    static getFlag<T extends boolean | string | number>(parsed: ParsedArgs, name: string): T | undefined {
        return getFlag<T>(parsed, name);
    }

    /**
     * Print result as JSON
     */
    static printJson(data: unknown): void {
        printJson(data);
    }

    /**
     * Print error with context
     */
    static printError(message: string, error?: Error | unknown): void {
        printError(message, error, { debug: !!process.env.DEBUG });
    }

    /**
     * Print success message
     */
    static printSuccess(message: string): void {
        printSuccess(message);
    }

    /**
     * Print warning message
     */
    static printWarning(message: string): void {
        printWarning(message);
    }

    /**
     * Print info message
     */
    static printInfo(message: string): void {
        printInfo(message);
    }

    /**
     * Print result - respects --json flag if defined
     */
    static printResult(parsed: ParsedArgs, data: unknown, defaultFormatter?: (data: unknown) => void): void {
        printResult(parsed, data, defaultFormatter);
    }

    /**
     * Validate positional arguments count
     */
    static validatePositionalCount(parsed: ParsedArgs, min: number, max?: number, printUsage?: () => void): boolean {
        return validatePositionalCount(parsed, min, max, printUsage);
    }

    /**
     * Return success exit code
     */
    static success(): number {
        return 0;
    }

    /**
     * Return failure exit code
     */
    static failure(message?: string, error?: Error | unknown): number {
        if (message) {
            this.printError(message, error);
        }
        return 1;
    }
}