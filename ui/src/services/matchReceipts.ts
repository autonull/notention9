import {
    buildReceiptChain,
    createMatchId,
    createReceipt,
    deriveNoteMatchStates,
    projectMatchState,
    type MatchAction,
    type NoteStatus,
    type ReceiptChain,
    type SignedReceiptEvent,
} from '@notention/core';

const STORAGE_KEY = 'notention-match-receipts';

type Store = Record<string, SignedReceiptEvent[]>;
let memoryStore: Store = {};

const storageAvailable = () => typeof localStorage !== 'undefined';

function read(): Store {
    if (!storageAvailable()) return memoryStore;
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Store;
    } catch {
        return {};
    }
}

function write(store: Store): void {
    memoryStore = store;
    if (storageAvailable()) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    }
}

export interface ReceiptRecord {
    chain: ReceiptChain;
    status: NoteStatus;
}

export interface TimelineEntry {
    matchId: string;
    action: string;
    timestamp: number;
}

/** The receipt chain is the durable state; this is the one local projection. */
export function projectReceiptChain(chain: ReceiptChain): NoteStatus {
    const state = deriveNoteMatchStates([chain]).get(chain.matchId) ?? chain.currentState;
    return projectMatchState(state);
}

export function appendReceipt(
    action: MatchAction,
    requestNoteId: string,
    offerNoteId: string,
    actorPrivkey: string,
    metadata?: Record<string, unknown>,
): ReceiptRecord {
    const matchId = createMatchId(requestNoteId, offerNoteId);
    const store = read();
    const events = store[matchId] ?? [];
    const previousEventId = events.at(-1)?.id;
    const event = createReceipt(action, requestNoteId, matchId, actorPrivkey, undefined, previousEventId, metadata);

    store[matchId] = [...events, event];
    write(store);

    const chain = buildReceiptChain(store[matchId]);
    return {chain, status: projectReceiptChain(chain)};
}

export function receiptChainFor(requestNoteId: string, offerNoteId: string): ReceiptChain | null {
    const events = read()[createMatchId(requestNoteId, offerNoteId)];
    return events?.length ? buildReceiptChain(events) : null;
}

/** Most recent first. */
export function receiptTimelineFor(noteId: string): TimelineEntry[] {
    return Object.entries(read())
        .flatMap(([matchId, events]) => [...events].reverse()
            .filter(event => event.tags.some(tag => tag[0] === 'note' && tag[1] === noteId))
            .map(event => ({
                matchId,
                action: event.tags.find(tag => tag[0] === 'action')?.[1] ?? 'unknown',
                timestamp: event.created_at * 1000,
            })));
}

export function clearReceipts(): void {
    memoryStore = {};
    if (storageAvailable()) localStorage.removeItem(STORAGE_KEY);
}
