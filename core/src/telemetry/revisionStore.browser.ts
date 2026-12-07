/**
 * Browser-safe stub for revisionStore
 * RevisionStore is Node.js only (file system)
 */

import type { Revision, StrategyArtifact, RevisionStatus, RevisionStoreConfig } from '../schemas/sharedTypes.js';

export type { Revision, StrategyArtifact, RevisionStatus, RevisionStoreConfig };

export class RevisionStore {
    constructor() {
        throw new Error('RevisionStore is only available in Node.js');
    }

    async init(): Promise<never> {
        throw new Error('RevisionStore.init is only available in Node.js');
    }

    async create(): Promise<never> {
        throw new Error('RevisionStore.create is only available in Node.js');
    }

    async get(): Promise<never> {
        throw new Error('RevisionStore.get is only available in Node.js');
    }

    async getBySeam(): Promise<never> {
        throw new Error('RevisionStore.getBySeam is only available in Node.js');
    }

    async getByStatus(): Promise<never> {
        throw new Error('RevisionStore.getByStatus is only available in Node.js');
    }

    async getActive(): Promise<never> {
        throw new Error('RevisionStore.getActive is only available in Node.js');
    }

    async updateStatus(): Promise<never> {
        throw new Error('RevisionStore.updateStatus is only available in Node.js');
    }

    async activate(): Promise<never> {
        throw new Error('RevisionStore.activate is only available in Node.js');
    }

    async requestConsent(): Promise<never> {
        throw new Error('RevisionStore.requestConsent is only available in Node.js');
    }

    async grantConsent(): Promise<never> {
        throw new Error('RevisionStore.grantConsent is only available in Node.js');
    }

    async denyConsent(): Promise<never> {
        throw new Error('RevisionStore.denyConsent is only available in Node.js');
    }

    async linkEvaluation(): Promise<never> {
        throw new Error('RevisionStore.linkEvaluation is only available in Node.js');
    }

    async search(): Promise<never> {
        throw new Error('RevisionStore.search is only available in Node.js');
    }

    async count(): Promise<never> {
        throw new Error('RevisionStore.count is only available in Node.js');
    }
}

export function getRevisionStore(): never {
    throw new Error('getRevisionStore is only available in Node.js');
}

export function resetRevisionStore(): never {
    throw new Error('resetRevisionStore is only available in Node.js');
}