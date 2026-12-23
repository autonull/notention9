/// <reference types="vitest" />
import path from 'path';
import {rmSync} from 'fs';
import {defineConfig, loadEnv, type Plugin} from 'vite';
import {helpTopicAssets, writeHelpTopics} from '../scripts/help-topics.mjs';
import {configDefaults} from 'vitest/config';
import react from '@vitejs/plugin-react';
import nodePolyfills from 'rollup-plugin-node-polyfills';
import {VitePWA} from 'vite-plugin-pwa';
import {visualizer} from 'rollup-plugin-visualizer';

// Plugin to exclude test files from production build
const createExcludeTestsPlugin = (isDev: boolean) => ({
    name: 'exclude-tests',
    enforce: 'pre',
    resolveId(id) {
        const isTestFile = id.includes('.test.') || id.includes('.spec.') || id.includes('/tests/') || id.includes('/test/');
        const isWorkspacePackage = id.includes('@notention/');
        const isNodeModules = id.includes('node_modules');
        // Exclude test files from workspace packages (which are symlinked in node_modules)
        // and from the main src directory
        if (isTestFile && (isWorkspacePackage || !isNodeModules)) {
            return isDev ? { id, external: true } : false;
        }
    },
});

// Mirror core's tsup browser-variant rewrite for the dev server:
// Node-only core modules (fs/sqlite) must resolve to their `.browser.ts` twins.
const CORE_BROWSER_TWINS = [
    'telemetry/journal',
    'telemetry/revisionStore',
    'telemetry/ledger',
    'telemetry/matchDigest',
    'ui/ProfileRegistry',
    'utils/common',
    'extraction/index',
    'config/canonical',
    'config/loopSchema',
];
const coreBrowserVariantPlugin = {
    name: 'core-browser-variant',
    enforce: 'pre',
    resolveId(source, importer) {
        if (!importer || !source.startsWith('.') || !source.endsWith('.js')) return null;
        const cleanImporter = importer.split('?')[0];
        if (!cleanImporter.includes('/core/src/')) return null;
        const base = path.resolve(path.dirname(cleanImporter), source).replace(/\.js$/, '');
        return CORE_BROWSER_TWINS.some(twin => base.endsWith(`/${twin}`))
            ? `${base}.browser.ts`
            : null;
    },
};

// Topics unified at build (#52, TODO49 decision 4): core topics are
// the single source. Dev writes them into public/topics (gitignored)
// and regenerates on change; build emits them as bundle assets (so
// `vite build` + `vite preview` and storybook — which merges this
// config — ship them from a clean tree with no manual step).
const CORE_TOPICS_ROOT = path.resolve(__dirname, '../core/src/help/topics');
let isBuildCommand = false;
const helpTopicsPlugin: Plugin = {
    name: 'help-topics',
    config(_config, {command}) {
        isBuildCommand = command === 'build';
    },
    configureServer(server) {
        const destRoot = path.resolve(__dirname, 'public/topics');
        writeHelpTopics(CORE_TOPICS_ROOT, destRoot);
        server.watcher.add(CORE_TOPICS_ROOT);
        server.watcher.on('change', (file) => {
            if (file.startsWith(CORE_TOPICS_ROOT)) writeHelpTopics(CORE_TOPICS_ROOT, destRoot);
        });
    },
    buildStart() {
        // Build only (dev also fires buildStart): drop stale dev
        // copies so Vite's public-dir copy cannot duplicate the
        // emitted assets in dist.
        if (isBuildCommand) {
            rmSync(path.resolve(__dirname, 'public/topics'), {recursive: true, force: true});
        }
    },
    generateBundle() {
        for (const asset of helpTopicAssets(CORE_TOPICS_ROOT)) {
            this.emitFile({type: 'asset', fileName: asset.path, source: asset.content});
        }
    },
};

