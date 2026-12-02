import type {CommitmentTransition, MatchAction, MatchState, Note, NoteStatus} from '@notention/core';

export type FollowThroughAction = 'accept' | 'decline' | 'complete' | 'withdraw';

export interface FollowThrough {
    label: string;
    receipt: MatchAction;
    status: NoteStatus;
    trigger: CommitmentTransition['trigger'];
    done: string;
}

export const FOLLOW_THROUGH: Record<FollowThroughAction, FollowThrough> = {
    accept: {label: 'Accept', receipt: 'accept', status: 'committed', trigger: 'user_committed', done: 'Response accepted.'},
    decline: {label: 'Decline', receipt: 'cancel', status: 'cancelled', trigger: 'user_cancelled', done: 'Response declined.'},
    complete: {label: 'Complete', receipt: 'complete', status: 'done', trigger: 'completed', done: 'Response completed.'},
    withdraw: {label: 'Withdraw', receipt: 'withdraw', status: 'withdrawn', trigger: 'user_withdrawn', done: 'Response withdrawn.'},
};

const ACTIONS_BY_STATE: Partial<Record<MatchState, FollowThroughAction[]>> = {
    matched: ['accept', 'decline', 'withdraw'],
    responded: ['accept', 'decline', 'withdraw'],
    accepted: ['complete', 'decline'],
};

export function followThroughActions(state?: MatchState): FollowThroughAction[] {
    return state ? ACTIONS_BY_STATE[state] ?? [] : [];
}

export function responseNoteFor(notes: Note[], requestNoteId: string, offerNoteId: string): Note | undefined {
    return notes.find(candidate =>
        candidate.properties.some(property => property.key === 'requestId' && property.values.includes(requestNoteId)) &&
        candidate.properties.some(property => property.key === 'offerId' && property.values.includes(offerNoteId))
    );
}
