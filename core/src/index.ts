export * from './types/index.js';

// Domain barrels
export * from './notes/index.js';
export * from './matching/index.js';
export * from './ontology/index.js';
export * from './network/index.js';
export * from './routing/index.js';
export * from './skills/index.js';
export * from './extraction/index.js';
export * from './constants/index.js';
export * from './tracing/index.js';
export * from './prompts/index.js';
export * from './policy/index.js';
export * from './identity/index.js';
export { DEFAULT_ONTOLOGY } from './ontology/ontology.default.js';
export { OntologyService } from './ontology/ontologyService.js';

// Utils
export * from './utils/index.js';
export * from './utils/PluginSystem.js';
export * from './utils/cliOutput.js';

export * from './patternRecognition/index.js';
export * from './security/index.js';
export * from './config/index.js';
export * from './templates/index.js';
export * from './export/index.js';
export * from './storage/index.js';
// Telemetry: explicit exports to avoid duplicates
// Runtime classes/functions only - types moved to type-only section below
export { 
    Ledger, 
    logEvent, 
    queryLedger, 
    getRunEvents, 
    exportRun, 
    pruneLedger,
    getLedger,
    logMatchAccepted,
    logMatchWithdrawn,
    logMatchRejected
} from './telemetry/ledger.js';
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
    resetRevisionDriverRegistry
} from './telemetry/revisionDriver.js';
export { 
    Journal, 
    getJournal, 
    resetJournal, 
    recordFriction, 
    getFrictionSignals, 
    generateFrictionDigest,
    getFrictionCounts
} from './telemetry/journal.js';
export { 
    SyncHealthMonitor, 
    getSyncHealthMonitor, 
    resetSyncHealthMonitor,
    type SyncHealthConfig,
    type QueueDepthSample,
    type FlushResultSample,
    type RelayLatencySample,
    type SyncHealthSnapshot
} from './telemetry/syncHealth.js';
export {
    MatchDigestPipeline,
    generateMatchDigest,
    generateJsonMatchDigest,
    generateMatchDigestFromStore,
    generateJsonMatchDigestFromStore,
    type MatchDigestEvent,
    type MatchDigestAggregate,
    type MatchDigestSignal,
    type MatchDigestConfig,
    DEFAULT_MATCH_DIGEST_CONFIG,
    createMatchDigestConfig,
    isInQuietHours,
    getMatchDigestConfig,
    setMatchDigestConfig,
    recordMatchEvent,
    getMatchEvents,
    recordNewMatch,
    recordPendingAction,
    recordMatchAccepted,
    recordMatchDismissed,
    recordActionCompleted,
} from './telemetry/matchDigest.js';
export { 
    LLMTelemetry,
    getLLMTelemetry,
    resetLLMTelemetryForTesting,
    recordLLMCall,
    type LLMCallEvent,
    type LLMMode,
    type LLMTelemetryConfig,
    type LLMAggregatedStats,
    type LLMTelemetryReport,
} from './telemetry/llmTelemetry.js';
export * from './fixtures/index.js';
export * from './feedback/index.js';

// Type-only exports for types that are not runtime values
export type { 
    DurationBucket, 
    EvidenceClass, 
    FrictionEvent, 
    FrictionAggregate, 
    FrictionSignal, 
    JournalConfig, 
    FrictionKind 
} from './telemetry/frictionUtils.js';
export type { 
    LedgerEvent, 
    LedgerEventType, 
    LedgerPayload, 
    RunConfig, 
    RunSummary, 
    VerdictDetail, 
    ResolutionReason 
} from './telemetry/types.js';
export type { 
    Revision, 
    StrategyArtifact, 
    RevisionStatus, 
    RevisionStoreConfig 
} from './telemetry/revisionStore.js';
export type { 
    RevisionDriverConfig,
    RevisionSearchQuery 
} from './telemetry/revisionDriver.js';

// New extensibility modules
export * from './suggestions/index.js';
// test-utils is deliberately NOT re-exported here: it imports vitest, and this
// barrel is the entry point of the shipped bundle. Test helpers stay behind the
// dedicated '@notention/core/test-utils' subpath export.
export * from './validation/index.js';
export * from './help/index.js';
export {
    IS_DEV,
    IS_PROD,
    IS_TEST,
    getNotentionProjectRoot,
    getOptimizeDir,
    SEMANTIC_NOTE_KIND,
    NOTE_STATUS,
    EMERGENT_NODE_ID,
    EMERGENT_NODE_LABEL,
    DATE_PROPERTY_KEYS,
    SUGGESTION_THRESHOLD,
    ISODATE_REGEX,
    GEO_REGEX,
    RANGE_REGEX,
    NUMERIC_OPS,
    DATE_OPS,
    GEO_OPS,
    getCanonical,
    getCanonicalSync,
    SYMBOL_TO_OP,
    COMMON_WORDS,
    REGEX,
    SYMBOLIC_REGEXES,
    DAILY_PROMPTS,
    SEAM_ROLES,
    resolveSeamId,
    getSeamIdsForRole,
    UI_CONSTANTS,
    isMac,
    MOD_LABEL,
    ALT_LABEL,
    modShortcut,
    loadLoopConfigSchema,
    validateLoopConfig,
    FEATURES,
} from './config.js';
export type {
    LoopConfigSchema,
} from './config.js';
export * from './events/index.js';

// UI exports
export * from './ui/index.js';

// Optimizer exports
export * from './optimizer/index.js';

// Schemas exports
export * from './schemas/index.js';

// Nostr-specific (keep separate for optional dependency)
export * from './network/nostr/nostr.js';
export * from './network/nostr/privacy.js';
export * from './network/nostr/discovery.js';
export * from './network/nostr/relay.js';
export * from './network/nostr/relayHealth.js';
export * as nostrRelayHealth from './network/nostr/relayHealth.js';
export * from './network/nostr/syncProtocol.js';
export * from './network/nostr/relayDiscovery.js';
export {
    PROTOCOL_VERSION,
    encodeEventToCBOR,
    decodeEventFromCBOR,
    computeNoteID,
    computeNoteIDFromSerialized,
    signEvent,
    verifyEventSignature,
    getPublicKeyFromSecret,
    generatePrivateKey,
    serializeEventForSigning,
    isValidEvent,
    verifiedSymbol,
} from './network/nostr/protocol.js';

export {
    CommitmentLifecycle,
    createCommitmentNote,
    getCommitmentLifecycle,
    resetCommitmentLifecycle,
    type CommitmentEvent,
    type CommitmentLifecycleConfig,
    type CommitmentState,
    type CommitmentTransition,
} from './eval/commitmentLifecycle.js';
