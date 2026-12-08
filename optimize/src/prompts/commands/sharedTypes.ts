/**
 * Shared types for Prompts CLI commands
 */

export interface Flags extends Map<string, string> {
    get(key: string): string | undefined;
    set(key: string, value: string): this;
    has(key: string): boolean;
}

export interface ParsedArgs {
    flags: Flags;
    positionals: string[];
}

export function parseArgs(argv: string[]): ParsedArgs {
    const flags = new Map<string, string>() as Flags;
    const positionals: string[] = [];
    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === undefined) continue;
        if (!arg.startsWith('--')) {
            positionals.push(arg);
            continue;
        }
        const raw = arg.slice(2);
        const equals = raw.indexOf('=');
        if (equals >= 0) {
            flags.set(raw.slice(0, equals), raw.slice(equals + 1));
            continue;
        }
        const next = argv[i + 1];
        if (next && !next.startsWith('--')) {
            flags.set(raw, next);
            i++;
        } else {
            flags.set(raw, 'true');
        }
    }
    return { flags, positionals };
}

export interface CommandDefinition {
    name: string;
    description: string;
    usage?: string | undefined;
    options?: string[] | undefined;
    run: (flags: Flags, positionals: string[], dry: boolean, json: boolean) => Promise<number>;
}

export const COMMANDS: CommandDefinition[] = [];