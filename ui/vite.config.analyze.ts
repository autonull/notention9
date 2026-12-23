import {defineConfig, loadEnv} from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {visualizer} from 'rollup-plugin-visualizer';
import nodePolyfills from 'rollup-plugin-node-polyfills';

// Minimal config for bundle analysis - based on main config but without PWA
export default defineConfig(({mode}) => {
    const env = loadEnv(mode, '.', '');
    const isDev = mode === 'development';

    const external = (id: string) => {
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
    };

    // Core subpath aliases needed for imports in UI codebase
    const coreBrowserPath = isDev ? '../core/src' : '../core/dist/browser';
    const coreSrcPath = isDev ? '../core/src' : '../core/dist/browser';

    // Mirror core's tsup browser-variant rewrite for the dev server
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

    return {
        plugins: [
            react(),
            coreBrowserVariantPlugin,
            visualizer({
                filename: 'bundle-analysis.html',
                open: false,
                gzipSize: true,
                brotliSize: true,
            }),
        ],
        resolve: {
            alias: [
                { find: '@', replacement: path.resolve(__dirname, './src') },
                // @notention/core subpath aliases - MUST come before general @notention/core alias
                { find: '@notention/core/ui/strategy', replacement: path.resolve(__dirname, `${coreBrowserPath}/ui/strategy${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/ui/ProfileRegistry', replacement: path.resolve(__dirname, `${coreBrowserPath}/ui/ProfileRegistry${isDev ? '.browser.ts' : '.js'}`) },
                { find: '@notention/core/ui/profile', replacement: path.resolve(__dirname, `${coreBrowserPath}/ui/profile${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/ui/profileDefaults', replacement: path.resolve(__dirname, `${coreBrowserPath}/ui/profileDefaults${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/ui/actionRegistry', replacement: path.resolve(__dirname, `${coreBrowserPath}/ui/actionRegistry${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/ui', replacement: path.resolve(__dirname, `${coreBrowserPath}/ui${isDev ? '/index.ts' : '/index.js'}`) },
                { find: '@notention/core/schemas/generated/seam-definitions', replacement: path.resolve(__dirname, `${coreBrowserPath}/schemas/generated/seam-definitions${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/constants/seams', replacement: path.resolve(__dirname, `${coreBrowserPath}/constants/seams${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/telemetry/journal', replacement: path.resolve(__dirname, `${coreBrowserPath}/telemetry/journal${isDev ? '.browser.ts' : '.js'}`) },
                { find: '@notention/core/telemetry/matchDigest', replacement: path.resolve(__dirname, `${coreBrowserPath}/telemetry/matchDigest${isDev ? '.browser.ts' : '.js'}`) },
                { find: '@notention/core/telemetry/revisionStore', replacement: path.resolve(__dirname, `${coreBrowserPath}/telemetry/revisionStore${isDev ? '.browser.ts' : '.js'}`) },
                { find: '@notention/core/validation', replacement: path.resolve(__dirname, `${coreBrowserPath}/validation/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/storage/autoBackup', replacement: path.resolve(__dirname, `${coreBrowserPath}/storage/autoBackup${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/storage', replacement: path.resolve(__dirname, `${coreSrcPath}/storage/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/test-utils', replacement: path.resolve(__dirname, `${coreBrowserPath}/test-utils/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/extraction', replacement: path.resolve(__dirname, `${coreBrowserPath}/extraction/index${isDev ? '.browser.ts' : '.js'}`) },
                { find: '@notention/core/notes', replacement: path.resolve(__dirname, `${coreSrcPath}/notes/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/ontology', replacement: path.resolve(__dirname, `${coreSrcPath}/ontology/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/matching', replacement: path.resolve(__dirname, `${coreSrcPath}/matching/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/network/nostr/syncProtocol', replacement: path.resolve(__dirname, `${coreBrowserPath}/network/nostr/syncProtocol${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/network/nostr/relayDiscovery', replacement: path.resolve(__dirname, `${coreBrowserPath}/network/nostr/relayDiscovery${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/network/nostr', replacement: path.resolve(__dirname, `${coreBrowserPath}/network/nostr/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/network', replacement: path.resolve(__dirname, `${coreBrowserPath}/network/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/skills', replacement: path.resolve(__dirname, `${coreSrcPath}/skills/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/prompts', replacement: path.resolve(__dirname, `${coreSrcPath}/prompts/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/export', replacement: path.resolve(__dirname, `${coreSrcPath}/export/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/config', replacement: path.resolve(__dirname, `${coreBrowserPath}/config${isDev ? '.browser.ts' : '.js'}`) },
                { find: '@notention/core/tracing', replacement: path.resolve(__dirname, `${coreSrcPath}/tracing/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/policy', replacement: path.resolve(__dirname, `${coreSrcPath}/policy/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/fixtures', replacement: path.resolve(__dirname, `${coreSrcPath}/fixtures/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/templates', replacement: path.resolve(__dirname, `${coreSrcPath}/templates/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/patternRecognition', replacement: path.resolve(__dirname, `${coreSrcPath}/patternRecognition/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/security', replacement: path.resolve(__dirname, `${coreSrcPath}/security/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/suggestions/note', replacement: path.resolve(__dirname, `${coreSrcPath}/suggestions/note/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/feedback', replacement: path.resolve(__dirname, `${coreSrcPath}/feedback/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/events', replacement: path.resolve(__dirname, `${coreSrcPath}/events/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/help', replacement: path.resolve(__dirname, `${coreSrcPath}/help/index${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/utils/candidateValidation', replacement: path.resolve(__dirname, `${coreSrcPath}/utils/candidateValidation${isDev ? '.ts' : '.js'}`) },
                { find: '@notention/core/utils', replacement: path.resolve(__dirname, `${coreBrowserPath}/utils/index${isDev ? '.browser.ts' : '.js'}`) },
                { find: '@notention/core/constants', replacement: path.resolve(__dirname, `${coreSrcPath}/constants/index${isDev ? '.ts' : '.js'}`) },
                // @notention/core - directory-based resolution for main entry (MUST be LAST to not shadow subpath aliases)
                { find: '@notention/core', replacement: path.resolve(__dirname, isDev ? '../core/src/index.browser.ts' : '../core/dist/browser/index.js') },
                // Node.js built-in polyfills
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
            ],
        },
        build: {
            cssCodeSplit: true,
            sourcemap: true,
            minify: false,
            terserOptions: {
                compress: {
                    unsafe: false,
                },
                mangle: {
                    keep_fnames: false,
                },
            },
            rollupOptions: {
                external,
                input: {
                    main: path.resolve(__dirname, 'index.html'),
                },
                output: {
                    manualChunks: (id) => {
                        if (id.includes('@notention/core')) {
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
                        }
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
                plugins: [
                    nodePolyfills({
                        include: ['os', 'path', 'url', 'util', 'buffer', 'process', 'events', 'stream', 'crypto', 'assert', 'constants', 'string_decoder', 'punycode', 'sys', 'tty', 'vm', 'zlib', 'fs'],
                    }),
                ],
            },
        },
        optimizeDeps: {
            include: [
                'react',
                'react-dom',
                'react-router-dom',
                'zustand',
                'date-fns',
                'zod',
                'ai',
                '@ai-sdk/react',
                '@notention/core',
            ],
            esbuildOptions: {
                target: 'esnext',
                supported: {
                    'top-level-await': true,
                },
            },
        },
    };
});