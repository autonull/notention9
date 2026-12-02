import {beforeEach, describe, expect, it} from 'vitest';
import {generateSecretKey} from 'nostr-tools';
import {appendReceipt, clearReceipts, projectReceiptChain, receiptChainFor, receiptTimelineFor} from '../../services/matchReceipts';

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

    it('projects every follow-through action', () => {
        const matched = appendReceipt('respond', requestNoteId, offerNoteId, actorPrivkey).chain;
        const accepted = appendReceipt('accept', requestNoteId, offerNoteId, actorPrivkey).chain;
        const completed = appendReceipt('complete', requestNoteId, offerNoteId, actorPrivkey).chain;

        expect(projectReceiptChain(matched)).toBe('matched');
        expect(projectReceiptChain(accepted)).toBe('committed');
        expect(projectReceiptChain(completed)).toBe('done');
        expect(projectReceiptChain(appendReceipt('cancel', 'request-2', 'offer-2', actorPrivkey).chain)).toBe('cancelled');
    });

    it('lists the timeline for the request note, newest first', () => {
        appendReceipt('respond', requestNoteId, offerNoteId, actorPrivkey);
        appendReceipt('accept', requestNoteId, offerNoteId, actorPrivkey);

        const timeline = receiptTimelineFor(requestNoteId);

        expect(timeline.map(entry => entry.action)).toEqual(['accept', 'respond']);
    });
});
