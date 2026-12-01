import type { Note } from '../types/index.js';
import { CapabilityManager } from '../security/CapabilityManager.js';
import {
    buildDisclosure,
    requiredTransmitScope,
    type ShareDecision,
    type ShareRequest,
} from './share.js';

/**
 * Privacy error thrown when a share is denied by the share policy.
 */
export class PrivacyError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'PrivacyError';
    }
}

/**
 * NetworkGate decides whether a note may leave the device for an explicit audience.
 * It never changes note privacy; promotion to public is a separate operation.
 */
export class NetworkGate {
    private capabilityManager = new CapabilityManager();

    decideShare(note: Note, request: ShareRequest): ShareDecision {
        const disclosure = buildDisclosure(note, request);

        if (request.audience === 'public') {
            return {
                allowed: true,
                reason: 'Explicit public audience',
                disclosure,
                requiresConfirmation: note.privacy !== 'public',
            };
        }

        if (request.audience !== 'recipient' && request.audience !== 'network') {
            return {
                allowed: false,
                reason: `Unknown audience: ${String(request.audience)}`,
                disclosure,
                requiresConfirmation: false,
            };
        }

        const scope = requiredTransmitScope(request);
        const permissions = this.capabilityManager.extractPermissions(note.properties);
        const granted = this.capabilityManager.checkPermission('network:transmit', scope, permissions);

        return granted
            ? {
                allowed: true,
                reason: `network:transmit grant covers ${scope}`,
                disclosure,
                requiresConfirmation: true,
            }
            : {
                allowed: false,
                reason: `No network:transmit grant covers ${scope}`,
                disclosure,
                requiresConfirmation: false,
            };
    }
}
