/**
 * UISG CLI - Type Definitions
 * 
 * Shared types for the CLI command system.
 */

export interface CliFlags {
    [key: string]: string;
}

export interface ParsedArgs {
    flags: Map<string, string>;
    positionals: string[];
}

export interface CommandContext {
    flags: Map<string, string>;
    positionals: string[];
    root: string;
}

export interface CommandResult {
    exitCode: number;
    output?: string | undefined;
}

export type CommandHandler = (context: CommandContext) => Promise<number> | number;

export interface CommandDefinition {
    name: string;
    aliases?: string[] | undefined;
    description: string;
    usage?: string | undefined;
    handler: CommandHandler;
    subcommands?: Record<string, CommandDefinition> | undefined;
}

export interface GraphCache {
    graph: any | null;
    path: string | null;
    mtime: number;
}

export interface TestIdsCache {
    ids: Set<string> | null;
}