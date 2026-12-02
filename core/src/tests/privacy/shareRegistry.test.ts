import {describe, expect, it, vi} from 'vitest';
import {createNote} from '../../notes/notes.js';
import {PrivacyError} from '../../network/networkGate.js';
import {networkRegistry} from '../../network/registry.js';
import {createShareRequest, type DeliveryReceipt} from '../../network/share.js';
import type {NetworkProvider} from '../../network/types.js';

function fakeProvider(id: string, allowed: boolean): NetworkProvider {
    return {
        id,
        name: id,
        enabled: true,
        initialize: vi.fn(async () => undefined),
        getStatus: () => ({connected: true}),
        canSend: vi.fn(() => ({
            allowed,
            reason: allowed ? 'granted' : 'denied by policy',
            requiresConfirmation: false,
            disclosure: {
                audience: 'recipient',
                envelope: 'sealed',
                body: null,
                fields: [],
                omitted: [],
                contentHash: 'hash',
            },
        })),
        sendShare: vi.fn(async () => ({
            transport: id,
            audience: 'recipient',
            eventId: 'event-1',
            truncated: false,
            queued: false,
        } satisfies DeliveryReceipt)),
        discoverMatches: vi.fn(async () => []),
        isSupported: () => true,
        on: vi.fn(),
        off: vi.fn(),
    };
}

const requestFor = (transport: string) => {
    const note = createNote({content: 'need'});
    return {
        note,
        request: createShareRequest(note, {audience: 'recipient', transport, recipient: 'alice'}),
    };
};

describe('NetworkRegistry.publish', () => {
    it('does not call a provider whose canSend denies the share', async () => {
        const provider = fakeProvider('test-denied', false);
        networkRegistry.registerProvider(provider);
        const {note, request} = requestFor('test-denied');

        await expect(networkRegistry.publish(note, request)).rejects.toBeInstanceOf(PrivacyError);
        expect(provider.sendShare).not.toHaveBeenCalled();
    });

    it('returns a delivery receipt from a permitted provider', async () => {
        const provider = fakeProvider('test-allowed', true);
        networkRegistry.registerProvider(provider);
        const {note, request} = requestFor('test-allowed');

        const receipts = await networkRegistry.publish(note, request);

        expect(provider.sendShare).toHaveBeenCalledTimes(1);
        expect(receipts[0].eventId).toBe('event-1');
        expect(receipts[0].queued).toBe(false);
    });
});
