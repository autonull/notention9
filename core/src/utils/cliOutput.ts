/**
 * Shared CLI Output Utilities
 * 
 * Consolidates common console output patterns used by BaseCommand and BaseCliHandler.
 * Eliminates duplication of printError, printSuccess, printWarning, printInfo, printJson.
 */

export interface CliOutputOptions {
    /** Enable debug output (shows stack traces) */
    debug?: boolean;
}

/**
 * Print result as JSON
 */
export function printJson(data: unknown): void {
    console.log(JSON.stringify(data, null, 2));
}

/**
 * Print error with context
 */
export function printError(message: string, error?: Error | unknown, options?: CliOutputOptions): void {
    console.error(`❌ ${message}`);
    if (error instanceof Error) {
        console.error(`   ${error.message}`);
        if (error.stack && (options?.debug || process.env.DEBUG)) {
            console.error(error.stack);
        }
    } else if (error) {
        console.error(`   ${String(error)}`);
    }
}

/**
 * Print success message
 */
export function printSuccess(message: string): void {
    console.log(`✅ ${message}`);
}

/**
 * Print warning message
 */
export function printWarning(message: string): void {
    console.warn(`⚠️  ${message}`);
}

/**
 * Print info message
 */
export function printInfo(message: string): void {
    console.log(`ℹ️  ${message}`);
}

/**
 * Print result - respects --json flag if defined in parsed args
 */
export function printResult(
    parsed: { flags: Record<string, unknown> },
    data: unknown,
    defaultFormatter?: (data: unknown) => void
): void {
    const isJson = (parsed.flags['json'] as boolean) ?? false;
    if (isJson) {
        printJson(data);
    } else if (defaultFormatter) {
        defaultFormatter(data);
    } else {
        printJson(data);
    }
}

/**
 * Validate positional arguments count
 */
export function validatePositionalCount(
    parsed: { positional: string[] },
    min: number,
    max?: number,
    printUsage?: () => void
): boolean {
    if (parsed.positional.length < min) {
        printError(`Expected at least ${min} positional argument(s), got ${parsed.positional.length}`);
        printUsage?.();
        return false;
    }
    if (max !== undefined && parsed.positional.length > max) {
        printError(`Expected at most ${max} positional argument(s), got ${parsed.positional.length}`);
        printUsage?.();
        return false;
    }
    return true;
}

// Re-export flag parsing utilities
export { getBooleanFlag, getStringFlag, getNumberFlag, getFlag } from './flagParsing.js';