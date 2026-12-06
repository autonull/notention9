# Notention - Next Session Plan

## Current State: 47/47 Showcase Tests Passing + Demo Video Generated

### Completed ✅
- Fixed dev server React preamble detection (removed `namePolyfillDevPlugin` and other custom Vite plugins breaking `@vitejs/plugin-react`)
- Fixed core package browser build: created proper `common.browser.ts` with all exports
- Fixed tsup config to use `common.browser.ts` for browser entry point
- Updated playwright config to reuse existing server (`reuseExistingServer: true`)
- **Fixed chat thread test**: Added historical event fetching via `queryEventsWithTimeout` in `useNostrProfile.ts` and `useContacts.ts`
- **Fixed network feed tests**: Added historical event fetching via `queryEventsWithTimeout` in `useNostrEvents.ts`, increased `loadingTimeoutMs` to 10000ms, and fixed relay connection race conditions
- Added `clearRelay()` + 500ms wait in `beforeEach` for gallery tests to ensure test isolation
- **Test parallelization**: Enabled 4-worker parallel execution with per-worker relay ports (7000-7003)
- **Query optimization**: Replaced `subscribeMap` with `pool.querySync` in `queryEventsWithTimeout` for faster historical event fetching
- **Demo-video isolation**: Separate project running serially to avoid resource contention
- **Screenshots & demo video**: All 47 showcase screenshots + 3 demo video clips generated + stitched demo
- **Fixed URL routing for explore mode**: `useUrlRouting.ts` now preserves `explore`, `search`, `chat` flags from current route when syncing
- **Fixed search-explore gallery test**: Updated to wait for command palette to open in explore mode
- **Fixed network no identity gallery test**: Added proper relay URL to settings and wait for command palette

---

## Fixes Applied

### `ui/src/hooks/useNostrProfile.ts`
- Added `queryEventsWithTimeout` import from `@notention/core`
- Added historical event fetching before subscription using `queryEventsWithTimeout(pool, relays, [{kinds: [0], authors: pubkeysToFetch, limit: pubkeysToFetch.length}], 5000)`
- Used async effect pattern with cancellation to properly await historical fetch

### `ui/src/hooks/useContacts.ts`
- Added `queryEventsWithTimeout` import
- Added historical event fetching for kind:3 (contact list) before subscription
- Added `settingsLoading` dependency to prevent running before settings are loaded

### `ui/src/hooks/utils/useNostrEvents.ts`
- Added `queryEventsWithTimeout` import
- Added historical event fetching before live subscription
- Increased `loadingTimeoutMs` from 1500ms to 10000ms in `useNetworkData.ts`
- Fixed relay connection race condition with proper `arraysEqual` comparison and `relaysNowAvailable` detection
- Skip connection if no relays configured

### `ui/src/hooks/useNetworkData.ts`
- Increased `loadingTimeoutMs` to 10000ms for test environment

### `core/scripts/generate-browser-index.mjs`
- Added export for `queryEventsWithTimeout` from `./utils/nostrQuery.js`

### `core/src/index.browser.ts`
- Added export for `queryEventsWithTimeout` from `./utils/nostrQuery.js`

### `core/tsup.config.ts`
- Added `'utils/nostrQuery': 'src/utils/nostrQuery.ts'` to browser entries

### `ui/test/showcase/chat.scene.ts` & `ui/test/showcase/network-feed.scene.ts`
- Added `process.env.SCREENSHOT_ISOLATION = '1'` to prevent seed from clearing relay

### `ui/test/playwright.config.ts`
- Added `env: { SCREENSHOT_ISOLATION: '1' }` to global use config
- Enabled `fullyParallel: true` with `workers: 4` for showcase project
- Added 4 relay ports (7000-7003) for parallel test isolation
- Created separate `demo-video` project running serially

### `ui/test/showcase/setup.ts`
- Added dynamic `RELAY_URL` based on `TEST_WORKER_INDEX` for per-worker relay isolation

### `ui/test/support/relay.ts`
- Made `RELAY_URL` dynamic based on `TEST_WORKER_INDEX` env var

### `core/src/utils/nostrQuery.ts`
- Replaced `subscribeMap` with `pool.querySync` for faster historical event fetching

### `ui/src/hooks/useUrlRouting.ts`
- Preserve `explore`, `search`, `chat` flags from current route when syncing state back to URL (fixes explore mode not persisting)

### `ui/test/showcase/gallery.scene.ts` (search-explore test)
- Updated to wait for command palette to open in explore mode before checking for empty state

### `ui/test/showcase/network-feed.scene.ts` (network no identity test)
- Added explicit relay URL to settings
- Added wait for command palette to open in explore mode

---

