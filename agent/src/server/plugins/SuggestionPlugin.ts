import { z } from 'zod';
import { BasePlugin } from '../BasePlugin.js';
import { SuggestionOrchestrator } from '@notention/core';
import { PersistenceService } from '../../persistence.js';
import { noteIdSchema, suggestionIdSchema } from '../../schemas/index.js';
import { logInfo, logDebug } from '@notention/core';

export class SuggestionPlugin extends BasePlugin {
    name = 'suggestions';
    version = '1.0.0';
    private orchestrator = SuggestionOrchestrator.getInstance();

    protected async registerTools(): Promise<void> {
        this.registerReadTool({
            name: 'get_note_suggestions',
            description: 'Get suggestions for a note',
            schema: noteIdSchema,
            handler: async ({ noteId }) => {
                const suggestions = this.orchestrator.getSuggestions(noteId);
                return { suggestions };
            }
        });

        this.registerTool({
            name: 'refresh_note_suggestions',
            description: 'Refresh suggestions for a note',
            schema: noteIdSchema,
            sideEffect: 'write',
            handler: async ({ noteId }) => {
                const notes = await PersistenceService.getNotesSafe();
                const note = notes.find(n => n.id === noteId);
                if (!note) throw new Error(`Note ${noteId} not found`);

                const result = await this.orchestrator.onNoteEdited(note);
                return { suggestions: result.suggestions, generationId: result.generationId };
            }
        });

        this.registerTool({
            name: 'apply_suggestion',
            description: 'Apply a suggestion to a note',
            schema: suggestionIdSchema,
            sideEffect: 'write',
            handler: async ({ suggestionId }) => {
                const applied = this.orchestrator.applySuggestion(suggestionId);
                if (!applied) throw new Error(`Suggestion ${suggestionId} not found or already applied`);

                return { success: true, suggestionId };
            }
        });

        this.registerTool({
            name: 'dismiss_suggestion',
            description: 'Dismiss a suggestion',
            schema: suggestionIdSchema,
            sideEffect: 'write',
            handler: async ({ suggestionId }) => {
                const dismissed = this.orchestrator.dismissSuggestion(suggestionId);
                if (!dismissed) throw new Error(`Suggestion ${suggestionId} not found`);

                return { success: true, suggestionId };
            }
        });

        this.registerTool({
            name: 'generate_suggestions_on_publish',
            description: 'Generate suggestions when a note is published',
            schema: noteIdSchema,
            sideEffect: 'write',
            handler: async ({ noteId }) => {
                const notes = await PersistenceService.getNotesSafe();
                const note = notes.find(n => n.id === noteId);
                if (!note) throw new Error(`Note ${noteId} not found`);

                const result = await this.orchestrator.onNotePublished(note);
                return { suggestions: result.suggestions, generationId: result.generationId };
            }
        });

        this.registerTool({
            name: 'generate_suggestions_on_match',
            description: 'Generate suggestions when a match arrives',
            schema: noteIdSchema,
            sideEffect: 'write',
            handler: async ({ noteId }) => {
                const notes = await PersistenceService.getNotesSafe();
                const note = notes.find(n => n.id === noteId);
                if (!note) throw new Error(`Note ${noteId} not found`);

                const result = await this.orchestrator.onMatchArrival(note);
                return { suggestions: result.suggestions, generationId: result.generationId };
            }
        });

        this.setupEventForwarding();
    }

    private setupEventForwarding(): void {
        this.orchestrator.onAll((event: any) => {
            logDebug('Suggestion event:', { type: event.type, noteId: event.noteId, generationId: event.generationId });
        });
    }
}
