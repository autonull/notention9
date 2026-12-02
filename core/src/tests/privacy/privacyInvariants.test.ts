import {describe, expect, it} from 'vitest';
import {generateSecretKey, getPublicKey} from 'nostr-tools/pure';
import {NetworkGate} from '../../network/networkGate.js';
import {buildDisclosure, createShareRequest} from '../../network/share.js';
import {sealShare} from '../../network/shareSeal.js';
import {createNote} from '../../notes/notes.js';
import type {Note} from '../../types/index.js';
import type {ShareAudience} from '../../network/share.js';
import {bytesToHex} from '../../utils/encoding.js';

const BODY = 'PRIVATE-BODY-DO-NOT-LEAK';
const TITLE = 'PRIVATE-TITLE-DO-NOT-LEAK';
const VALUE = 'PRIVATE-VALUE-DO-NOT-LEAK';
const SENTINELS = [BODY, TITLE, VALUE];

const recipientSecret = generateSecretKey();
const recipientPrivkey = bytesToHex(recipientSecret);
const recipientPubkey = getPublicKey(recipientSecret);
const senderSecret = generateSecretKey();
const senderPrivkey = bytesToHex(senderSecret);

const privateNote = (): Note => createNote({
    title: TITLE,
    content: BODY,
    privacy: 'private',
    properties: [
        {key: 'budget', operator: 'is', values: [VALUE]},
        {key: 'permission', operator: 'grant', values: ['network:transmit', `nostr:${recipientPubkey}`]},
    ],
});

const audiences: ShareAudience[] = ['recipient', 'network'];
const transports = ['nostr', 'meshtastic'];

describe('privacy invariants', () => {
    for (const audience of audiences) {
        for (const transport of transports) {
            it(`seals ${audience} ${transport} shares and does not mutate the note`, () => {
                const note = privateNote();
                const before = JSON.stringify(note);
                const request = createShareRequest(note, {
                    audience,
                    transport,
                    recipient: recipientPubkey,
                    fields: ['budget'],
                });

                const decision = new NetworkGate().decideShare(note, request);
                const sealed = sealShare(note, decision.disclosure, {
                    senderPrivkey,
                    recipientPubkey,
                });
                const serialized = `${JSON.stringify(decision.disclosure)}${sealed}`;

                expect(JSON.stringify(note)).toBe(before);
                expect(decision.disclosure.body).toBeNull();
                expect(decision.disclosure.fields.every(field => field.values.length === 0)).toBe(true);
                for (const sentinel of SENTINELS) {
                    expect(serialized).not.toContain(sentinel);
                }
            });
        }
    }

    it('keeps the body only for an explicit public audience', () => {
        const note = privateNote();
        const request = createShareRequest(note, {audience: 'public', transport: 'nostr'});
        const disclosure = buildDisclosure(note, request);

        expect(disclosure.body).toBe(BODY);
        expect(disclosure.fields.some(field => field.values.includes(VALUE))).toBe(true);
    });
});
