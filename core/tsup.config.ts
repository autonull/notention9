import { defineConfig } from 'tsup';
import { dirname, resolve } from 'node:path';

// Rewrite relative imports to sibling `.browser.ts` twins in the browser build
// (entries re-export node variants via plain `./module.js` paths, e.g. profile.ts).
// Only the twin set whose browser variant is a complete replacement — other
// `.browser.ts` files (config, etc.) are functional stubs, not replacements.
const BROWSER_TWINS = [
    'telemetry/journal',
    'telemetry/revisionStore',
    'telemetry/ledger',
    'telemetry/matchDigest',
    'telemetry/digestPipeline',
    'telemetry/llmTelemetry',
    'ui/ProfileRegistry',
    'extraction/confidenceCalibration',
    'config/canonical',
    'config/loopSchema',
    'utils/common',
];
const browserVariantRewrite = {
    name: 'browser-variant-rewrite',
    setup(build) {
        build.onResolve({ filter: /^\.{1,2}\/.+\.js$/ }, (args) => {
            const base = resolve(dirname(args.importer), args.path).replace(/\.js$/, '');
            return BROWSER_TWINS.some(twin => base.endsWith(`/${twin}`))
                ? { path: `${base}.browser.ts` }
                : null;
        });
    },
};

const browserEntries = {
  // Main entry - output as index.js for directory-based resolution
  'index': 'src/index.browser.ts',
  // Domain barrels
  'notes/index': 'src/notes/index.ts',
  'notes/propertyExtractor/index': 'src/notes/propertyExtractor/index.ts',
  'matching/index': 'src/matching/index.ts',
  'ontology/index': 'src/ontology/index.ts',
  'ontology/ontologyService': 'src/ontology/ontologyService.ts',
  'network/index': 'src/network/index.ts',
  'skills/index': 'src/skills/index.ts',
  'extraction/index': 'src/extraction/index.ts',
  'constants/index': 'src/constants/index.ts',
  'constants/seams': 'src/constants/seams.ts',
  'tracing/index': 'src/tracing/index.ts',
  'prompts/index': 'src/prompts/index.ts',
  'policy/index': 'src/policy/index.ts',
  'export/index': 'src/export/index.ts',
  // Utils
  'utils/index': 'src/utils/index.browser.ts',
  'utils/html': 'src/utils/html.ts',
  'utils/nostrQuery': 'src/utils/nostrQuery.ts',
  'eval/commitmentLifecycle': 'src/eval/commitmentLifecycle.ts',
  'utils/signals': 'src/utils/signals.ts',
  'utils/singleton': 'src/utils/singleton.ts',
  'utils/ObservabilityMixin': 'src/utils/ObservabilityMixin.ts',
  'utils/PluginSystem': 'src/utils/PluginSystem.ts',
  'patternRecognition/index': 'src/patternRecognition/index.ts',
  'security/index': 'src/security/index.ts',
  'config': 'src/config.browser.ts',
  'config/settingsSchema': 'src/config/settingsSchema.ts',
  'config/NoteBasedConfig': 'src/config/NoteBasedConfig.ts',
  'storage/Storage': 'src/storage/Storage.browser.ts',
  'storage/recovery': 'src/storage/recovery.ts',
  'storage/workspaceEncryption': 'src/storage/workspaceEncryption.ts',
  'templates/index': 'src/templates/index.ts',
  'fixtures/index': 'src/fixtures/index.ts',
  'feedback/index': 'src/feedback/index.ts',
  // Extensibility
  'suggestions/note/index': 'src/suggestions/note/index.ts',
  'suggestions/note/signature': 'src/suggestions/note/signature.ts',
  'validation/index': 'src/validation/index.ts',
  'events/index': 'src/events/index.ts',
  'help/index': 'src/help/index.ts',
  'extraction/confidenceCalibration': 'src/extraction/confidenceCalibration.ts',
  'extraction/propertyGrounding': 'src/extraction/propertyGrounding.ts',
  // UI
  'ui/index': 'src/ui/index.browser.ts',
  'ui/strategy': 'src/ui/strategy.ts',
  'ui/ProfileRegistry': 'src/ui/ProfileRegistry.browser.ts',
  'ui/profile': 'src/ui/profile.ts',
  'ui/profileDefaults': 'src/ui/profileDefaults.ts',
  // Telemetry (browser stubs)
  'telemetry/journal': 'src/telemetry/journal.browser.ts',
  'telemetry/revisionStore': 'src/telemetry/revisionStore.browser.ts',
  'telemetry/ledger': 'src/telemetry/ledger.browser.ts',
  'telemetry/matchDigest': 'src/telemetry/matchDigest.browser.ts',
  'telemetry/digestPipeline': 'src/telemetry/digestPipeline.browser.ts',
  'telemetry/frictionUtils': 'src/telemetry/frictionUtils.ts',
  'telemetry/llmTelemetry': 'src/telemetry/llmTelemetry.browser.ts',
  'telemetry/constants': 'src/telemetry/constants.ts',
  // Nostr
  'network/nostr/index': 'src/network/nostr/index.ts',
  'network/nostr/nostr': 'src/network/nostr/nostr.ts',
  'network/nostr/privacy': 'src/network/nostr/privacy.ts',
  'network/nostr/discovery': 'src/network/nostr/discovery.ts',
  'network/nostr/relay': 'src/network/nostr/relay.ts',
  'network/nostr/protocol': 'src/network/nostr/protocol.ts',
  'network/nostr/syncProtocol': 'src/network/nostr/syncProtocol.ts',
  'network/nostr/relayDiscovery': 'src/network/nostr/relayDiscovery.ts',
  // Schemas
  'schemas/generated/seam-definitions': 'src/schemas/generated/seam-definitions.ts',
  // Types
  'types/index': 'src/types/index.ts',
  // Utils exports
  'utils/csvExport': 'src/utils/csvExport.ts',
  'utils/candidateValidation': 'src/utils/candidateValidation.ts',
  'constants/storageKeys': 'src/constants/storageKeys.ts',
  'constants/paths': 'src/constants/paths.ts',
  'constants/strategyParams': 'src/constants/strategyParams.ts',
  'storage/migrations': 'src/storage/migrations.ts',
  'storage/autoBackup': 'src/storage/autoBackup.ts',
  'utils/piiRedaction': 'src/utils/piiRedaction.ts',
  'utils/flagParsing': 'src/utils/flagParsing.ts',
  'utils/common': 'src/utils/common.browser.ts',
  'prompts/registry': 'src/prompts/registry.ts',
  'prompts/propertyExtraction': 'src/prompts/propertyExtraction.ts',
  'skills/metaphor/MetaphorRegistry': 'src/skills/metaphor/MetaphorRegistry.ts',
  'ontology/domains.facets': 'src/ontology/domains.facets.ts',
  'ontology/schema': 'src/ontology/schema.ts',
  'routing/index': 'src/routing/index.ts',
  'fixtures/qualityCaseNotes': 'src/fixtures/qualityCaseNotes.ts',
  'schemas/index': 'src/schemas/index.ts',
  'schemas/paramSpec': 'src/schemas/paramSpec.ts',
  'schemas/seamDefinition': 'src/schemas/seamDefinition.ts',
  'schemas/caseManifest': 'src/schemas/caseManifest.ts',
  'schemas/eventSchema': 'src/schemas/eventSchema.ts',
  'schemas/verdictResult': 'src/schemas/verdictResult.ts',
  'schemas/evidence': 'src/schemas/evidence.ts',
  'schemas/verdictTypes': 'src/schemas/verdictTypes.ts',
  'eval/caseManifest': 'src/eval/caseManifest.browser.ts',
  'eval/verdict': 'src/eval/verdict.browser.ts',
  'eval/quality': 'src/eval/quality.browser.ts',
  'storage/index': 'src/storage/index.ts',
  'utils/markdownExport': 'src/utils/markdownExport.ts',
  'utils/cliOutput': 'src/utils/cliOutput.ts',
};

