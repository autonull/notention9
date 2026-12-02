/**
 * Node.js entry point for @notention/core
 * Includes all modules including Node.js-only eval and telemetry
 */

export * from './index.js';

// Eval & Telemetry
export * from './eval/caseManifest.js';
export * from './eval/verdict.js';
export * from './eval/quality.js';
// Ledger exports (Node-specific functions only - types already re-exported from index.js)
export { 
    Ledger, 
    logEvent, 
    queryLedger, 
    getRunEvents, 
    exportRun, 
    pruneLedger,
    getLedger
} from './telemetry/ledger.js';
export type {LedgerEvent, LedgerEventType, LedgerPayload} from './telemetry/ledger.js';
// RevisionStore exports (Node-specific functions only - types already re-exported from index.js)
export { 
    RevisionStore, 
    getRevisionStore, 
    resetRevisionStore 
} from './telemetry/revisionStore.js';
export { 
    JSONLRevisionDriver, 
    InMemoryRevisionDriver, 
    SQLiteRevisionDriver, 
    revisionDriverRegistry,
    getRevisionDriverRegistry,
    resetRevisionDriverRegistry,
    type RevisionDriver,
    type RevisionDriverConfig,
    type RevisionSearchQuery
} from './telemetry/revisionDriver.js';