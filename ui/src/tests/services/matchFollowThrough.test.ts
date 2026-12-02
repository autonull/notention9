import {describe, expect, it} from 'vitest';
import {createNote} from '@notention/core';
import {followThroughActions, responseNoteFor} from '../../services/matchFollowThrough';

describe('matchFollowThrough', () => {
    it('offers decisions only for live receipt states', () => {
        expect(followThroughActions('responded')).toEqual(['accept', 'decline', 'withdraw']);
        expect(followThroughActions('accepted')).toEqual(['complete', 'decline']);
        expect(followThroughActions('withdrawn')).toEqual([]);
        expect(followThroughActions(undefined)).toEqual([]);
    });

    it('finds the response note for a request and offer pair', () => {
        const response = createNote({
            id: 'response-1',
            properties: [
                {key: 'requestId', operator: 'is', values: ['request-1'], role: 'fact'},
                {key: 'offerId', operator: 'is', values: ['offer-1'], role: 'fact'},
            ],
        });
        const other = createNote({id: 'response-2'});

        expect(responseNoteFor([other, response], 'request-1', 'offer-1')?.id).toBe('response-1');
        expect(responseNoteFor([other], 'request-1', 'offer-1')).toBeUndefined();
    });
});
