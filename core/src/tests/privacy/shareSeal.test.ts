import {describe, expect, it} from 'vitest';
import {generateSecretKey, getPublicKey} from 'nostr-tools/pure';
import {createNote} from '../../notes/notes.js';
import {bytesToHex} from '../../utils/encoding.js';
import {buildDisclosure, createShareRequest} from '../../network/share.js';
import {openShare, sealShare} from '../../network/shareSeal.js';

const senderSecret = generateSecretKey();
const senderPrivkey = bytesToHex(senderSecret);
const senderPubkey = getPublicKey(senderSecret);
const recipientSecret = generateSecretKey();
const recipientPrivkey = bytesToHex(recipientSecret);
const recipientPubkey = getPublicKey(recipientSecret);
const otherSecret = generateSecretKey();
const otherPrivkey = bytesToHex(otherSecret);

const privateNote = () => createNote({
    title: 'Private need',
    content: 'secret body',
    privacy: 'private',
    properties: [
        {key: 'budget', operator: 'is', values: ['500']},
        {key: 'location', operator: 'is', values: ['Berlin']},
    ],
});

const disclosureFor = (audience: 'public' | 'recipient' | 'network', expiresAt?: string) => {
    const note = privateNote();
    const request = createShareRequest(note, {
        audience,
        transport: 'nostr',
        recipient: audience === 'recipient' ? recipientPubkey : undefined,
        expiresAt,
    });
    return {note, disclosure: buildDisclosure(note, request)};
};

describe('share sealing', () => {
    it('encrypts a recipient share so only the recipient can open it', () => {
        const {note, disclosure} = disclosureFor('recipient');
        const sealed = sealShare(note, disclosure, {senderPrivkey, recipientPubkey});

        expect(sealed).not.toContain('secret body');
        expect(sealed).not.toContain('500');

        const opened = openShare(sealed, {recipientPrivkey, senderPubkey});
        expect(opened.envelope).toBe('sealed');
        expect(opened.body).toBe('secret body');
        expect(opened.fields).toContainEqual({key: 'budget', values: ['500']});
    });

    it('rejects a wrong recipient key', () => {
        const {note, disclosure} = disclosureFor('recipient');
        const sealed = sealShare(note, disclosure, {senderPrivkey, recipientPubkey});

        expect(() => openShare(sealed, {recipientPrivkey: otherPrivkey, senderPubkey})).toThrow();
    });

    it('rejects an expired envelope', () => {
        const {note, disclosure} = disclosureFor('recipient', new Date(Date.now() - 1000).toISOString());

        expect(() => sealShare(note, disclosure, {senderPrivkey, recipientPubkey})).toThrow('expired');
    });

    it('publishes only a hash for a discovery share', () => {
        const {note, disclosure} = disclosureFor('network');
        const sealed = sealShare(note, disclosure, {senderPrivkey});

        expect(sealed).not.toContain('secret body');
        const opened = openShare(sealed);
        expect(opened.envelope).toBe('discovery');
        expect(opened.body).toBeNull();
        expect(opened.hash).toBe(disclosure.contentHash);
    });

    it('keeps the body for a public share', () => {
        const note = createNote({content: 'public body', privacy: 'public'});
        const request = createShareRequest(note, {audience: 'public', transport: 'nostr'});
        const sealed = sealShare(note, buildDisclosure(note, request), {senderPrivkey});

        expect(openShare(sealed).body).toBe('public body');
    });
});
