import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {generateSecretKey, getPublicKey} from 'nostr-tools/pure';
import {createNote} from '../../notes/notes.js';
import {PrivacyError} from '../../network/networkGate.js';
import {MeshtasticNetworkProvider} from '../../network/meshtastic/MeshtasticNetworkProvider.js';
import {NostrNetworkProvider} from '../../network/nostr/NostrNetworkProvider.js';
import {pool, publishNoteToNostr} from '../../network/nostr/nostr.js';
import {openShare} from '../../network/shareSeal.js';
import {createShareRequest} from '../../network/share.js';
import {bytesToHex} from '../../utils/encoding.js';
import type {NetworkTransport} from '../../network/types.js';

function createSigner() {
    const payloads: Array<{kind: number; tags: string[][]; content: string; created_at: number}> = [];
    return {
        payloads,
        signer: {
            signEvent: async (event: typeof payloads[number]) => {
                payloads.push(event);
                return {...event, id: `event-${payloads.length}`, pubkey: 'pubkey-hex', sig: 'sig'};
            },
        },
    };
}

describe('share privacy', () => {
    beforeEach(() => {
        vi.spyOn(pool, 'publish').mockReturnValue([Promise.resolve('ok')]);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('never puts a private body in a signed Nostr event', async () => {
        const {payloads, signer} = createSigner();
        const senderSecret = generateSecretKey();
        const senderPrivkey = bytesToHex(senderSecret);
        const senderPubkey = getPublicKey(senderSecret);
        const recipientSecret = generateSecretKey();
        const recipientPrivkey = bytesToHex(recipientSecret);
        const recipientPubkey = getPublicKey(recipientSecret);
        const note = createNote({
            title: 'Private need',
            content: 'secret budget is 500',
            privacy: 'private',
            properties: [{key: 'permission', operator: 'grant', values: ['network:transmit', `nostr:${recipientPubkey}`]}],
        });

        await publishNoteToNostr(note, senderPrivkey, undefined, async () => true, 'private', signer, {
            audience: 'recipient',
            recipient: recipientPubkey,
        });

        expect(JSON.stringify(payloads[0])).not.toContain('secret budget');
        expect(payloads[0].tags).toContainEqual(['p', recipientPubkey]);
        expect(note.privacy).toBe('private');

        const opened = openShare(payloads[0].content, {recipientPrivkey, senderPubkey});
        expect(opened.body).toBe('secret budget is 500');
    });

    it('keeps a public share body by explicit audience', async () => {
        const {payloads, signer} = createSigner();
        const note = createNote({content: 'public need', privacy: 'public'});

        await publishNoteToNostr(note, 'priv', undefined, undefined, 'public', signer, {audience: 'public'});

        expect(payloads[0].content).toBe('public need');
    });

    it('blocks a private Meshtastic send without a transmit grant', async () => {
        const send = vi.fn().mockResolvedValue(undefined);
        const transport: NetworkTransport = {send, onData: vi.fn()};
        const provider = new MeshtasticNetworkProvider({enabled: true, transport});
        const note = createNote({content: 'secret body', privacy: 'private'});

        await expect(provider.sendShare(note, createShareRequest(note, {audience: 'recipient', transport: 'meshtastic'}))).rejects.toBeInstanceOf(PrivacyError);
        expect(send).not.toHaveBeenCalled();
    });

    it('sends no Meshtastic body for a non-public audience', async () => {
        const send = vi.fn().mockResolvedValue(undefined);
        const transport: NetworkTransport = {send, onData: vi.fn()};
        const provider = new MeshtasticNetworkProvider({enabled: true, transport});
        const note = createNote({
            content: 'secret mesh body',
            privacy: 'private',
            properties: [{key: 'permission', operator: 'grant', values: ['network:transmit', 'meshtastic']}],
        });

        await provider.sendShare(note, createShareRequest(note, {audience: 'network', transport: 'meshtastic'}));

        expect(send).toHaveBeenCalledTimes(1);
        expect(Buffer.from(send.mock.calls[0][0]).toString('utf8')).not.toContain('secret mesh body');
    });

    it('queues a failed Nostr delivery in the existing Outbox', async () => {
        vi.spyOn(pool, 'publish').mockReturnValue([Promise.reject(new Error('relay offline'))]);
        const senderSecret = generateSecretKey();
        const provider = new NostrNetworkProvider({
            privkey: bytesToHex(senderSecret),
            relays: ['wss://relay.example'],
            enabled: true,
        });
        const note = createNote({content: 'need', privacy: 'public'});

        const receipt = await provider.sendShare(note, createShareRequest(note, {audience: 'public', transport: 'nostr'}));

        expect(receipt.queued).toBe(true);
        expect(receipt.error).toContain('relay offline');
        expect(await (provider as unknown as { outbox: { getAll(): Promise<Array<{ envelope: { id: string } }>> } }).outbox.getAll())
            .toContainEqual(expect.objectContaining({envelope: expect.objectContaining({id: receipt.eventId})}));
    });
});
