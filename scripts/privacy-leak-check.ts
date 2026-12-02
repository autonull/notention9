#!/usr/bin/env node
/**
 * Build sample shares for every non-public audience and transport. Fail if any
 * body, title, or selected value appears in plaintext. Print only the violating
 * field and audience; never print the payload.
 */
import {generateSecretKey, getPublicKey} from 'nostr-tools/pure';
import {NetworkGate} from '../core/src/network/networkGate.js';
import {buildDisclosure, createShareRequest, type ShareAudience} from '../core/src/network/share.js';
import {sealShare} from '../core/src/network/shareSeal.js';
import {createNote} from '../core/src/notes/notes.js';
import {bytesToHex} from '../core/src/utils/encoding.js';

const BODY = 'PRIVATE-BODY-DO-NOT-LEAK';
const TITLE = 'PRIVATE-TITLE-DO-NOT-LEAK';
const VALUE = 'PRIVATE-VALUE-DO-NOT-LEAK';
const FIELDS = [
    {name: 'body', sentinel: BODY},
    {name: 'title', sentinel: TITLE},
    {name: 'selected value', sentinel: VALUE},
];

const recipientSecret = generateSecretKey();
const recipientPubkey = getPublicKey(recipientSecret);
const senderPrivkey = bytesToHex(generateSecretKey());
const audiences: ShareAudience[] = ['recipient', 'network'];
const transports = ['nostr', 'meshtastic'];

let failures = 0;
let checks = 0;

for (const audience of audiences) {
    for (const transport of transports) {
        const note = createNote({
            title: TITLE,
            content: BODY,
            privacy: 'private',
            properties: [
                {key: 'budget', operator: 'is', values: [VALUE]},
                {key: 'permission', operator: 'grant', values: ['network:transmit', `nostr:${recipientPubkey}`]},
            ],
        });
        const request = createShareRequest(note, {
            audience,
            transport,
            recipient: recipientPubkey,
            fields: ['budget'],
        });
        const disclosure = buildDisclosure(note, request);
        const sealed = sealShare(note, disclosure, {senderPrivkey, recipientPubkey});
        const serialized = `${JSON.stringify(disclosure)}${sealed}`;

        for (const field of FIELDS) {
            checks++;
            if (serialized.includes(field.sentinel)) {
                failures++;
                console.error(`leak audience=${audience} transport=${transport} field=${field.name}`);
            }
        }
    }
}

if (failures > 0) {
    console.error(`privacy leak check failed: ${failures} of ${checks} sentinels leaked`);
    process.exit(1);
}

console.log(`privacy leak check passed: ${checks} sentinels stayed sealed`);
