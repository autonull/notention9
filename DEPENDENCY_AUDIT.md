# Dependency Audit Documentation

This document explains why each heavy/non-trivial dependency is needed in the Notention project.

## Core Package (`core/package.json`)

### Runtime Dependencies

| Dependency | Version | Purpose | Justification |
|------------|---------|---------|---------------|
| `better-sqlite3` | ^13.0.3 | SQLite database for telemetry/event store | Node-only telemetry persistence. Provides fast, synchronous SQLite access for the `EventStore` and `RevisionStore` in Node.js environments (optimizer, CLI). Not bundled for browser (replaced by IndexedDB via `localforage`). |
| `nostr-tools` | ^2.26.0 | Nostr protocol implementation | Core library for Nostr event creation, signing, encryption (NIP-04), and relay communication. Used by `pool`, `nostr` network provider, and contact/profile fetching. |
| `@noble/ciphers` | ^1.3.0 | Cryptographic primitives | Used by `nostr-tools` internally for secp256k1 operations. Provides modern, audited crypto implementations. |
| `cbor-x` | ^1.6.9 | CBOR encoding/decoding | Used for efficient binary serialization of telemetry data and event store records. |
| `localforage` | ^1.10.0 | IndexedDB wrapper | Browser persistence layer for notes, settings, and telemetry. Provides consistent API across browsers with fallback to localStorage. |
| `minisearch` | ^7.2.0 | Full-text search | Client-side search index for notes and content. Lightweight alternative to heavier search engines. |
| `zod` | ^3.25.76 | Schema validation | Runtime type validation for settings, notes, and API boundaries. Used extensively for type-safe configuration. |
| `date-fns` | ^4.4.0 | Date utilities | Modern, tree-shakeable date formatting/manipulation. Used throughout for timestamps, scheduling, and display. |

### Dev Dependencies

| Dependency | Version | Purpose |
|------------|---------|---------|
| `tsup` | ^9.0.0 | Bundle tool for dual Node/browser builds with `.browser.ts` rewrites |
| `tsx` | ^4.19.2 | TypeScript execution for scripts |
| `vitest` | ^5.1.2 | Unit test runner |
| `pkg` | ^5.8.1 | Package Node.js app into single executable (CLI) |

## UI Package (`ui/package.json`)

### Runtime Dependencies

| Dependency | Version | Purpose |
|------------|---------|---------|
| `@noble/hashes` | ^2.2.0 | Hash functions (SHA-256) for browser crypto. Used by `nostr-tools` in browser builds. |
| `react` / `react-dom` | ^19.3.1 | UI framework |
| `react-router-dom` | ^7.3.0 | Client-side routing |
| `@tiptap/*` | ^3.33.0 | Rich text editor (ProseMirror-based) |
| `cytoscape` / `cytoscape-dagre` | ^3.31.0 / ^2.7.0 | Graph visualization for network view |
| `leaflet` | ^1.9.4 | Map visualization |
| `react-big-calendar` | ^1.19.4 | Calendar view |
| `tippy.js` | ^6.3.7 | Tooltip/popover positioning |
| `localforage` | ^1.10.0 | Browser persistence (shared with core) |
| `dompurify` | ^3.2.5 | XSS sanitization for rich text |
| `iconv-lite` | ^0.6.3 | Character encoding conversion |
| `xmlchars` | ^2.2.0 | XML character validation |
| `ajv` / `ajv-formats` | ^8.17.1 / ^3.0.1 | JSON Schema validation (used by optimizer) |
| `@mlc-ai/web-llm` | ^0.2.54 | Web-based LLM inference (optional, lazy-loaded) |
| `@google/genai` | ^1.15.0 | Google Generative AI client (optional) |
| `@meshtastic/*` | ^2.6.7 | Meshtastic mesh networking support |

### Dev Dependencies

