import { z } from 'zod';

/**
 * Shared Zod schemas for agent MCP tools
 */

export const propertySchema = z.object({
    key: z.string(),
    operator: z.string(),
    values: z.array(z.string())
});

export const propertiesArraySchema = propertySchema.array().optional();

export const noteCreateSchema = z.object({
    title: z.string(),
    content: z.string(),
    tags: z.array(z.string()).optional(),
    properties: propertiesArraySchema
});

export const noteUpdateSchema = z.object({
    id: z.string(),
    title: z.string().optional(),
    content: z.string().optional(),
    tags: z.array(z.string()).optional(),
    properties: propertiesArraySchema
});

export const noteDeleteSchema = z.object({
    id: z.string()
});

export const notesSearchSchema = z.object({
    query: z.string().optional(),
    tags: z.array(z.string()).optional()
});

export const notesReadSchema = z.object({
    limit: z.number().optional().default(50),
    offset: z.number().optional().default(0)
});

export const capabilitiesSchema = z.object({});

export const noteIdSchema = z.object({
    noteId: z.string()
});

export const suggestionIdSchema = z.object({
    suggestionId: z.string()
});

export const batchDeleteSchema = z.object({
    ids: z.array(z.string())
});

export const batchUpdateSchema = z.object({
    ids: z.array(z.string()),
    updates: z.object({
        tags: z.array(z.string()).optional(),
        priority: z.number().optional(),
        status: z.string().optional()
    })
});

export type PropertyInput = z.infer<typeof propertySchema>;
export type NoteCreateInput = z.infer<typeof noteCreateSchema>;
export type NoteUpdateInput = z.infer<typeof noteUpdateSchema>;
export type NoteDeleteInput = z.infer<typeof noteDeleteSchema>;
export type NotesSearchInput = z.infer<typeof notesSearchSchema>;
export type NotesReadInput = z.infer<typeof notesReadSchema>;
export type NoteIdInput = z.infer<typeof noteIdSchema>;
export type SuggestionIdInput = z.infer<typeof suggestionIdSchema>;
export type BatchDeleteInput = z.infer<typeof batchDeleteSchema>;
export type BatchUpdateInput = z.infer<typeof batchUpdateSchema>;