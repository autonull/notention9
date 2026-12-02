import {describe, expect, it} from 'vitest';
import {
    buildReceiptChain,
    createMatchId,
    createReceipt,
    deriveChainState,
    projectMatchState,
    type MatchAction,
    type MatchState,
} from '../matching/matchProtocol.js';
import {createNote} from '../notes/notes.js';
import {getCommitmentLifecycle, resetCommitmentLifecycle} from '../eval/commitmentLifecycle.js';
import type {Note} from '../types/index.js';

const actorPrivkey = '0000000000000000000000000000000000000000000000000000000000000001';
const noteId = 'request-1';
const matchId = createMatchId(noteId, 'offer-1');

const sequences: Record<Exclude<MatchState, 'draft'>, MatchAction[]> = {
    published: ['publish'],
    matched: ['publish', 'match'],
    responded: ['publish', 'respond'],
    accepted: ['publish', 'respond', 'accept'],
    completed: ['publish', 'respond', 'accept', 'complete'],
    withdrawn: ['publish', 'withdraw'],
    cancelled: ['publish', 'cancel'],
};

function chainFor(actions: MatchAction[]) {
    let previousEventId: string | undefined;
    const events = actions.map(action => {
        const event = createReceipt(action, noteId, matchId, actorPrivkey, undefined, previousEventId);
        previousEventId = event.id;
        return event;
    });
    return buildReceiptChain(events);
}

const driveLifecycle = (state: MatchState): Note => {
    resetCommitmentLifecycle();
    const lifecycle = getCommitmentLifecycle();
    let note = createNote({
        id: noteId,
        status: 'open',
        deadline: new Date(Date.now() + 86_400_000).toISOString(),
    });

    if (state === 'draft' || state === 'published') return note;

    note = lifecycle.transition(note, 'matched', 'match_found');
    if (state === 'accepted' || state === 'completed') {
        note = lifecycle.transition(note, 'committed', 'user_committed');
    }
    if (state === 'completed') {
        note = lifecycle.transition(note, 'done', 'completed');
    }
    if (state === 'withdrawn') {
        note = lifecycle.transition(note, 'withdrawn', 'user_withdrawn');
    }
    if (state === 'cancelled') {
        note = lifecycle.transition(note, 'cancelled', 'user_cancelled');
    }

    return note;
};

describe('match projection agreement', () => {
    it.each(Object.keys(sequences) as Array<Exclude<MatchState, 'draft'>>)(
        'projects %s onto the lifecycle status',
        state => {
            const chain = chainFor(sequences[state]);

            expect(chain.currentState).toBe(state);
            expect(chain.isValid).toBe(true);
            expect(driveLifecycle(state).status).toBe(projectMatchState(deriveChainState(chain)));
        }
    );

    it('projects an unpublished chain as open', () => {
        const chain = buildReceiptChain([]);

        expect(chain.currentState).toBe('draft');
        expect(projectMatchState(deriveChainState(chain))).toBe('open');
        expect(driveLifecycle('draft').status).toBe('open');
    });

    it('rejects a broken chain reference', () => {
        const publish = createReceipt('publish', noteId, matchId, actorPrivkey);
        const respond = createReceipt('respond', noteId, matchId, actorPrivkey, undefined, 'unknown-event');

        const chain = buildReceiptChain([publish, respond]);

        expect(chain.isValid).toBe(false);
        expect(chain.errors.some(error => error.includes('Missing chain reference'))).toBe(true);
    });

    it('rejects an invalid action', () => {
        expect(() => createReceipt('teleport' as MatchAction, noteId, matchId, actorPrivkey))
            .toThrow('Invalid match action');
    });
});