// Plugin to preserve React's named exports by converting to namespace imports
const preserveReactExportsPlugin = {
    name: 'preserve-react-exports',
    enforce: 'post',
    renderChunk(code) {
        // Convert named React imports to namespace imports to avoid chunk splitting issues
        // import { useRef, useState, useEffect } from 'react'
        // -> import * as React from 'react'; const { useRef, useState, useEffect } = React;
        return code
            .replace(/import\s*\{\s*([^}]+)\s*\}\s*from\s*['"]react['"]/g, (match, imports) => {
                const namedImports = imports.split(',').map(i => i.trim()).filter(Boolean);
                const destructured = namedImports.join(', ');
                return `import * as React from 'react'; const { ${destructured} } = React;`;
            })
            .replace(/import\s+React\s+from\s+['"]react['"]/g, "import * as React from 'react'");
    },
};

// Unified __name polyfill plugin: injects in dev (transform), provides in build (generateBundle)
// Replaces: namePolyfillPlugin + namePolyfillDevPlugin + removeDevOnlyPlugin
const namePolyfillPlugin = {
    name: 'name-polyfill',
    enforce: 'pre',
    // Dev: inject polyfill into modules that reference __name
    transform(code, id) {
        const isEntryPoint = id.endsWith('/src/index.tsx') || id.endsWith('\\src\\index.tsx') || id.includes('index.html');
        if (id.endsWith('.css') || id.endsWith('.json') || isEntryPoint) return null;
        if (code.includes('var __name = function __name')) return null;
        const callsName = code.includes('__name(');
        const hasDefineProperty = code.includes("Object.defineProperty(fn, 'name')");
        if (callsName || hasDefineProperty) {
            const polyfill = `var __name = function __name(fn, name) { try { Object.defineProperty(fn, 'name', { value: name, configurable: true }); } catch (e) {} return fn; };\n`;
            return polyfill + code;
        }
        return null;
    },
    // Build: prepend polyfill to every JS chunk that doesn't have it
    generateBundle(_options, bundle) {
        const polyfill = `var __name = function __name(fn, name) { try { Object.defineProperty(fn, 'name', { value: name, configurable: true }); } catch (e) {} return fn; };\n`;
        for (const [fileName, chunk] of Object.entries(bundle)) {
            if (fileName.endsWith('.js') && chunk.type === 'chunk') {
                const code = chunk.code;
                if (!/var __name\s*=\s*function __name\(/.test(code)) {
                    chunk.code = polyfill + code;
                }
            }
        }
    },
    // Build: remove dev-injected __name declarations/assignments from chunks
    renderChunk(code) {
        if (code.includes('__name')) {
            return code
                // Match the full polyfill: var __name = function __name(...) { ... };
                .replace(/\b(var|let|const)\s+__name\s*=\s*function\s+__name\([^)]*\)\s*\{[\s\S]*?\};\s*/g, 'void 0;')
                // Match standalone __name = assignments (not property assignments like obj.__name =)
                // Only match at start of line or after ; { } ( ) , = : ? ! followed by whitespace
                // but NOT when preceded by word characters (to avoid matching object.__name =)
                .replace(/(^|[;{}()=:,?!]\s+)__name\s*=(?!\w)/g, '$1void 0 =');
        }
        return null;
    },
};

export default defineConfig(({mode}) => {
    const env = loadEnv(mode, '.', '');
    const isDev = mode === 'development';
    console.log('Vite config - mode:', mode, 'VITE_DEV_HOOKS:', env.VITE_DEV_HOOKS, 'isDev:', isDev);

    return {
        define: {
            global: 'globalThis',
            'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
            'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
            // Substitute the raw string, as Vite does for import.meta.env: code
            // compares `import.meta.env.VITE_DEV_HOOKS === 'true'`, and a boolean
            // substitution (JSON.stringify(true)) makes that comparison false.
            'import.meta.env.VITE_DEV_HOOKS': JSON.stringify(env.VITE_DEV_HOOKS ?? ''),
        },
        optimizeDeps: {
            exclude: ['@notention/optimize', 'playwright-core', 'playwright', 'chromium-bidi', 'http', 'fs', 'child_process', 'cluster', 'dns', 'net', 'tls', 'http2', 'dgram', '@playwright/test'],
            include: [
                'crypto-browserify',
                'stream-browserify',
                'assert',
                'buffer',
                'process',
                'events',
                'string_decoder',
                'punycode',
                'url',
                'vm-browserify',
                'zlib-browserify',
                'path-browserify',
                'os-browserify/browser',
                'util',
                // Ensure __name polyfill is pre-bundled and available early
                '@/polyfills/name',
            ],
            esbuildOptions: {
                plugins: [
                    {
                        name: 'mark-node-builtins-external',
                        setup(build) {
                            build.onResolve({ filter: /^(http|fs|child_process|cluster|dns|net|tls|http2|dgram|playwright-core|playwright|chromium-bidi|@playwright\/test)$/ }, args => ({ external: true }));
                        },
                    },
                ],
            },
            // Only scan the main entry point to avoid test files importing playwright
            entries: ['index.html'],
        },
        server: {
            watch: {
                ignored: ['**/tests/**', '**/test/**', '**/visual/**'],
            },
        },
        resolve: {
            conditions: ['browser'],
            // Single React instance: a second copy (or an older major) makes the
            // renderer reject elements with React error #525.
            dedupe: ['react', 'react-dom'],
            alias: [
                { find: '@', replacement: path.resolve(__dirname, './src') },
                // @notention/ui internal modules
                { find: '@notention/ui/strategies/strategyConfigs', replacement: path.resolve(__dirname, './src/strategies/strategyConfigs.ts') },
                { find: '@notention/ui/strategies/componentMap', replacement: path.resolve(__dirname, './src/strategies/componentMap.ts') },
                // @notention/core - EXPLICIT subpath aliases MUST come before general @notention/core alias
                // Explicit subpath aliases for imports used in UI codebase
                { find: '@notention/core/ui', replacement: path.resolve(__dirname, isDev ? '../core/src/ui' : '../core/dist/browser/ui') },
                { find: '@notention/core/ui/strategy', replacement: path.resolve(__dirname, isDev ? '../core/src/ui/strategy.ts' : '../core/dist/browser/ui/strategy.js') },
                { find: '@notention/core/ui/ProfileRegistry', replacement: path.resolve(__dirname, isDev ? '../core/src/ui/ProfileRegistry.browser.ts' : '../core/dist/browser/ui/ProfileRegistry.js') },
                { find: '@notention/core/ui/profile', replacement: path.resolve(__dirname, isDev ? '../core/src/ui/profile.ts' : '../core/dist/browser/ui/profile.js') },
                { find: '@notention/core/ui/profileDefaults', replacement: path.resolve(__dirname, isDev ? '../core/src/ui/profileDefaults.ts' : '../core/dist/browser/ui/profileDefaults.js') },
                { find: '@notention/core/schemas/generated/seam-definitions', replacement: path.resolve(__dirname, isDev ? '../core/src/schemas/generated/seam-definitions.ts' : '../core/dist/browser/schemas/generated/seam-definitions.js') },
                { find: '@notention/core/constants/seams', replacement: path.resolve(__dirname, isDev ? '../core/src/constants/seams.ts' : '../core/dist/browser/constants/seams.js') },
                { find: '@notention/core/telemetry/journal', replacement: path.resolve(__dirname, isDev ? '../core/src/telemetry/journal.browser.ts' : '../core/dist/browser/telemetry/journal.js') },
                { find: '@notention/core/telemetry/matchDigest', replacement: path.resolve(__dirname, isDev ? '../core/src/telemetry/matchDigest.browser.ts' : '../core/dist/browser/telemetry/matchDigest.js') },
                { find: '@notention/core/telemetry/revisionStore', replacement: path.resolve(__dirname, isDev ? '../core/src/telemetry/revisionStore.browser.ts' : '../core/dist/browser/telemetry/revisionStore.js') },
                { find: '@notention/core/validation', replacement: path.resolve(__dirname, isDev ? '../core/src/validation/index.ts' : '../core/dist/browser/validation/index.js') },
                { find: '@notention/core/storage/autoBackup', replacement: path.resolve(__dirname, isDev ? '../core/src/storage/autoBackup.ts' : '../core/dist/browser/storage/autoBackup.js') },
                { find: '@notention/core/storage/migrations', replacement: path.resolve(__dirname, isDev ? '../core/src/storage/migrations.ts' : '../core/dist/browser/storage/migrations.js') },
                { find: '@notention/core/storage/recovery', replacement: path.resolve(__dirname, isDev ? '../core/src/storage/recovery.ts' : '../core/dist/browser/storage/recovery.js') },
                { find: '@notention/core/storage/workspaceEncryption', replacement: path.resolve(__dirname, isDev ? '../core/src/storage/workspaceEncryption.ts' : '../core/dist/browser/storage/workspaceEncryption.js') },
                { find: '@notention/core/storage', replacement: path.resolve(__dirname, isDev ? '../core/src/storage/index.ts' : '../core/dist/browser/storage/index.js') },
                { find: '@notention/core/test-utils', replacement: path.resolve(__dirname, isDev ? '../core/src/test-utils/index.ts' : '../core/dist/browser/test-utils/index.js') },
                // Additional subpaths for direct imports from @notention/core
                { find: '@notention/core/extraction', replacement: path.resolve(__dirname, isDev ? '../core/src/extraction/index.browser.ts' : '../core/dist/browser/extraction/index.js') },
                { find: '@notention/core/notes', replacement: path.resolve(__dirname, isDev ? '../core/src/notes/index.ts' : '../core/dist/browser/notes/index.js') },
                { find: '@notention/core/ontology', replacement: path.resolve(__dirname, isDev ? '../core/src/ontology/index.ts' : '../core/dist/browser/ontology/index.js') },
                { find: '@notention/core/matching', replacement: path.resolve(__dirname, isDev ? '../core/src/matching/index.ts' : '../core/dist/browser/matching/index.js') },
                { find: '@notention/core/network/nostr/syncProtocol', replacement: path.resolve(__dirname, isDev ? '../core/src/network/nostr/syncProtocol.ts' : '../core/dist/browser/network/nostr/syncProtocol.js') },
                { find: '@notention/core/network/nostr/relayDiscovery', replacement: path.resolve(__dirname, isDev ? '../core/src/network/nostr/relayDiscovery.ts' : '../core/dist/browser/network/nostr/relayDiscovery.js') },
                { find: '@notention/core/network/nostr', replacement: path.resolve(__dirname, isDev ? '../core/src/network/nostr/index.ts' : '../core/dist/browser/network/nostr/index.js') },
                { find: '@notention/core/network', replacement: path.resolve(__dirname, isDev ? '../core/src/network/index.ts' : '../core/dist/browser/network/index.js') },
                { find: '@notention/core/skills', replacement: path.resolve(__dirname, isDev ? '../core/src/skills/index.ts' : '../core/dist/browser/skills/index.js') },
                { find: '@notention/core/prompts', replacement: path.resolve(__dirname, isDev ? '../core/src/prompts/index.ts' : '../core/dist/browser/prompts/index.js') },
                { find: '@notention/core/export', replacement: path.resolve(__dirname, isDev ? '../core/src/export/index.ts' : '../core/dist/browser/export/index.js') },
                { find: '@notention/core/config', replacement: path.resolve(__dirname, isDev ? '../core/src/config.browser.ts' : '../core/dist/browser/config.js') },
                { find: '@notention/core/tracing', replacement: path.resolve(__dirname, isDev ? '../core/src/tracing/index.ts' : '../core/dist/browser/tracing/index.js') },
                { find: '@notention/core/policy', replacement: path.resolve(__dirname, isDev ? '../core/src/policy/index.ts' : '../core/dist/browser/policy/index.js') },
                { find: '@notention/core/fixtures', replacement: path.resolve(__dirname, isDev ? '../core/src/fixtures/index.ts' : '../core/dist/browser/fixtures/index.js') },
                { find: '@notention/core/templates', replacement: path.resolve(__dirname, isDev ? '../core/src/templates/index.ts' : '../core/dist/browser/templates/index.js') },
                { find: '@notention/core/patternRecognition', replacement: path.resolve(__dirname, isDev ? '../core/src/patternRecognition/index.ts' : '../core/dist/browser/patternRecognition/index.js') },
                { find: '@notention/core/security', replacement: path.resolve(__dirname, isDev ? '../core/src/security/index.ts' : '../core/dist/browser/security/index.js') },
                { find: '@notention/core/suggestions/note', replacement: path.resolve(__dirname, isDev ? '../core/src/suggestions/note/index.ts' : '../core/dist/browser/suggestions/note/index.js') },
                { find: '@notention/core/feedback', replacement: path.resolve(__dirname, isDev ? '../core/src/feedback/index.ts' : '../core/dist/browser/feedback/index.js') },
                { find: '@notention/core/events', replacement: path.resolve(__dirname, isDev ? '../core/src/events/index.ts' : '../core/dist/browser/events/index.js') },
                { find: '@notention/core/help', replacement: path.resolve(__dirname, isDev ? '../core/src/help/index.ts' : '../core/dist/browser/help/index.js') },
                { find: '@notention/core/utils/candidateValidation', replacement: path.resolve(__dirname, isDev ? '../core/src/utils/candidateValidation.ts' : '../core/dist/browser/utils/candidateValidation.js') },
                { find: '@notention/core/utils', replacement: path.resolve(__dirname, isDev ? '../core/src/utils/index.browser.ts' : '../core/dist/browser/utils/index.js') },
                { find: '@notention/core/constants', replacement: path.resolve(__dirname, isDev ? '../core/src/constants/index.ts' : '../core/dist/browser/constants/index.js') },
                // @notention/core - directory-based resolution for main entry (MUST be LAST to not shadow subpath aliases)
                // Dev: src/index.browser.ts (browser entry), Production: dist/browser/index.js
                { find: '@notention/core', replacement: path.resolve(__dirname, isDev ? '../core/src/index.browser.ts' : '../core/dist/browser/index.js') },
                // Node.js built-in polyfills - use direct file paths for packages without proper ESM exports
                { find: 'crypto', replacement: path.resolve(__dirname, './node_modules/crypto-browserify/index.js') },
                { find: 'stream', replacement: path.resolve(__dirname, './node_modules/stream-browserify/index.js') },
                { find: 'assert', replacement: 'assert' },
                { find: 'buffer', replacement: path.resolve(__dirname, './node_modules/buffer/index.js') },
                { find: 'process', replacement: path.resolve(__dirname, './public/polyfills/process.js') },
                { find: 'events', replacement: 'events' },
                { find: 'string_decoder', replacement: path.resolve(__dirname, './node_modules/string_decoder/lib/string_decoder.js') },
                { find: 'punycode', replacement: path.resolve(__dirname, './node_modules/punycode/punycode.js') },
                { find: 'url', replacement: path.resolve(__dirname, './public/polyfills/url.js') },
                { find: 'vm', replacement: path.resolve(__dirname, './node_modules/vm-browserify/index.js') },
                { find: 'zlib', replacement: path.resolve(__dirname, './node_modules/zlib-browserify/index.js') },
                { find: 'constants', replacement: path.resolve(__dirname, './node_modules/constants-browserify/constants.json') },
                { find: 'path', replacement: path.resolve(__dirname, './node_modules/path-browserify/index.js') },
                { find: 'os', replacement: path.resolve(__dirname, './node_modules/os-browserify/browser.js') },
                { find: 'util', replacement: path.resolve(__dirname, './node_modules/util/util.js') },
                // fs polyfill for browser - provides all required fs functions (directory-based)
                { find: 'fs', replacement: path.resolve(__dirname, './public/polyfills/fs') },
                // Redirect node:* protocol imports to polyfills
                { find: /^node:crypto$/, replacement: path.resolve(__dirname, './node_modules/crypto-browserify/index.js') },
                { find: /^node:path$/, replacement: path.resolve(__dirname, './node_modules/path-browserify/index.js') },
                { find: /^node:url$/, replacement: path.resolve(__dirname, './public/polyfills/url.js') },
                { find: /^node:fs$/, replacement: path.resolve(__dirname, './public/polyfills/fs.js') },
                { find: /^node:buffer$/, replacement: path.resolve(__dirname, './node_modules/buffer/index.js') },
                { find: /^node:util$/, replacement: path.resolve(__dirname, './node_modules/util/util.js') },
                { find: /^node:stream$/, replacement: path.resolve(__dirname, './node_modules/stream-browserify/index.js') },
                { find: /^node:events$/, replacement: 'events' },
                { find: /^node:process$/, replacement: path.resolve(__dirname, './public/polyfills/process.js') },
                { find: /^node:assert$/, replacement: 'assert' },
                { find: /^node:constants$/, replacement: path.resolve(__dirname, './node_modules/constants-browserify/constants.js') },
                { find: /^node:querystring$/, replacement: path.resolve(__dirname, './node_modules/querystring-es3/index.js') },
                { find: /^node:string_decoder$/, replacement: path.resolve(__dirname, './node_modules/string_decoder/index.js') },
                { find: /^node:punycode$/, replacement: path.resolve(__dirname, './node_modules/punycode/index.js') },
                { find: /^node:vm$/, replacement: path.resolve(__dirname, './node_modules/vm-browserify/index.js') },
                { find: /^node:zlib$/, replacement: path.resolve(__dirname, './node_modules/zlib-browserify/index.js') },
            ],
        },
        test: {
            globals: true,
            environment: 'jsdom',
            setupFiles: ['./src/tests/setup.ts'],
            exclude: [...configDefaults.exclude, '**/node_modules/**', '**/dist/**', 'test/**', '**/visual/**'],
            watch: false,
            pool: 'threads',
            poolOptions: {
                threads: {
                    singleThread: true,
                    isolate: false,
                },
            },
            testTimeout: 10000,
            hookTimeout: 10000,
            sequence: {
                shuffle: true,
                seed: 42,
            },
            forceExit: true,
            coverage: {
                provider: 'v8',
                reporter: ['text', 'json', 'html'],
            },
        },
        // Enable PWA functionality
        publicDir: 'public',
        plugins: [
            react(),
            helpTopicsPlugin,
            coreBrowserVariantPlugin,
            createExcludeTestsPlugin(isDev),
            // Disable name polyfill for Storybook builds (STORYBOOK env var)
            process.env.STORYBOOK ? null : namePolyfillPlugin,
            preserveReactExportsPlugin,
            // Manifest lives in public/manifest.json; only register the SW here.
            VitePWA({
                registerType: 'autoUpdate',
                injectRegister: 'auto',
                manifest: false,
                workbox: {
                    maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
                    globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
                    // The model runtime is optional: fetch it on first use, never precache it.
                    globIgnores: ['**/vendor-mlc-*.js', '**/WebLLMProvider-*.js'],
                    navigateFallback: 'index.html',
                    navigateFallbackDenylist: [/^\/api\//],
                },
                devOptions: {
                    enabled: false,
                },
            }),
        ],
        build: {
            cssCodeSplit: true,
            sourcemap: true,
            minify: false,
            terserOptions: {
                compress: {
                    // Disable __name helper used for function name preservation
                    // unsafe: true removes Rollup's __name helper causing "ReferenceError: __name is not defined"
                    unsafe: false,
                },
                mangle: {
                    // Don't use __name helper for function names
                    keep_fnames: false,
                },
            },
            rollupOptions: {
                input: {
                    main: path.resolve(__dirname, 'index.html'),
                },
                output: {
                    manualChunks: (id) => {
                        // Core submodules: split heavy domains into separate chunks
                        // Match both original import specifiers (@notention/core/...) and resolved paths (.../core/dist/browser/... or .../core/src/...)
                        const isCore = id.includes('@notention/core') || id.includes('/core/dist/browser/') || id.includes('/core/src/');
                        if (isCore) {
                            if (id.includes('/matching/') || id.includes('/matching.js')) return 'core-matching';
                            if (id.includes('/notes/') || id.includes('/notes.js')) return 'core-notes';
                            if (id.includes('/ontology/') || id.includes('/ontology.js')) return 'core-ontology';
                            if (id.includes('/network/nostr/') || id.includes('/network/nostr.js')) return 'core-nostr';
                            if (id.includes('/network/mesh/') || id.includes('/network/mesh.js')) return 'core-mesh';
                            if (id.includes('/skills/') || id.includes('/skills.js')) return 'core-skills';
                            if (id.includes('/extraction/') || id.includes('/extraction.js')) return 'core-extraction';
                            if (id.includes('/storage/') || id.includes('/storage.js')) return 'core-storage';
                            if (id.includes('/config/') || id.includes('/config.js')) return 'core-config';
                            if (id.includes('/ui/') || id.includes('/ui.js')) return 'core-ui';
                            if (id.includes('/prompts/') || id.includes('/prompts.js')) return 'core-prompts';
                            if (id.includes('/telemetry/') || id.includes('/telemetry.js')) return 'core-telemetry';
                            if (id.includes('/validation/') || id.includes('/validation.js')) return 'core-validation';
                            if (id.includes('/suggestions/') || id.includes('/suggestions.js')) return 'core-suggestions';
                            if (id.includes('/feedback/') || id.includes('/feedback.js')) return 'core-feedback';
                            if (id.includes('/events/') || id.includes('/events.js')) return 'core-events';
                            if (id.includes('/help/') || id.includes('/help.js')) return 'core-help';
                            if (id.includes('/export/') || id.includes('/export.js')) return 'core-export';
                            if (id.includes('/tracing/') || id.includes('/tracing.js')) return 'core-tracing';
                            if (id.includes('/policy/') || id.includes('/policy.js')) return 'core-policy';
                            if (id.includes('/fixtures/') || id.includes('/fixtures.js')) return 'core-fixtures';
                            if (id.includes('/templates/') || id.includes('/templates.js')) return 'core-templates';
                            if (id.includes('/patternRecognition/') || id.includes('/patternRecognition.js')) return 'core-patternRecognition';
                            if (id.includes('/security/') || id.includes('/security.js')) return 'core-security';
                            if (id.includes('/routing/') || id.includes('/routing.js')) return 'core-routing';
                        }
                        // Heavy libs: separate chunks for lazy-loaded features
                        if (id.includes('@tiptap/')) return 'vendor-tiptap';
                        if (id.includes('leaflet')) return 'vendor-leaflet';
                        if (id.includes('cytoscape')) return 'vendor-cytoscape';
                        if (id.includes('ajv')) return 'vendor-ajv';
                        if (id.includes('nostr-tools') || id.includes('@noble/hashes')) return 'vendor-nostr';
                        if (id.includes('date-fns')) return 'vendor-utils';
                        if (id.includes('react') || id.includes('react-dom') || id.includes('react/jsx-runtime')) return 'vendor-react';
                        if (id.includes('react-router-dom')) return 'vendor-router';
                        // Additional vendor libs to split from main chunk
                        if (id.includes('localforage')) return 'vendor-localforage';
                        if (id.includes('bn.js')) return 'vendor-bn';
                        if (id.includes('dompurify')) return 'vendor-dompurify';
                        if (id.includes('i18next')) return 'vendor-i18next';
                        if (id.includes('zod')) return 'vendor-zod';
                        if (id.includes('/buffer/') || id.includes('buffer.js')) return 'vendor-buffer';
                        if (id.includes('cbor-x')) return 'vendor-cbor';
                        if (id.includes('readable-stream')) return 'vendor-streams';
                        if (id.includes('elliptic')) return 'vendor-elliptic';
                        if (id.includes('@noble/ciphers')) return 'vendor-ciphers';
                        if (id.includes('asn1.js')) return 'vendor-asn1';
                        if (id.includes('get-intrinsic')) return 'vendor-intrinsic';
                        if (id.includes('path-browserify')) return 'vendor-path';
                        if (id.includes('/util/') || id.includes('util.js')) return 'vendor-util';
                        if (id.includes('minisearch')) return 'vendor-minisearch';
                        if (id.includes('events') && id.includes('node_modules')) return 'vendor-events';
                    },
                },
                external: (id) => {
                    // Explicitly do NOT externalize these Node.js built-ins (they'll be polyfilled)
                    if (id === 'crypto' || id === 'stream' || id === 'assert' || id === 'buffer' || 
                        id === 'process' || id === 'events' || 
                        id === 'string_decoder' || id === 'punycode' || id === 'url' || 
                        id === 'vm' || id === 'zlib' || id === 'constants' || id === 'path' || 
                        id === 'os' || id === 'util' || id === 'fs' || id.startsWith('node:')) {
                        return false;
                    }
                    // Externalize only truly Node.js-only modules (fs, child_process, cluster, etc.)
                    // Do NOT externalize node:* or polyfill modules
                    if (id.startsWith('child_process') || 
                        id.startsWith('cluster') || id.startsWith('dns') || id.startsWith('net') || 
                        id.startsWith('tls') || id.startsWith('http') || id.startsWith('https') || 
                        id.startsWith('http2') || id.startsWith('dgram')) {
                        return true;
                    }
                    return false;
                },
                plugins: [
                    nodePolyfills({
                        include: ['os', 'path', 'url', 'util', 'buffer', 'process', 'events', 'stream', 'crypto', 'assert', 'constants', 'string_decoder', 'punycode', 'sys', 'tty', 'vm', 'zlib', 'fs'],
                    }),
                    // Opt-in only (ANALYZE_BUNDLE=1 pnpm build): the report is
                    // a generated artifact, gitignored, regenerated on demand.
                    process.env.ANALYZE_BUNDLE ? visualizer({
                        filename: 'bundle-analysis.html',
                        open: false,
                        gzipSize: true,
                        brotliSize: true,
                    }) : null,
                ],
            },
            // Exclude test files from production build
            // Note: Vite doesn't have a direct exclude option for build, but we can use modulePreload or other approaches
            // The test files are being picked up because they're in src/
            // We'll use a plugin to exclude them
            modulePreload: {
                polyfill: false,
            },
        },
    };
});