import { type Note, type PrivacyLevel, type OntologyNode } from '../types/index.js';
import { type ScoredMatch } from '../matching/bidirectional.js';
import type { ShareAudience, ShareDecision, ShareRequest, DeliveryReceipt } from './share.js';

export interface NetworkStatus {
    connected: boolean;
    details?: string | undefined;
    lastSeen?: number | undefined;
}

export interface EventEnvelope {
    protocolVersion: number;
    kind: number;
    tags: string[][];
    content: string;
    created_at: number;
    id: string;
    pubkey: string;
    sig: string;
}

export interface NetworkProvider {
    id: string;
    name: string;
    enabled: boolean;

    /**
     * Initialize the provider
     */
    initialize(): Promise<void>;

    /**
     * Get current provider status
     */
    getStatus(): NetworkStatus;

    /**
     * Decide whether this transport may send the requested share.
     * A fake transport cannot bypass this check.
     */
    canSend(note: Note, request: ShareRequest): ShareDecision;

    /**
     * Send a note over this network as the requested share.
     * Non-public audiences never send the body in plaintext.
     */
    sendShare(note: Note, request: ShareRequest): Promise<DeliveryReceipt>;

    /**
     * Discover potential matches for a note on this network
     */
    discoverMatches(note: Note, ontology: OntologyNode[], privacyMode: PrivacyLevel): Promise<ScoredMatch[]>;

    /**
     * Check if provider is available in current environment
     */
    isSupported(): boolean;

    /**
     * Register an event listener
     */
    on(event: string, callback: (...args: any[]) => void): void;

    /**
     * Unregister an event listener
     */
    off(event: string, callback: (...args: any[]) => void): void;
}

export interface Transport {
    publish(envelope: EventEnvelope): Promise<string>;
    subscribe(filters: Filter[], onEvent: (envelope: EventEnvelope) => void): () => void;
    getStatus(): NetworkStatus;
}

export interface Filter {
    ids?: string[];
    authors?: string[];
    kinds?: number[];
    since?: number;
    until?: number;
    limit?: number;
    '#d'?: string[];
    [key: `#${string}`]: string[] | undefined;
}

export interface NetworkTransport {
    send(data: Uint8Array): Promise<void>;
    onData(callback: (data: Uint8Array, from: string) => void): void;
}

export interface NetworkRegistry {
    registerProvider(provider: NetworkProvider): void;
    getProvider(id: string): NetworkProvider | undefined;
    getAllProviders(): NetworkProvider[];
    getActiveProviders(): NetworkProvider[];
    /** The only publication entry point. */
    publish(note: Note, request: ShareRequest): Promise<DeliveryReceipt[]>;
}
