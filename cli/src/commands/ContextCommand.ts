import { BaseCommand, type CommandContext, type ParsedArgs } from './command.js';
import { CliClient } from '../client.js';
import { log, withSpinner } from '../utils.js';
import chalk from 'chalk';

export const OpenCommand = BaseCommand.create({
    name: '/open',
    description: 'Set active context to a note',
    usage: '/open <note_id>',
    execute: async function(this: BaseCommand, parsed: ParsedArgs, context: CommandContext) {
        const noteId = parsed.positional[0];
        if (!noteId) {
            this.printError('Note ID required');
            this.printUsage();
            return false;
        }

        try {
            const result = await withSpinner(`Fetching note '${noteId}'...`, () => context.cli.callTool('read_notes', { query: noteId }));
            const content = (result as any).content;
            const notes = JSON.parse((content[0] as any).text);

            const note = notes.find((n: any) => n.id === noteId);

            if (note) {
                context.session!.setActiveContext({ id: note.id, title: note.title });
                log.success(`Context set to: ${chalk.bold(note.title)}`);
            } else {
                log.warn(`Note '${noteId}' not found.`);
            }
        } catch (e: unknown) {
            this.printError("Failed to open note", e);
        }
        return true;
    }
});

export const CloseCommand = BaseCommand.create({
    name: '/close',
    description: 'Clear active context',
    usage: '/close',
    execute: async (_parsed: ParsedArgs, context: CommandContext) => {
        context.session!.setActiveContext(null);
        log.success("Context closed.");
        return true;
    }
});