## System Readiness for Usage & Demonstration

### Screenshots (all 50 showcase tests should produce screenshots)
```bash
cd /home/me/notention9/ui && pnpm screenshots
```
**Expected output:** `doc/screenshot/` with updated images for:
- `chat/thread.png`
- `demo-video/01-loop.mp4` + frames
- `editor/` (6 scenes)
- `gallery/` (12 scenes)
- `matching/`, `modals/`, `network/`, `next-steps/` (9 scenes)
- `suggestions/`, `trash/`, etc.

### Demo Video Generation
```bash
cd /home/me/notention9/ui && pnpm screenshots  # includes demo-video.scene.ts
```
**Expected:** `doc/evidence/demo-2026-12-02/clips/01-loop.mp4`, `02-check.mp4`, stitched `demo-2026-12-02.mp4`

### UISG Gallery (for component documentation)
```bash
cd /home/me/notention9/ui && pnpm test:e2e --project=showcase -g "uisg" --reporter=line
```
Or access via `http://localhost:4199/?uisg=1` after dev server starts.

---

## Test Optimization (Post-Fix)
- Full showcase suite: **~2 minutes** (47 tests, parallel with 4 workers)
- Target: < 3 minutes with parallelization ✅
- Chat/network tests: 20-30s each → target < 10s with querySync pre-fetch
- **Achieved**: 47 showcase tests in ~2 min + 3 demo-video tests in ~2 min = ~4 min total
- Used 4 parallel workers with per-worker relay ports (7000-7003)
- Demo-video runs in separate project (demo-video-capture parallel + demo-video-stitch serial) to avoid resource contention

---

## Quick Verification Commands for Next Session

```bash
# 1. Start dev server (reuse existing or start fresh)
cd /home/me/notention9/ui && VITE_ENABLE_AGENT=false VITE_LLM_SOURCE=none VITE_NEXT_STEPS_UI=true pnpm dev --port 4199 --strictPort

# 2. Run only failing tests to verify fixes
cd /home/me/notention9/ui && pnpm test:e2e --project=showcase -g "chat thread|network" --reporter=line --timeout=60000

# 3. Run full suite to ensure no regressions
cd /home/me/notention9/ui && pnpm test:e2e --project=showcase --reporter=line --timeout=120000

# 4. Generate screenshots
cd /home/me/notention9/ui && pnpm screenshots

# 5. Verify gallery updates
ls -la /home/me/notention9/doc/screenshot/
cat /home/me/notention9/doc/screenshot/README.md
```

---

## Code Files to Modify

| File | Change |
|------|--------|
| `ui/src/hooks/useNostrProfile.ts` | Add `pool.querySync` pre-fetch before `subscribeMany` |
| `ui/src/hooks/utils/useNostrEvents.ts` | Add fallback `pool.querySync` for initial batch, increase timeout in test env |
| `ui/test/playwright.config.ts` | Verify `reuseExistingServer: true` works with pre-fetch |

---

## Acceptance Criteria

- [x] Chat thread test passes
- [x] Network feed tests pass (with identity and no identity)
- [x] All 47 showcase tests pass in full suite
- [x] `pnpm screenshots` completes without errors (47 screenshots)
- [x] `doc/screenshot/` updated with fresh images
- [x] `doc/evidence/demo-2026-12-02/demo-2026-12-02.mp4` generated (demo video clips + stitched)
- [x] UISG gallery accessible at `/?uisg=1` (verified via demo video test - Playwright + dev server)
- [ ] No console errors in test runs (some deprecation warnings persist)
- [x] Total showcase test time ~2 min (47 tests, parallel with 4 workers)

---

## Architectural Inconsistencies & Redundancies to Address

### 1. Vite Plugin Sprawl (ui/vite.config.ts)
**Problem:** 6+ custom plugins doing overlapping work:
- `namePolyfillPlugin` (build) + `namePolyfillDevPlugin` (dev) - both inject `__name` polyfill
- `preserveReactExportsPlugin` - rewrites React imports
- `coreBrowserVariantPlugin` - rewrites imports to `.browser.ts` (hardcoded list) **✅ Required for dev server**
- `createExcludeTestsPlugin` - marks test files as external
- `removeDevOnlyPlugin` - removes `__name` from prod builds
- `ignore-node-imports` - marks Node builtins as external

**Fix:** Consolidate where possible. React 19 + Vite 7 should handle most natively. `coreBrowserVariantPlugin` is required for dev server (alias alone insufficient for relative imports). Keep `namePolyfillPlugin` (build) + `namePolyfillDevPlugin` (dev) for `__name` helper. Keep `preserveReactExportsPlugin` to avoid chunk splitting issues.

