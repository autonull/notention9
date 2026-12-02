import {
    createActionApprovalManager,
    getLedger,
    type ActionApprovalDecision,
    type ActionApprovalRequest,
    type ActionKind,
    type ActionApprovalManager,
    type CapabilityType,
    type EventStore,
    type LedgerEvent,
} from '@notention/core';

export interface ApprovalRequestInput {
    kind: ActionKind;
    scope: string;
    preview: string;
    capabilities: Array<{type: CapabilityType; scope: string}>;
    noteId?: string;
}

const ledgerEventStore: EventStore = {
    async init() {},
    async append(event): Promise<LedgerEvent> {
        return getLedger().append(event);
    },
    async query(options): Promise<LedgerEvent[]> {
        return getLedger().query(options as Parameters<ReturnType<typeof getLedger>['query']>[0]);
    },
    async getRunEvents(runId: string): Promise<LedgerEvent[]> {
        return getLedger().getRunEvents(runId);
    },
    async count(options = {}): Promise<number> {
        return getLedger().query(options as Parameters<ReturnType<typeof getLedger>['query']>[0]).length;
    },
    async prune(olderThan: string): Promise<number> {
        const days = Math.max(0, Math.ceil((Date.now() - new Date(olderThan).getTime()) / 86_400_000));
        return getLedger().prune(days);
    },
    async exportRun(runId: string): Promise<string> {
        return getLedger().exportRun(runId);
    },
    async close() {},
};

type Waiter = (decision: ActionApprovalDecision) => void;

export class ApprovalBroker {
    private manager: ActionApprovalManager;
    private waiters = new Map<string, Waiter>();
    private decisions = new Map<string, ActionApprovalDecision>();
    private listeners = new Set<(request: ActionApprovalRequest) => void>();

    constructor(manager: ActionApprovalManager = createActionApprovalManager(ledgerEventStore)) {
        this.manager = manager;
    }

    subscribe(listener: (request: ActionApprovalRequest) => void): () => void {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    async create(input: ApprovalRequestInput): Promise<ActionApprovalRequest> {
        const request = await this.manager.requestApproval(input);
        this.listeners.forEach(listener => listener(request));
        return request;
    }

    waitFor(requestId: string, timeoutMs = 5 * 60 * 1000): Promise<ActionApprovalDecision> {
        const decided = this.decisions.get(requestId);
        if (decided) return Promise.resolve(decided);

        return new Promise(resolve => {
            const timer = setTimeout(() => {
                this.waiters.delete(requestId);
                this.manager.cleanupExpired();
                resolve({
                    requestId,
                    decision: 'deny',
                    decidedAt: new Date().toISOString(),
                    reason: 'expired',
                });
            }, timeoutMs);

            this.waiters.set(requestId, decision => {
                clearTimeout(timer);
                this.waiters.delete(requestId);
                resolve(decision);
            });
        });
    }

    async decide(requestId: string, decision: 'approve' | 'deny', reason?: string): Promise<ActionApprovalDecision> {
        const resolved = decision === 'approve'
            ? await this.manager.approve(requestId, {reason})
            : await this.manager.deny(requestId, {reason});
        this.decisions.set(requestId, resolved);
        this.waiters.get(requestId)?.(resolved);
        return resolved;
    }

    getPending(): ActionApprovalRequest[] {
        return this.manager.getPendingRequests();
    }

    hasApproval(requestId: string): boolean {
        return this.decisions.get(requestId)?.decision === 'approve';
    }

    executeApproved<T>(requestId: string, executor: () => Promise<T>): Promise<{result: T; undo: () => Promise<void>}> {
        return this.manager.executeApproved(requestId, executor);
    }
}

export const approvalBroker = new ApprovalBroker();
