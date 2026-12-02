import type {Note, ShareDisclosure, ShareRequest} from '@notention/core';
import {buildDisclosure, createShareRequest} from '@notention/core';

export interface ResponseShare {
    note: Note;
    request: ShareRequest;
    disclosure: ShareDisclosure;
}

/** A response shares a sealed body with one match author, never a public note. */
export function buildResponseShare(response: Note, recipient: string, purpose: string): ResponseShare {
    const note: Note = {
        ...response,
        properties: [
            ...response.properties,
            {key: 'permission', operator: 'grant', values: ['network:transmit', `nostr:${recipient}`], role: 'marker'},
        ],
    };
    const request = createShareRequest(note, {
        audience: 'recipient',
        transport: 'nostr',
        recipient,
        purpose,
        fields: response.properties.map(property => property.key),
    });

    return {note, request, disclosure: buildDisclosure(note, request)};
}