const nodeEntries = [
  // Main entry
  'src/index.node.ts',
  // Domain barrels
  'src/notes/index.ts',
  'src/matching/index.ts',
  'src/ontology/index.ts',
  'src/ontology/ontologyService.ts',
  'src/ontology/domains.ts',
  'src/ontology/domains.facets.ts',
  'src/ontology/schema.ts',
  'src/ontology/ontology.default.ts',
  'src/routing/index.ts',
  'src/network/index.ts',
  'src/identity/index.ts',
  // Telemetry
  'src/telemetry/syncHealth.ts',
  'src/telemetry/matchDigest.ts',
  'src/telemetry/llmTelemetry.ts',
  'src/telemetry/types.ts',
  'src/telemetry/revisionDriver.ts',
  // Extensibility
  'src/suggestions/index.ts',
  'src/suggestions/note/index.ts',
  'src/suggestions/note/signature.ts',
  'src/validation/index.ts',
  'src/config/index.ts',
  'src/help/index.ts',
  'src/events/index.ts',
  'src/ui/index.ts',
  // Optimizer
  'src/optimizer/index.ts',
  // Schemas
  'src/schemas/index.ts',
  // Nostr
  'src/network/nostr/nostr.ts',
  'src/network/nostr/privacy.ts',
  'src/network/nostr/discovery.ts',
  'src/network/nostr/relay.ts',
  'src/network/nostr/protocol.ts',
  'src/network/nostr/syncProtocol.ts',
  'src/network/nostr/relayDiscovery.ts',
  'src/network/nostr/relayHealth.ts',
  // Fixtures & Feedback
  'src/fixtures/index.ts',
  'src/feedback/index.ts',
  // Root config (src/config/index.ts entry above/below)
  'src/skills/index.ts',
  'src/extraction/index.ts',
  'src/constants/index.ts',
  'src/constants/seams.ts',
  'src/constants/paths.ts',
  'src/constants/storageKeys.ts',
  'src/constants/strategyParams.ts',
  'src/tracing/index.ts',
  'src/prompts/index.ts',
  'src/policy/index.ts',
  'src/export/index.ts',
  // Utils
  'src/utils/index.ts',
  'src/utils/common.ts',
  'src/utils/flagParsing.ts',
  'src/utils/candidateValidation.ts',
  'src/utils/singleton.ts',
  'src/utils/signals.ts',
  'src/utils/ObservabilityMixin.ts',
  'src/utils/PluginSystem.ts',
  'src/utils/cliOutput.ts',
  'src/utils/csvExport.ts',
  'src/utils/markdownExport.ts',
  'src/utils/html.ts',
  'src/utils/nostrQuery.ts',
  'src/utils/piiRedaction.ts',
  'src/utils/cache.ts',
  'src/utils/encoding.ts',
  'src/utils/dateParsing.ts',
  'src/utils/geo.ts',
  'src/utils/hash.ts',
  'src/utils/id.ts',
  'src/utils/json.ts',
  'src/utils/logging.ts',
  'src/utils/math.ts',
  'src/utils/matching.ts',
  'src/utils/mutex.ts',
  'src/utils/objects.ts',
  'src/utils/random.ts',
  'src/utils/string.ts',
  'src/utils/validation.ts',
  'src/utils/ReactiveStore.ts',
  'src/utils/ReactiveStoreFactory.ts',
  'src/utils/ReactiveStoreLegacy.ts',
  'src/utils/ReactiveStorePersistence.ts',
  'src/utils/ReactiveStoreReact.ts',
  'src/utils/ReactiveStoreSingleton.ts',
  'src/utils/ReactiveStoreTypes.ts',
  'src/utils/Registry.ts',
  'src/utils/resolutionUtils.ts',
  'src/utils/async.ts',
  'src/utils/baseService.ts',
  'src/utils/commands.ts',
  'src/patternRecognition/index.ts',
  'src/security/index.ts',
  'src/config/index.ts',
  'src/config/NoteBasedConfig.ts',
  'src/storage/index.ts',
  'src/storage/recovery.ts',
  'src/storage/migrations.ts',
  'src/templates/index.ts',
  'src/fixtures/index.ts',
  'src/feedback/index.ts',
  // Extensibility
  'src/ontology/index.ts',
  'src/test-utils/index.ts',
  'src/validation/index.ts',
  'src/events/index.ts',
  // UI
  'src/ui/index.ts',
  'src/ui/strategy.ts',
  'src/ui/ProfileRegistry.ts',
  'src/ui/profile.ts',
  'src/ui/profileDefaults.ts',
  // Telemetry
  'src/telemetry/journal.ts',
  'src/telemetry/digestPipeline.ts',
  'src/telemetry/frictionUtils.ts',
  'src/telemetry/revisionStore.ts',
  'src/telemetry/ledger.ts',
  'src/telemetry/revisionDriver.ts',
  'src/telemetry/revisionUtils.ts',
  'src/telemetry/constants.ts',
  'src/telemetry/matchDigest.ts',
  'src/telemetry/llmTelemetry.ts',
  // Nostr
  'src/network/nostr/nostr.ts',
  'src/network/nostr/privacy.ts',
  'src/network/nostr/discovery.ts',
  'src/network/nostr/relay.ts',
  'src/network/nostr/protocol.ts',
  // Eval
  'src/eval/caseManifest.ts',
  'src/eval/verdict.ts',
  'src/eval/quality.ts',
  // Schemas
  'src/schemas/generated/seam-definitions.ts',
  'src/schemas/index.ts',
  // Types
  'src/types/index.ts',
  'src/storage/autoBackup.ts',
  'src/extraction/propertyGrounding.ts',
  'src/extraction/confidenceCalibration.ts',
  'src/utils/piiRedaction.ts',
  'src/prompts/registry.ts',
  'src/prompts/propertyExtraction.ts',
  'src/skills/metaphor/MetaphorRegistry.ts',
  'src/fixtures/qualityCaseNotes.ts',
  'src/schemas/paramSpec.ts',
  'src/schemas/seamDefinition.ts',
  'src/schemas/caseManifest.ts',
  'src/schemas/eventSchema.ts',
  'src/schemas/verdictResult.ts',
  'src/schemas/evidence.ts',
  'src/schemas/verdictTypes.ts',
  'src/optimizer/candidateGenerators.ts',
  'src/optimizer/budgetAllocators.ts',
  'src/optimizer/strategyLoader.ts',
  'src/optimizer/declarativeConfig.ts',
  'src/optimizer/types.ts',
];

