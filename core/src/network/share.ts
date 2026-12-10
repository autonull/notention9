import { sha256 } from '@noble/hashes/sha2.js';
import type { Note } from '../types/index.js';
import { bytesToHex } from '../utils/encoding.js';

export type ShareAudience = 'public' | 'recipient' | 'network';
export type ShareEnvelopeKind = 'public' | 'sealed' | 'discovery';

export interface ShareRequest {
    noteId: string;
    audience: ShareAudience;
    purpose: string;
    fields: string[];
    transport: string;
    recipient?: string | undefined;
    expiresAt?: string | undefined;
    /** Caller already obtained explicit user confirmation for this share (e.g. a review modal); transports must not re-prompt silently. */
    confirmed?: boolean | undefined;
}

export interface DisclosureField {
    key: string;
    operator: string;
    /** Empty for sealed and discovery envelopes. */
    values: string[];
}

export interface ShareDisclosure {
    audience: ShareAudience;
    envelope: ShareEnvelopeKind;
    body: string | null;
    fields: DisclosureField[];
    omitted: string[];
    contentHash: string;
    expiresAt?: string;
}

export interface ShareDecision {
    allowed: boolean;
    reason: string;
    disclosure: ShareDisclosure;
    requiresConfirmation: boolean;
}

export interface DeliveryReceipt {
    transport: string;
    audience: ShareAudience;
    eventId?: string;
    expiresAt?: string;
    /** The transport sent less than the disclosure asked for. */
    truncated: boolean;
    /** Delivery failed and the transport queued the payload for retry. */
    queued: boolean;
    error?: string;
}

export interface CreateShareOptions {
    audience: ShareAudience;
    transport: string;
    purpose?: string | undefined;
    fields?: string[] | undefined;
    recipient?: string | undefined;
    expiresAt?: string | undefined;
    confirmed?: boolean | undefined;
}

export function createShareRequest(note: Note, options: CreateShareOptions): ShareRequest {
    return {
        noteId: note.id,
        audience: options.audience,
        purpose: options.purpose ?? `Share note with ${options.audience}`,
        fields: options.fields ?? note.properties.map(p => p.key),
        transport: options.transport,
        ...(options.recipient ? {recipient: options.recipient} : {}),
        ...(options.expiresAt ? {expiresAt: options.expiresAt} : {}),
        ...(options.confirmed ? {confirmed: true} : {}),
    };
}

export function envelopeFor(audience: ShareAudience): ShareEnvelopeKind {
    switch (audience) {
        case 'public':
            return 'public';
        case 'recipient':
            return 'sealed';
        case 'network':
            return 'discovery';
        default:
            return 'discovery';
    }
}

/**
 * The scope a `network:transmit` grant must cover.
 * A recipient is addressed per transport; a network share is scoped to the transport only.
 */
export function requiredTransmitScope(request: ShareRequest): string {
    if (request.audience === 'recipient') {
        return `${request.transport}:${request.recipient ?? '*'}`;
    }
    return request.transport;
}

export function buildDisclosure(note: Note, request: ShareRequest): ShareDisclosure {
    const envelope = envelopeFor(request.audience);
    const selected = new Set(envelope === 'public' || envelope === 'sealed' ? request.fields : []);
    const includeValues = envelope === 'public';

    const fields = note.properties
        .filter(p => selected.has(p.key))
        .map(p => ({
            key: p.key,
            operator: p.operator,
            values: includeValues ? [...p.values] : [],
        }))
        .sort((a, b) => a.key.localeCompare(b.key));

    const omitted = [...new Set(
        note.properties.filter(p => !selected.has(p.key)).map(p => p.key)
    )].sort();

    const body = includeValues ? note.content : null;
    const hashedProperties = note.properties
        .filter(p => selected.has(p.key))
        .map(p => ({key: p.key, values: [...p.values]}))
        .sort((a, b) => a.key.localeCompare(b.key));

    const hashPayload = envelope === 'discovery'
        ? {audience: request.audience, noteId: note.id, expiresAt: request.expiresAt ?? null}
        : {
            audience: request.audience,
            body: body ?? '',
            fields: hashedProperties,
            expiresAt: request.expiresAt ?? null,
        };
    const contentHash = bytesToHex(sha256(new TextEncoder().encode(JSON.stringify(hashPayload))));

    return {
        audience: request.audience,
        envelope,
        body,
        fields,
        omitted,
        contentHash,
        ...(request.expiresAt ? {expiresAt: request.expiresAt} : {}),
    };
}
