/**
 * Shared Flag Parsing Utilities
 * 
 * Consolidates flag parsing logic used by BaseCommand and BaseCliHandler.
 * Single source of truth for CLI argument parsing.
 */

export interface FlagDefinition {
    name: string;
    alias?: string;
    type: 'boolean' | 'string' | 'number';
    description: string;
    default?: boolean | string | number | undefined;
}

export interface ParsedArgs {
    positional: string[];
    flags: Record<string, boolean | string | number>;
}

export interface FlagMaps {
    flagMap: Map<string, { type: 'boolean' | 'string' | 'number'; default?: boolean | string | number | undefined }>;
    aliasMap: Map<string, string>;
}

export function buildFlagMaps(flagDefinitions: FlagDefinition[]): FlagMaps {
    const flagMap = new Map<string, { type: 'boolean' | 'string' | 'number'; default?: boolean | string | number | undefined }>();
    const aliasMap = new Map<string, string>();

    for (const flag of flagDefinitions) {
        flagMap.set(flag.name, { type: flag.type, default: flag.default });
        if (flag.alias) {
            aliasMap.set(flag.alias, flag.name);
        }
    }

    return { flagMap, aliasMap };
}

export function parseArgs(rawArgs: string[], { flagMap, aliasMap }: FlagMaps): ParsedArgs {
    const positional: string[] = [];
    const flags: Record<string, boolean | string | number> = {};

    for (let i = 0; i < rawArgs.length; i++) {
        const arg = rawArgs[i]!;

        if (arg.startsWith('--')) {
            const flagName = arg.slice(2);
            const flagDef = flagMap.get(flagName);
            if (!flagDef) {
                // Unknown flag - treat as positional
                positional.push(arg);
                continue;
            }

            if (flagDef.type === 'boolean') {
                flags[flagName] = true;
            } else if (i + 1 < rawArgs.length && !rawArgs[i + 1]!.startsWith('-')) {
                const value = rawArgs[++i]!;
                flags[flagName] = parseFlagValue(value, flagDef.type);
            } else if (flagDef.default !== undefined) {
                flags[flagName] = flagDef.default;
            } else {
                throw new Error(`Flag --${flagName} requires a value`);
            }
        } else if (arg.startsWith('-') && arg.length === 2) {
            // Short flag
            const alias = arg.charAt(1);
            const flagName = aliasMap.get(alias);
            if (!flagName) {
                positional.push(arg);
                continue;
            }
            const flagDef = flagMap.get(flagName)!;
            if (flagDef.type === 'boolean') {
                flags[flagName] = true;
            } else if (i + 1 < rawArgs.length && !rawArgs[i + 1]!.startsWith('-')) {
                const value = rawArgs[++i]!;
                flags[flagName] = parseFlagValue(value, flagDef.type);
            } else if (flagDef.default !== undefined) {
                flags[flagName] = flagDef.default;
            } else {
                throw new Error(`Flag -${alias} (--${flagName}) requires a value`);
            }
        } else {
            positional.push(arg);
        }
    }

    // Apply defaults for boolean flags not explicitly set
    for (const [name, def] of flagMap) {
        if (def.type === 'boolean' && !(name in flags)) {
            flags[name] = def.default ?? false;
        }
    }

    return { positional, flags };
}

function parseFlagValue(value: string, type: 'string' | 'number'): string | number {
    if (type === 'number') {
        const num = Number(value);
        if (isNaN(num)) {
            throw new Error(`Expected number, got: ${value}`);
        }
        return num;
    }
    return value;
}

export function getBooleanFlag(parsed: ParsedArgs, name: string): boolean {
    return (parsed.flags[name] as boolean) ?? false;
}

export function getStringFlag(parsed: ParsedArgs, name: string): string | undefined {
    const value = parsed.flags[name];
    if (value === undefined) return undefined;
    return String(value);
}

export function getNumberFlag(parsed: ParsedArgs, name: string): number | undefined {
    const value = parsed.flags[name];
    if (value === undefined) return undefined;
    return Number(value);
}

export function getFlag<T extends boolean | string | number>(parsed: ParsedArgs, name: string): T | undefined {
    return parsed.flags[name] as T | undefined;
}