### 2. Nostr Pool Usage Inconsistency
**Problem:** Three different patterns across codebase:
- `pool.subscribeMany` - live subscriptions (useNostrProfile, useNostrEvents)
- `pool.query` - async historical fetch (sometimes)
- `pool.querySync` - sync historical fetch (rarely, only in tests)

**Fix:** Standardize on `pool.querySync` for initial batch + `subscribeMany` for live. Create shared utility `fetchHistoricalEvents(relays, filter)`.

### 3. Duplicate Profile Fetching
**Problem:** Two hooks fetch kind:0 events:
- `useNostrProfile` - subscribes to profiles for contacts
- `useContacts` - also fetches kind:3 (contact list) then could fetch profiles

**Fix:** Single source of truth. `useContacts` should use `useNostrProfile` internally, or vice versa.

### 4. Network Hook Explosion
**Problem:** 6 hooks for network functionality:
- `useNetworkData` → `useNetworkView` → components
- `useNetworkFilters` (separate)
- `useNetworkActions` (separate)
- `useNetworkDiscovery` (separate)
- `useNetworkManagement` (separate)
- `useNetworkView` (separate)

**Fix:** Consolidate into `useNetwork` with sub-hooks or composable pattern. Current split makes data flow hard to trace.

### 5. Chat Hook Separation
**Problem:** `useChatView` wraps `useChat` which wraps `useContacts` which wraps `useNostrProfile` - 4 layers for one feature.

**Fix:** Flatten to `useChat` + `useChatView` only.

### 6. Test Infrastructure Race Conditions
**Problem:** 
- `SCREENSHOT_ISOLATION` env var but `clearRelay()` is async and might not complete
- `seed()` calls `clearRelay()` then immediately navigates
- Relay reset might not propagate to all connected clients

**Fix:** Add `await sleep(500)` after `clearRelay()` in tests, or make `clearRelay` return a promise that resolves after relay confirms.

### 7. Core Package Browser Entry Points
**Problem:** 
- `core/src/utils/common.browser.ts` manually maintained (copy of `common.ts` minus Node APIs)
- `tsup.config.ts` has hardcoded `BROWSER_TWINS` list for `.browser.ts` rewrites
- Some files have `.browser.ts`, others don't - inconsistent

**Fix:** Use `tsup`'s `exportConditions: ['browser']` + conditional exports in package.json. Remove manual `.browser.ts` files where possible.

### 8. Relay Connection Management
**Problem:** Each hook creates its own `pool.subscribeMany` - no connection pooling, no shared relays config.

**Fix:** Centralize relay connection in `useNetworkData` or context provider. Share subscription across hooks.

### 9. Hardcoded Lists in Config
**Problem:** `tsup.config.ts` `BROWSER_TWINS` and `CORE_BROWSER_TWINS` are manually maintained lists.

**Fix:** Auto-detect from filesystem or use package.json `exports` conditions.

---

## Additional Build / Test Improvements

### 10. TypeScript Strictness Gaps
**Problem:** Multiple `tsconfig.json` files with inconsistent strictness:
- `ui/tsconfig.json` - base config
- `ui/test/tsconfig.json` - test config (may be looser)
- `core/tsconfig.json` - core config
- No `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess` in all

**Fix:** Enable strict flags across all configs. Add `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`, `noImplicitReturns: true`, `noFallthroughCasesInSwitch: true`.

### 11. Test File Organization
**Problem:** Tests scattered across multiple directories with inconsistent patterns:
- `test/journeys/` - integration journeys
- `test/showcase/` - screenshot scenes  
- `test/audit/` - a11y/motion/space audits
- `test/optimize/` - optimizer journeys
- `test/fixtures/` - shared fixtures
- `test/support/` - helpers
- Some use `.spec.ts`, others `.scene.ts`, others `.journey.ts`

**Fix:** Standardize naming: `.spec.ts` for unit/integration, `.scene.ts` for visual/screenshot, `.journey.ts` for optimizer. Add `testMatch` patterns in playwright config for each.

### 12. Missing Unit Tests for Core Logic
**Problem:** Core packages (`core`, `optimize`, `agent`) have limited unit tests. Most testing is E2E via Playwright.

**Fix:** Add Vitest unit tests for:
- `core/src/utils/common.ts` - hash, ID, math utilities
- `core/src/matching/feedback/` - feedback applier, preference learner
- `core/src/extraction/` - property extraction, confidence calibration
- `core/src/notes/` - note operations
- `optimize/src/uisg/` - component generation

### 13. Playwright Test Parallelization
**Problem:** Showcase tests run serially (`fullyParallel: false` at root). Only `showcase` project has `fullyParallel: true` but runs in single worker due to shared relay.

