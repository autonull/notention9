import {describe, expect, it} from 'vitest';
import {generateSecretKey, getPublicKey} from 'nostr-tools';
import {createNote, openShare, sealShare} from '@notention/core';
import {buildResponseShare} from '../../services/matchResponseShare';

const hex = (key: Uint8Array) => Buffer.from(key).toString('hex');
const recipientPrivkey = generateSecretKey();
const recipientPubkey = getPublicKey(recipientPrivkey);
const senderKey = generateSecretKey();
const senderPrivkey = hex(senderKey);
const senderPubkey = getPublicKey(senderKey);

describe('matchResponseShare', () => {
    const response = createNote({
        id: 'response-1',
        title: 'Re: Need a React developer',
        content: '<p>I can help this week.</p>',
        properties: [
            {key: 'requestId', operator: 'is', values: ['request-1'], role: 'fact'},
            {key: 'offerId', operator: 'is', values: ['offer-1'], role: 'fact'},
            {key: 'matchScore', operator: 'is', values: ['0.90'], role: 'fact'},
        ],
    });

    it('seals the body for the match author and omits the capability grant', () => {
        const {note, request, disclosure} = buildResponseShare(response, recipientPubkey, 'Respond to this match');

        expect(request.audience).toBe('recipient');
        expect(request.recipient).toBe(recipientPubkey);
        expect(disclosure.envelope).toBe('sealed');
        expect(disclosure.body).toBeNull();
        expect(disclosure.omitted).toContain('permission');
        expect(disclosure.fields.find(field => field.key === 'requestId')?.values).toEqual([]);

        const sealed = sealShare(note, disclosure, {senderPrivkey, recipientPubkey});
        const opened = openShare(sealed, {recipientPrivkey: hex(recipientPrivkey), senderPubkey});

        expect(opened.envelope).toBe('sealed');
        expect(opened.body).toContain('I can help this week.');
        expect(opened.fields?.find(field => field.key === 'requestId')?.values).toEqual(['request-1']);
        expect(sealed).not.toContain('I can help this week.');
    });
});
