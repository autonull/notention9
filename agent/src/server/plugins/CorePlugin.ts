import { z } from 'zod';
import { randomUUID } from 'crypto';
import { type Note, PropertyExtractor, getTextFromHtml, type OntologyNode, type Property, OntologyService } from '@notention/core';
import { PersistenceService } from '../../persistence.js';
import { Capabilities } from '../../core/Capabilities.js';
import { BasePlugin } from '../BasePlugin.js';
import { noteCreateSchema, noteUpdateSchema, noteDeleteSchema, notesSearchSchema, notesReadSchema, capabilitiesSchema } from '../../schemas/index.js';

export class CorePlugin extends BasePlugin {
    name = 'core';
    version = '1.0.0';

    private ontology: OntologyNode[] = [];

    protected async registerTools(): Promise<void> {
        await this.loadOntology();
        this.registerNoteManagementTools();
        this.registerSystemCapabilityTools();
    }

    private registerNoteManagementTools(): void {
        this.registerTool({
            name: 'create_note',
            description: 'Create a new note',
            schema: noteCreateSchema,
            sideEffect: 'write',
            handler: async ({ title, content, tags, properties }) => {
                let finalProperties: Property[] = (properties as any) ?? [];

                await this.extractProperties(content, finalProperties);

                const note = this.createNote(title, content, tags, finalProperties);
                await PersistenceService.saveNoteSafe(note);
                return `Note created with ID: ${note.id}`;
            }
        });

        this.registerTool({
            name: 'update_note',
            description: 'Update an existing note',
            schema: noteUpdateSchema,
            sideEffect: 'write',
            handler: async ({ id, title, content, tags, properties }) => {
                const notes = await PersistenceService.getNotesSafe();
                const existingNote = notes.find(n => n.id === id);

                if (!existingNote) throw new Error(`Note with ID ${id} not found`);

                const updatedNote: Note = {
                    ...existingNote,
                    ...(title !== undefined && { title }),
                    ...(content !== undefined && { content }),
                    ...(tags !== undefined && { tags }),
                    ...(properties !== undefined && { properties: properties as any }),
                    updatedAt: new Date().toISOString()
                };

                await PersistenceService.saveNoteSafe(updatedNote);
                return `Note updated with ID: ${id}`;
            }
        });

        this.registerConsequentialTool({
            name: 'delete_note',
            description: 'Delete a note by ID',
            schema: noteDeleteSchema,
            handler: async ({ id }) => {
                await PersistenceService.deleteNoteSafe(id);
                return `Note deleted with ID: ${id}`;
            }
        });

        this.registerReadTool({
            name: 'search_notes',
            description: 'Search notes by query and/or tags',
            schema: notesSearchSchema,
            handler: async ({ query, tags }) => {
                return PersistenceService.searchNotesSafe(query || '', tags);
            }
        });

        this.registerReadTool({
            name: 'read_notes',
            description: 'Read all notes with pagination',
            schema: notesReadSchema,
            handler: async ({ limit, offset }) => {
                const notes = await PersistenceService.getNotesSafe();
                return notes.slice(offset, offset + limit);
            }
        });
    }

    private registerSystemCapabilityTools(): void {
        this.registerSyncTool({
            name: 'get_capabilities',
            description: 'Get system capabilities',
            schema: capabilitiesSchema,
            handler: () => {
                const caps = Capabilities.getInstance();
                return {
                    browser: caps.isEnabled('browser'),
                    files: caps.isEnabled('files'),
                    api: caps.isEnabled('api')
                };
            }
        });
    }

    private async extractProperties(content: string, finalProperties: Property[]): Promise<void> {
        if (this.ontology.length === 0) await this.loadOntology();

        const extractor = new PropertyExtractor(this.ontology);
        const extracted = await extractor.extractFromText(getTextFromHtml(content));
        if (extracted.length > 0) {
            finalProperties.push(...extracted);
        }
    }

    private createNote(
        title: string,
        content: string,
        tags: string[] | undefined,
        properties: Property[]
    ): Note {
        return {
            id: randomUUID(),
            title,
            content,
            tags: tags ?? [],
            properties,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            source: { type: 'user', identifier: 'cli', timestamp: Date.now() },
            privacy: 'private',
            priority: 1.0
        };
    }

    private async loadOntology(): Promise<void> {
        const service = OntologyService.createStandard();
        this.ontology = service.getAllNodes();
    }
}
