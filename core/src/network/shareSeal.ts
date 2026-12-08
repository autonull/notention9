import {getConversationKey, decrypt, encrypt} from 'nostr-tools/nip44';
import {hexToBytes} from '../utils/encoding.js';
import type {Note} from '../types/index.js';
import type {ShareAudience, ShareDisclosure, ShareEnvelopeKind} from './share.js';

export const SHARE_SEAL_VERSION = 1;
export const SHARE_SEAL_PREFIX = 'share:v1:';

export interface SealedSharePayload {
    body: string;
    fields: Array<{key: string; values: string[]}>;
}

export interface SealOptions {
    senderPrivkey: string;
    recipientPubkey?: string | undefined;
    expiresAt?: string | undefined;
}

export interface OpenOptions {
    recipientPrivkey: string;
    senderPubkey: string;
}

interface SealedEnvelope {
    v: number;
    audience: ShareAudience;
    envelope: ShareEnvelopeKind;
    hash: string;
    expiresAt?: string | undefined;
    payload?: string | undefined;
}

const parseExpiry = (expiresAt?: string): number | null => {
    if (!expiresAt) return null;
    const expiry = Date.parse(expiresAt);
    return Number.isNaN(expiry) ? null : expiry;
};

function assertNotExpired(expiresAt?: string): void {
    const expiry = parseExpiry(expiresAt);
    if (expiry !== null && Date.now() >= expiry) {
        throw new Error(`Share expired at ${expiresAt}`);
    }
}

/**
 * Seal a disclosure into event content.
 * Public shares keep the body; recipient shares are NIP-44 encrypted to the
 * recipient; discovery shares publish only the content hash.
 */
export function sealShare(note: Note, disclosure: ShareDisclosure, options: SealOptions): string {
    assertNotExpired(disclosure.expiresAt);

    if (disclosure.envelope === 'public') {
        return note.content;
    }

    const envelope: SealedEnvelope = {
        v: SHARE_SEAL_VERSION,
        audience: disclosure.audience,
        envelope: disclosure.envelope,
        hash: disclosure.contentHash,
        ...(disclosure.expiresAt ? {expiresAt: disclosure.expiresAt} : {}),
    };

    if (disclosure.envelope === 'discovery') {
        return `${SHARE_SEAL_PREFIX}${JSON.stringify(envelope)}`;
    }

    if (!options.recipientPubkey) {
        throw new Error('A recipient share requires a recipient public key');
    }

    const selected = new Set(disclosure.fields.map(field => field.key));
    const payload: SealedSharePayload = {
        body: note.content,
        fields: note.properties
            .filter(property => selected.has(property.key))
            .map(property => ({key: property.key, values: [...property.values]})),
    };
    const conversationKey = getConversationKey(hexToBytes(options.senderPrivkey), options.recipientPubkey);

    return `${SHARE_SEAL_PREFIX}${JSON.stringify({...envelope, payload: encrypt(JSON.stringify(payload), conversationKey)})}`;
}

/**
 * Open sealed event content. Public bodies pass through unchanged; discovery
 * returns a hash only; recipient shares decrypt with NIP-44.
 */
export function openShare(content: string, options?: OpenOptions): {
    envelope: ShareEnvelopeKind;
    body: string | null;
    hash?: string | undefined;
    expiresAt?: string | undefined;
    fields?: Array<{key: string; values: string[]}> | undefined;
} {
    if (!content.startsWith(SHARE_SEAL_PREFIX)) {
        return {envelope: 'public', body: content};
    }

    const envelope = JSON.parse(content.slice(SHARE_SEAL_PREFIX.length)) as SealedEnvelope;

    if (envelope.v !== SHARE_SEAL_VERSION) {
        throw new Error(`Unsupported share envelope version: ${envelope.v}`);
    }

    assertNotExpired(envelope.expiresAt);

    if (envelope.envelope === 'discovery') {
        return {envelope: 'discovery', body: null, hash: envelope.hash, expiresAt: envelope.expiresAt};
    }

    if (!envelope.payload) {
        throw new Error('Sealed share has no payload');
    }
    if (!options) {
        throw new Error('A recipient share requires a private key to open');
    }

    const conversationKey = getConversationKey(hexToBytes(options.recipientPrivkey), options.senderPubkey);
    const payload = JSON.parse(decrypt(envelope.payload, conversationKey)) as SealedSharePayload;

    return {
        envelope: 'sealed',
        body: payload.body,
        hash: envelope.hash,
        expiresAt: envelope.expiresAt,
        fields: payload.fields,
    };
}