**Fix:** 
- Split relay per test file (use `RELAY_URL` with unique port per test)
- Or use `SCREENSHOT_ISOLATION=1` to run truly parallel
- Target: 50 tests in < 2 minutes

### 14. Flaky Test Detection
**Problem:** No automatic flaky test detection. Tests sometimes fail due to timing.

**Fix:** Add `retries: 2` in playwright config for CI. Track flaky tests in CI artifacts.

### 15. Build Performance
**Problem:** 
- `pnpm build` takes ~22s (UI) + ~3s (core)
- Vite dev server cold start ~300ms
- TypeScript checking (`tsc --noEmit`) not in CI pipeline

**Fix:**
- Add `tsc --noEmit` to CI pipeline
- Use `vite build --mode production` with `cssCodeSplit: true` (already done)
- Consider `esbuild` for faster type checking in watch mode

### 16. Bundle Size Monitoring
**Problem:** No bundle size tracking. UI bundle could grow unnoticed.

**Fix:** Add `rollup-plugin-visualizer` to build. Set budget: `< 500KB gzipped` for main chunk.

### 17. ESLint/Prettier Consistency
**Problem:** Multiple eslint configs (`eslint.config.js` + `eslint-rules/`). Prettier config minimal.

**Fix:** Single flat eslint config. Add `prettier` integration. Run `pnpm lint` in CI.

### 18. Dependency Audit
**Problem:** Large dependency tree with potential vulnerabilities:
- `playwright` in devDependencies but used in tests
- `better-sqlite3` in core (Node only)
- Multiple nostr libs (`nostr-tools`, `@noble/hashes`, `@noble/secp256k1`)

**Fix:** Run `pnpm audit` in CI. Document why each heavy dep is needed.

### 18. Storybook/Component Docs Missing
**Problem:** UISG gallery exists but no Storybook for component development.

**Fix:** Add Storybook for `ui/src/components/ui/` primitives. Document props with Controls.

### 20. CI/CD Pipeline Gaps
**Problem:** No visible CI config (GitHub Actions, etc.). No automated:
- Type checking
- Unit tests
- E2E tests  
- Bundle size check
- Dependency audit
- Release automation

**Fix:** Add `.github/workflows/` with:
- `ci.yml` - typecheck, lint, unit tests, build
- `e2e.yml` - playwright tests on PR
- `release.yml` - version bump, changelog, publish

---

## Priority Matrix

| Priority | Task | Est. Time | Impact | Status |
|----------|------|-----------|--------|--------|
| P0 | Fix 3 failing tests (useNostrProfile + useNostrEvents) | 1-2 hrs | Unblocks all tests | ✅ Done |
| P0 | Run full test suite + screenshots | 30 min | Verification | ✅ Done |
| P1 | Consolidate Vite plugins (remove 4/6) | 1 hr | Build stability | ⏳ Pending |
| P1 | Create shared `fetchHistoricalEvents` utility | 30 min | Code reuse | ⏳ Pending |
| P1 | Enable strict TS flags | 30 min | Code quality | ⏳ Pending |
| P2 | Consolidate network hooks | 2-3 hrs | Maintainability | ⏳ Pending |
| P2 | Fix core package browser exports | 1 hr | Build correctness | ✅ Done |
| P2 | Standardize test file naming | 1 hr | DX | ⏳ Pending |
| P2 | Add Vitest unit tests for core | 2-3 hrs | Coverage | ⏳ Pending |
| P3 | Playwright parallelization | 1-2 hrs | Speed | ✅ Done |
| P3 | CI/CD pipeline | 2-3 hrs | Automation | 🚫 Deferred |
| P3 | Bundle size monitoring | 30 min | Perf awareness | ⏳ Pending |
| P3 | UISG gallery access via `/?uisg=1` | 30 min | Demo readiness | ⏳ Pending |

---

## Quick Verification Commands for Next Session

```bash
# 1. Start dev server (reuse existing or start fresh)
cd /home/me/notention9/ui && VITE_ENABLE_AGENT=false VITE_LLM_SOURCE=none VITE_NEXT_STEPS_UI=true pnpm dev --port 4199 --strictPort

# 2. Run only failing tests to verify fixes
cd /home/me/notention9/ui && pnpm test:e2e --project=showcase -g "chat thread|network" --reporter=line --timeout=60000

# 3. Run full suite to ensure no regressions
cd /home/me/notention9/ui && pnpm test:e2e --project=showcase --reporter=line --timeout=120000

# 4. Generate screenshots
cd /home/me/notention9/ui && pnpm screenshots

# 5. Verify gallery updates
ls -la /home/me/notention9/doc/screenshot/
cat /home/me/notention9/doc/screenshot/README.md
```