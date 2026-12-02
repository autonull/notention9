import {beforeEach, describe, expect, it} from 'vitest';
import {generateSecretKey} from 'nostr-tools';
import {appendReceipt, clearReceipts, receiptChainFor, receiptTimelineFor} from '../../services/matchReceipts';

const actorPrivkey = Buffer.from(generateSecretKey()).toString('hex');
const requestNoteId = 'request-1';
const offerNoteId = 'offer-1';

describe('matchReceipts', () => {
    beforeEach(() => clearReceipts());

    it('records a respond receipt and projects the request status', () => {
        const {chain, status} = appendReceipt('respond', requestNoteId, offerNoteId, actorPrivkey);

        expect(status).toBe('matched');
        expect(chain.currentState).toBe('responded');
        expect(chain.isValid).toBe(true);
    });

    it('returns the stored chain for a match', () => {
        appendReceipt('respond', requestNoteId, offerNoteId, actorPrivkey);

        const chain = receiptChainFor(requestNoteId, offerNoteId);

        expect(chain?.currentState).toBe('responded');
    });

    it('appends a withdrawal and projects the withdrawn status', () => {
        appendReceipt('respond', requestNoteId, offerNoteId, actorPrivkey);
        const {status} = appendReceipt('withdraw', requestNoteId, offerNoteId, actorPrivkey);

        expect(status).toBe('withdrawn');
    });

    it('lists the timeline for the request note, newest first', () => {
        appendReceipt('respond', requestNoteId, offerNoteId, actorPrivkey);
        appendReceipt('accept', requestNoteId, offerNoteId, actorPrivkey);

        const timeline = receiptTimelineFor(requestNoteId);

        expect(timeline.map(entry => entry.action)).toEqual(['accept', 'respond']);
    });
});
