import { z } from 'zod';
import { BasePlugin } from '../BasePlugin.js';
import { PersistenceService } from '../../persistence.js';
import { type Note, type Property } from '@notention/core';
import { batchDeleteSchema, batchUpdateSchema } from '../../schemas/index.js';

export class BatchPlugin extends BasePlugin {
    name = 'batch';
    version = '1.0.0';

    protected async registerTools(): Promise<void> {
        this.registerConsequentialTool({
            name: 'batch_delete_notes',
            description: 'Delete multiple notes by ID',
            schema: batchDeleteSchema,
            handler: async ({ ids }) => {
                const results = await this.executeBatch(ids, async (id) => {
                    await PersistenceService.deleteNoteSafe(id);
                }, 'delete');

                return {
                    deletedCount: results.successCount,
                    errors: results.errors.length > 0 ? results.errors : undefined,
                    message: `Deleted ${results.successCount} notes.`
                };
            }
        });

        this.registerTool({
            name: 'batch_update_notes',
            description: 'Update multiple notes with the same changes',
            schema: batchUpdateSchema,
            handler: async ({ ids, updates }) => {
                const results = await this.executeBatch(ids, async (id) => {
                    const note = await PersistenceService.getNoteSafe(id);
                    if (!note) throw new Error(`Note ${id} not found`);

                    this.applyUpdates(note, updates);
                    await PersistenceService.saveNoteSafe(note);
                }, 'update');

                return {
                    updatedCount: results.successCount,
                    errors: results.errors.length > 0 ? results.errors : undefined,
                    message: `Updated ${results.successCount} notes.`
                };
            }
        });
    }

    private async executeBatch(
        ids: string[],
        operation: (id: string) => Promise<void>,
        operationName: string
    ): Promise<{ successCount: number; errors: string[] }> {
        let successCount = 0;
        const errors: string[] = [];

        for (const id of ids) {
            try {
                await operation(id);
                successCount++;
            } catch {
                errors.push(`Failed to ${operationName} ${id}`);
            }
        }

        return { successCount, errors };
    }

    private applyUpdates(note: Note, updates: { tags?: string[]; priority?: number; status?: string }): void {
        if (updates.tags) {
            note.tags = [...new Set([...note.tags, ...updates.tags])];
        }
        if (updates.priority !== undefined) note.priority = updates.priority;

        if (updates.status) {
            note.properties = note.properties.filter(p => p.key !== 'status');
            note.properties.push({ key: 'status', operator: 'is', values: [updates.status] } as Property);
        }
    }
}
