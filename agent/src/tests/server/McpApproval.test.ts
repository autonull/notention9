import {describe, expect, it, vi} from 'vitest';
import {z} from 'zod';
import {ActionApprovalManager} from '@notention/core';
import {McpToolRegistry} from '../../server/McpToolRegistry.js';
import {ApprovalBroker} from '../../server/ApprovalBroker.js';

function createRegistry() {
    const broker = new ApprovalBroker(new ActionApprovalManager());
    const registry = new McpToolRegistry(broker);
    const handler = vi.fn().mockResolvedValue('deleted');
    registry.register('delete_note', {
        description: 'Delete a note',
        schema: z.object({id: z.string()}),
        handler,
        sideEffect: 'consequential',
        category: 'system:exec',
    });
    return {broker, registry, handler};
}

function parse(result: {content: Array<{text: string}>}): Record<string, unknown> {
    return JSON.parse(result.content[0].text);
}

describe('McpToolRegistry approval routing', () => {
    it('does not run a consequential tool before approval', async () => {
        const {registry, handler} = createRegistry();

        const result = await registry.execute('delete_note', {id: 'n1'});

        expect(handler).not.toHaveBeenCalled();
        expect(parse(result)).toMatchObject({status: 'pending', code: 'approval_required'});
    });

    it('runs a consequential tool with an approved request id', async () => {
        const {broker, registry, handler} = createRegistry();
        const first = await registry.execute('delete_note', {id: 'n1'});
        const requestId = parse(first).requestId as string;

        await broker.decide(requestId, 'approve');
        const result = await registry.execute('delete_note', {id: 'n1'}, {approvalId: requestId});

        expect(handler).toHaveBeenCalledWith({id: 'n1'});
        expect(result.isError).toBeUndefined();
    });

    it('returns a typed error for a denied request', async () => {
        const {broker, registry, handler} = createRegistry();
        const first = await registry.execute('delete_note', {id: 'n1'});
        const requestId = parse(first).requestId as string;

        await broker.decide(requestId, 'deny');
        const result = await registry.execute('delete_note', {id: 'n1'}, {approvalId: requestId});

        expect(handler).not.toHaveBeenCalled();
        expect(result.isError).toBe(true);
        expect(parse(result).code).toBe('approval_denied');
    });

    it('still runs read and write tools directly', async () => {
        const registry = new McpToolRegistry(new ApprovalBroker(new ActionApprovalManager()));
        registry.register('read_note', {
            description: 'Read',
            schema: z.object({id: z.string()}),
            handler: async ({id}) => `note ${id}`,
            sideEffect: 'read',
        });

        const result = await registry.execute('read_note', {id: 'n1'});
        expect(result.content[0].text).toBe('note n1');
    });
});
