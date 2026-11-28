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
import { buildFlagMaps, parseArgs, getBooleanFlag, getStringFlag, getNumberFlag, getFlag, type FlagDefinition, type ParsedArgs } from '@notention/core/utils/flagParsing';

export type { ParsedArgs, FlagDefinition };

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
        return (parsed.flags[name] as boolean) ?? false;
    }

    /**
     * Get a string flag value
     */
    static getStringFlag(parsed: ParsedArgs, name: string): string | undefined {
        const value = parsed.flags[name];
        if (value === undefined) return undefined;
        return String(value);
    }

    /**
     * Get a number flag value
     */
    static getNumberFlag(parsed: ParsedArgs, name: string): number | undefined {
        const value = parsed.flags[name];
        if (value === undefined) return undefined;
        return Number(value);
    }

    /**
     * Print result as JSON
     */
    static printJson(data: unknown): void {
        console.log(JSON.stringify(data, null, 2));
    }

    /**
     * Print error with context
     */
    static printError(message: string, error?: Error | unknown): void {
        console.error(`❌ ${message}`);
        if (error instanceof Error) {
            console.error(`   ${error.message}`);
            if (error.stack && process.env.DEBUG) {
                console.error(error.stack);
            }
        } else if (error) {
            console.error(`   ${String(error)}`);
        }
    }

    /**
     * Print success message
     */
    static printSuccess(message: string): void {
        console.log(`✅ ${message}`);
    }

    /**
     * Print warning message
     */
    static printWarning(message: string): void {
        console.warn(`⚠️  ${message}`);
    }

    /**
     * Print info message
     */
    static printInfo(message: string): void {
        console.log(`ℹ️  ${message}`);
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