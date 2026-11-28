/**
 * UISG CLI - Command Registry
 * 
 * Central registry for all CLI commands. Each command is a module that exports a handler function.
 */

import type { CommandDefinition, CommandHandler, ParsedArgs } from './cliTypes.js';

// ============================================================================
// Command Registry
// ============================================================================

const commands = new Map<string, CommandDefinition>();

/** Register a command */
export function registerCommand(def: CommandDefinition): void {
    commands.set(def.name, def);
    if (def.aliases) {
        for (const alias of def.aliases) {
            commands.set(alias, def);
        }
    }
}

/** Get a command by name */
export function getCommand(name: string): CommandDefinition | undefined {
    return commands.get(name);
}

/** Get all commands */
export function getAllCommands(): CommandDefinition[] {
    return Array.from(new Set(commands.values()));
}

/** Execute a command */
export async function executeCommand(
    commandName: string, 
    parsed: ParsedArgs, 
    root: string
): Promise<number> {
    const cmd = getCommand(commandName);
    if (!cmd) {
        return -1; // Unknown command
    }
    
    const context = { flags: parsed.flags, positionals: parsed.positionals, root };
    return await cmd.handler(context);
}

/** Get usage string for all commands */
export function getUsage(): string {
    const cmds = getAllCommands();
    const maxNameLength = Math.max(...cmds.map(c => c.name.length));
    
    const lines = ['Usage: pnpm uisg <command> [args]', '', 'Commands:'];
    
    for (const cmd of cmds) {
        const aliases = cmd.aliases ? ` (${cmd.aliases.join(', ')})` : '';
        const padding = ' '.repeat(maxNameLength - cmd.name.length + 2);
        lines.push(`  ${cmd.name}${aliases}${padding}${cmd.description}`);
    }
    
    lines.push('');
    lines.push('Run "pnpm uisg <command> --help" for more information on a command.');
    
    return lines.join('\n');
}