| Dependency | Version | Purpose |
|------------|---------|---------|
| `@playwright/test` | ^1.65.2 | E2E test runner (47 showcase tests, visual regression) |
| `playwright` | ^1.65.2 | Playwright core (browser automation) |
| `vitest` | ^5.1.2 | Unit/component test runner |
| `jsdom` | ^31.0.0 | DOM simulation for vitest |
| `@testing-library/react` | ^16.3.0 | React component testing utilities |
| `@vitejs/plugin-react` | ^5.2.0 | Vite React plugin |
| `tailwindcss` | ^4.3.5 | Utility-first CSS framework |
| `esbuild` | ^0.28.0 | Fast bundler (used by Vite) |
| `rollup-plugin-visualizer` | ^7.3.0 | Bundle size analysis |
| `rollup-plugin-node-polyfills` | ^0.2.1 | Node.js polyfills for browser builds |
| `eslint` / `typescript-eslint` | ^9.39.4 / ^8.72.0 | Linting with TypeScript support |
| `prettier` / `eslint-config-prettier` | ^10.1.8 | Code formatting |
| `@axe-core/playwright` | ^4.14.0 | Accessibility testing in E2E |
| `axe-core` | ^4.14.0 | Accessibility engine |

### Polyfills (devDependencies, bundled for browser)

| Dependency | Purpose |
|------------|---------|
| `buffer` | Node.js Buffer API |
| `crypto-browserify` | Crypto API |
| `stream-browserify` | Stream API |
| `events` | EventEmitter |
| `process` | process global |
| `path-browserify` | Path utilities |
| `os-browserify` | OS utilities |
| `constants-browserify` | Constants |
| `assert` | Assert module |
| `querystring` | Query string parsing |
| `punycode` | Punycode encoding |
| `string_decoder` | String decoding |
| `util` | Utility functions |
| `vm-browserify` | VM module |

## Optimizer Package (`optimize/package.json`)

| Dependency | Purpose |
|------------|---------|
| `@notention/core` | Workspace dependency - core logic |
| `@notention/simulator` | Workspace dependency - simulation |
| `@notention/eval` | Workspace dependency - evaluation |
| `minisearch` | Search index |
| `zod` | Schema validation |

## Why Multiple Nostr/Crypto Libraries?

The project uses a layered approach:

1. **`nostr-tools`** - High-level Nostr protocol (events, encryption, relay pooling)
2. **`@noble/hashes`** - SHA-256 for browser (required by nostr-tools)
3. **`@noble/ciphers`** - secp256k1 for core (used by nostr-tools internally)
4. **`@noble/secp256k1`** - Not directly depended on; transitively via `@noble/ciphers`

This is not duplication - each serves a specific layer:
- `@noble/ciphers` (core) → modern crypto API
- `@noble/hashes` (browser) → hash functions for browser
- `nostr-tools` → protocol logic using both

## Why Playwright in devDependencies?

Playwright is the primary test infrastructure:
- 47 showcase tests (visual regression + functional)
- 4-worker parallel execution with isolated relay instances
- Screenshot generation for documentation
- Demo video capture/stitching
- Accessibility auditing (axe-core)
- Mobile viewport testing

It's a dev-only dependency; not bundled in production.

## Why better-sqlite3 in Core?

Used exclusively in Node.js environments:
- `EventStore` - persistent event log for telemetry
- `RevisionStore` - document revision history
- `Telemetry` - sync health, match digest, LLM telemetry

In browser builds, these are replaced by IndexedDB (via `localforage`). The `.browser.ts` variants provide no-op implementations.

## Why Multiple Node.js Polyfills?

The UI runs in browser but imports Node.js-style modules from `core` and uses Node.js APIs during build. Vite + Rollup bundle these polyfills only for browser builds. They add ~200KB gzipped but enable code sharing between Node.js and browser.

## Bundle Size Impact (gzipped)

| Chunk | Size | Notes |
|-------|------|-------|
| `main` | 405 KB | Application code |
| `vendor-core` | 458 KB | @notention/core bundle |
| `vendor-tiptap` | 257 KB | Rich text editor |
| `vendor-other` | 266 KB | Leaflet, calendar, etc. |
| `vendor-mlc` | 2,267 KB | WebLLM (lazy-loaded, optional) |
| `vendor-nostr` | 55 KB | Nostr protocol |
| **Total (excl. MLC)** | **~1.4 MB** | Under 2MB budget |

The MLC chunk (WebLLM) is optional and only loaded when AI features are enabled.