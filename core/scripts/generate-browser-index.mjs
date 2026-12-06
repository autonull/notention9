// Generate proper ESM re-export for @notention/core browser entry
// This script is run after the core build

import { writeFileSync } from 'fs';
import { resolve } from 'path';

const content = `// Proper ESM re-export for @notention/core main entry
// This file is generated - do not edit directly
// Only re-exports from actual entry points in browserEntries

// Domain barrels
export * from './notes/index.js';
export * from './notes/propertyExtractor/index.js';
export * from './matching/index.js';
export * from './ontology/index.js';
export * from './network/index.js';
export * from './skills/index.js';
export * from './extraction/index.js';
export * from './constants/index.js';
export * from './constants/seams.js';
export * from './tracing/index.js';
export * from './prompts/index.js';
export * from './policy/index.js';
export * from './export/index.js';

// Utils
export * from './utils/index.js';
export * from './utils/html.js';
export * from './utils/PluginSystem.js';
export * from './utils/cliOutput.js';
export * from './utils/nostrQuery.js';

// Fixtures
export * from './fixtures/index.js';

// Pattern recognition
export * from './patternRecognition/index.js';

// Nostr
export * from './network/nostr/nostr.js';
export * from './network/nostr/privacy.js';
export * from './network/nostr/discovery.js';
export * from './network/nostr/relay.js';
export * from './network/nostr/protocol.js';

// Export
export * from './export/index.js';

// Config
export * from './config.js';
export * from './config/NoteBasedConfig.js';
export * from './config/settingsSchema.js';

// Storage
export * from './storage/Storage.js';
export * from './storage/recovery.js';
export * from './storage/workspaceEncryption.js';
export * from './storage/autoBackup.js';

// Templates
export * from './templates/index.js';

// Feedback
export * from './feedback/index.js';

// Security
export * from './security/index.js';

// Eval
export * from './eval/commitmentLifecycle.js';

// Validation
export * from './validation/index.js';

// Extensibility modules
export * from './suggestions/note/index.js';
export * from './events/index.js';

// UI
export * from './ui/index.js';
export * from './ui/ProfileRegistry.js';
export * from './ui/profile.js';
export * from './ui/profileDefaults.js';
export * from './ui/strategy.js';

// Telemetry (browser stubs)
export * from './telemetry/journal.js';
export * from './telemetry/revisionStore.js';
export * from './telemetry/ledger.js';
export * from './telemetry/matchDigest.js';
export * from './telemetry/digestPipeline.js';
export * from './telemetry/frictionUtils.js';
export * from './telemetry/llmTelemetry.js';

// Schemas (generated)
export * from './schemas/generated/seam-definitions.js';

// Nostr protocol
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

// Sync protocol
export {
    KIND_NOTE_REVISION,
    KIND_NOTE_HEAD,
    SyncEngine,
    createSyncEngine,
    createRevisionEvent,
    createHeadEvent,
    parseRevisionEvent,
    parseHeadEvent,
    noteToRevision,
    revisionToNote,
} from './network/nostr/syncProtocol.js';

// Relay discovery
export {
    createRelayDiscovery,
    BUILTIN_RELAYS,
} from './network/nostr/relayDiscovery.js';
`;

const outputPath = resolve('../core/dist/browser/index.js');
writeFileSync(outputPath, content);
console.log('Generated browser index.js re-export file');