export default defineConfig([
  // Node.js entry points (for optimizer, CLI, etc.)
  {
    entry: nodeEntries,
    format: ['esm'],
    dts: false,
    splitting: true,
    sourcemap: true,
    clean: true,
    outDir: 'dist',
    platform: 'node',
    target: 'node20',
    external: [
      '@notention/optimize',
      'ws',
      'events',
      'better-sqlite3',
      'ajv',
      // React must never be bundled: a second copy (or an older major) creates
      // legacy elements that the host renderer rejects with React error #525.
      'react',
      'react-dom',
      'react/jsx-runtime',
      // vitest must never be bundled: the test-utils entry would carry its own
      // copy, and `vi.fn()` mocks from that copy are invisible to the runner.
      'vitest',
    ],
    noExternal: [
      '@notention/core/**',
    ],
    esbuildOptions(options) {
      options.banner = {
        js: '// Node.js entry point for @notention/core',
      };
      options.define = {
        'process.env.NODE_ENV': '"production"',
      };
    },
    onSuccess: async () => {
      console.log('✅ Node.js bundles complete');
      // Create index.js that re-exports from index.node.js for proper package resolution
      const { writeFileSync } = await import('node:fs');
      const { resolve } = await import('node:path');
      writeFileSync(resolve('dist', 'index.js'), "export * from './index.node.js';\n");
    },
  },
  // Browser entry points (for UI)
  {
    entry: browserEntries,
    format: ['esm'],
    dts: false,
    splitting: true,
    sourcemap: true,
    clean: true,
    outDir: 'dist/browser',
    platform: 'browser',
    target: 'es2022',
    external: [
      'fs', 'fs/promises', 'path', 'url', 'crypto', 'stream', 'process', 'events',
      'buffer', 'util', 'assert', 'constants', 'querystring', 'string_decoder',
      'punycode', 'vm', 'zlib', 'os', 'child_process', 'net', 'tls', 'http', 'https',
      'http2', 'dgram', 'dns', 'module', 'perf_hooks', 'worker_threads',
      '@notention/optimize',
      'better-sqlite3',
      'ajv',
      // React must never be bundled: a second copy (or an older major) creates
      // legacy elements that the host renderer rejects with React error #525.
      'react',
      'react-dom',
      'react/jsx-runtime',
    ],
    noExternal: ['@notention/core/**'],
    esbuildPlugins: [
      browserVariantRewrite,
      {
        name: 'ignore-node-imports',
        setup(build) {
          build.onResolve({ filter: /^node:/ }, args => ({ external: true }));
          build.onResolve({ filter: /^(fs|path|url|crypto|stream|buffer|util|assert|constants|querystring|string_decoder|punycode|vm|zlib|os)(\/|$)/ }, args => ({ external: true }));
        },
      },
    ],
    esbuildOptions(options) {
      options.banner = {
        js: '// Browser-safe entry point for @notention/core',
      };
      options.define = {
        'process.env.NODE_ENV': '"production"',
        'globalThis.window': '"object"',
      };
    },
    onSuccess: async () => {
      console.log('✅ Browser bundles complete');
    },
  },
]);