# Notention - Next Session Plan (TODO44)

## Current State: 47/47 Showcase Tests Passing + Demo Video Generated

### Completed ✅ (from TODO43)
- Fixed dev server React preamble detection
- Fixed core package browser build (tsup + common.browser.ts)
- Fixed chat thread & network feed tests (historical event fetching via `queryEventsWithTimeout`)
- Test parallelization: 4-worker parallel execution with per-worker relay ports (7000-7003)
- Query optimization: `pool.querySync` for faster historical event fetching
- Demo-video isolation: separate project running serially
- **All 47 showcase tests pass** (~2 min)
- **Demo video generated** (loop + check clips + stitched MP4)
- **Screenshots complete** (47 images in `doc/screenshot/`)
- URL routing fix: `useUrlRouting.ts` preserves `explore`/`search`/`chat` flags
- `coreBrowserVariantPlugin` confirmed required for dev server

---

## Remaining Work - Organized by Priority

### P1 - High Impact, Quick Wins (2-3 hrs total)

#### 1. Consolidate Vite Plugins (ui/vite.config.ts) - ✅ DONE
**Problem:** 6 custom plugins with overlapping work:
- `namePolyfillPlugin` (build) + `namePolyfillDevPlugin` (dev) - both inject `__name` polyfill
- `preserveReactExportsPlugin` - rewrites React imports
- `coreBrowserVariantPlugin` - rewrites imports to `.browser.ts` (hardcoded list) **✅ Required**
- `createExcludeTestsPlugin` - marks test files as external
- `removeDevOnlyPlugin` - removes `__name` from prod builds
- `ignore-node-imports` - marks Node builtins as external (redundant with `external` in rollupOptions)

**Action:** 
- [x] Merge `namePolyfillPlugin` + `removeDevOnlyPlugin` into single build-time plugin
- [x] Remove `ignore-node-imports` (handled by `rollupOptions.external`)
- [x] Keep `coreBrowserVariantPlugin` (required for dev server relative imports)
- [x] Keep `createExcludeTestsPlugin` (prevents test files in prod build)
- [x] Keep `preserveReactExportsPlugin` (avoids chunk splitting issues)

#### 2. Create Shared `fetchHistoricalEvents` Utility - ✅ DONE
**Problem:** Three hooks duplicate historical fetch logic:
- `useNostrProfile.ts` - fetches kind:0
- `useContacts.ts` - fetches kind:3
- `useNostrEvents.ts` - fetches kinds: [1, 31990]

**Action:** Create `core/src/utils/nostrQuery.ts` export `fetchHistoricalEvents(pool, relays, filters, timeout)` used by all three hooks.
- [x] Check if `queryEventsWithTimeout` already serves this purpose (yes, it does)
- [x] Add `fetchHistoricalEvents` alias export for clarity

#### 3. Enable Strict TypeScript Flags - ✅ DONE
**Problem:** Multiple tsconfig.json with inconsistent strictness.

**Action:** Add to all tsconfig.json:
```json
{
  "exactOptionalPropertyTypes": true,
  "noUncheckedIndexedAccess": true,
  "noImplicitReturns": true,
  "noFallthroughCasesInSwitch": true
}
```
- [x] core/tsconfig.json
- [x] ui/tsconfig.json
- [x] ui/test/tsconfig.json (extends ui)
- [x] ui/eval/tsconfig.json
- [x] optimize/tsconfig.json
- [x] cli/tsconfig.json
- [x] agent/tsconfig.json
- [x] simulator/tsconfig.json
- [x] conformance/tsconfig.json
- [x] packages/test-utils/tsconfig.json
- [x] plugins/example-automation/tsconfig.json

#### 4. Fix Duplicate Profile Fetching - ✅ VERIFIED (No Action Needed)
**Problem:** Two hooks fetch kind:0 events independently:
- `useNostrProfile` - subscribes to profiles for contacts
- `useContacts` - also fetches kind:3 (contact list) then could fetch profiles

**Action:** `useContacts` imports `useNostrProfile` for kind:0, only fetches kind:3 itself. Single source of truth.

**Verification:** Current code shows `useContacts` only fetches kind:3 (contact list). `useNostrProfile` fetches kind:0 (profiles) with a shared module-level `profileCache` Map. Components use both hooks as needed. No duplicate fetching occurs.

#### 5. Fix Test Infrastructure Race Conditions - ✅ DONE
**Problem:** 
- `SCREENSHOT_ISOLATION` env var but `clearRelay()` is async and might not complete
- `seed()` calls `clearRelay()` then immediately navigates
- Relay reset might not propagate to all connected clients

**Action:** `clearRelay()` returns promise resolving after relay confirms; `seed()` awaits it. Add `await sleep(500)` after clear as safety net.
- [x] `clearRelay()` already awaits relay confirmation (OK response)
- [x] `seed()` already awaits `clearRelay()`
- [x] Added `await sleep(500)` after clear as safety net

---

### P2 - Medium Impact, Moderate Effort (4-6 hrs total)

#### 6. Consolidate Network Hooks - PENDING
**Problem:** 6 hooks for network functionality creating deep wrapper chain:
- `useNetworkData` → `useNetworkView` → components
- `useNetworkFilters` (separate)
- `useNetworkActions` (separate)
- `useNetworkDiscovery` (separate)
- `useNetworkManagement` (separate)

**Action:** Consolidate into `useNetwork` with composable sub-hooks:
```typescript
// New structure
useNetwork() → { events, isLoading, profiles, connect, disconnect, filter, actions, discovery }
useNetworkFilters()  // extracted from useNetworkView
useNetworkActions()  // extracted from useNetworkView
```

#### 7. Flatten Chat Hooks - PENDING
**Problem:** 4-layer wrapper: `useChatView` → `useChat` → `useContacts` → `useNostrProfile`

**Action:** Merge into `useChat` + `useChatView` only. `useChat` embeds contact/profile logic inline or uses shared utilities.

#### 8. Modernize Core Browser Exports - PENDING
**Problem:** 
- `core/src/utils/common.browser.ts` manually maintained (copy of `common.ts` minus Node APIs)
- `tsup.config.ts` has hardcoded `BROWSER_TWINS` list for `.browser.ts` rewrites
- Some files have `.browser.ts`, others don't - inconsistent

**Action:** Replace manual `.browser.ts` + `BROWSER_TWINS` with tsup `exportConditions: ['browser']` + package.json `exports` conditions. Remove manual `.browser.ts` files where possible.

#### 9. Centralize Relay Connection Management - PENDING
**Problem:** Each hook creates its own `pool.subscribeMany` - no connection pooling, no shared relays config.

**Action:** Single `NostrConnectionProvider` context managing `pool.subscribeMany`, shared across hooks. Part of network hook consolidation (P2.6).

#### 10. Standardize Test File Naming - PENDING
**Problem:** Inconsistent naming across test directories:
- `test/journeys/` - `.spec.ts`
- `test/showcase/` - `.scene.ts`
- `test/audit/` - `.spec.ts`
- `test/optimize/` - `.journey.ts`

**Action:** 
- `.spec.ts` for unit/integration tests
- `.scene.ts` for visual/screenshot tests
- `.journey.ts` for optimizer tests
- Update `playwright.config.ts` `testMatch` patterns

#### 11. Add Vitest Unit Tests for Core Logic - PENDING
**Problem:** Core packages have limited unit tests. Most testing is E2E via Playwright.

**Action:** Add tests for:
- `core/src/utils/common.ts` - hash, ID, math utilities
- `core/src/matching/feedback/` - feedback applier, preference learner
- `core/src/extraction/` - property extraction, confidence calibration
- `core/src/notes/` - note operations
- `optimize/src/uisg/` - component generation

---

### P3 - Nice to Have (1-2 hrs total)

#### 12. Bundle Size Monitoring - PENDING
**Action:** Add `rollup-plugin-visualizer` to build. Set budget: `< 500KB gzipped` for main chunk.

#### 13. ESLint/Prettier Consistency - PENDING
**Action:** Single flat eslint config. Add `prettier` integration. Run `pnpm lint` in CI.

#### 14. Dependency Audit Documentation - PENDING
**Action:** Document why each heavy dep is needed:
- `playwright` in devDependencies (E2E tests)
- `better-sqlite3` in core (Node-only telemetry)
- Multiple nostr libs (`nostr-tools`, `@noble/hashes`, `@noble/secp256k1`)

#### 15. Auto-Detect Browser Twins in tsup - PENDING
**Problem:** `tsup.config.ts` `BROWSER_TWINS` and `CORE_BROWSER_TWINS` are manually maintained lists.

**Action:** Auto-detect from filesystem (scan for `.browser.ts` pairs) or use package.json `exports` conditions.

#### 16. Storybook for Component Development - PENDING
**Action:** Add Storybook for `ui/src/components/ui/` primitives. Document props with Controls.

---

### 🚫 Deferred

- **CI/CD Pipeline** - No GitHub Actions config. Deferred per user request.
- **Playwright Parallelization** - Already done (4 workers with per-worker relays)
- **Core package browser exports** - Addressed in P2.8
- **UISG gallery access** - Verified working via `?uisg=1` in demo video test

---

## Quick Verification Commands

```bash
# 1. Start dev server
cd /home/me/notention9/ui && VITE_ENABLE_AGENT=false VITE_LLM_SOURCE=none VITE_NEXT_STEPS_UI=true pnpm dev --port 4199 --strictPort

# 2. Run full showcase suite
cd /home/me/notention9/ui && pnpm test:e2e --project=showcase --reporter=line --timeout=120000

# 3. Generate screenshots
cd /home/me/notention9/ui && pnpm screenshots

# 4. Run unit tests (after P2.11)
cd /home/me/notention9/core && pnpm test
cd /home/me/notention9/optimize && pnpm test

# 5. Check bundle size (after P3.12)
cd /home/me/notention9/ui && pnpm build && npx rollup-plugin-visualizer

# 6. Run lint (after P3.13)
cd /home/me/notention9/ui && pnpm lint
```

---

## File References for Next Session

| File | Purpose |
|------|---------|
| `ui/vite.config.ts` | Plugin consolidation (P1.1), bundle visualizer (P3.12) |
| `core/src/utils/nostrQuery.ts` | Shared fetch utility (P1.2) |
| `core/tsconfig.json`, `ui/tsconfig.json`, `ui/test/tsconfig.json` | Strict TS flags (P1.3) |
| `ui/src/hooks/useNostrProfile.ts`, `useContacts.ts` | Fix duplicate profile fetching (P1.4) |
| `ui/test/support/relay.ts`, `seed.ts` | Fix test race conditions (P1.5) |
| `ui/src/hooks/useNetworkData.ts`, `useNetworkView.ts`, `useNetworkFilters.ts`, `useNetworkActions.ts` | Network hook consolidation (P2.6) |
| `ui/src/hooks/useChat.ts`, `useChatView.ts`, `useContacts.ts` | Flatten chat hooks (P2.7) |
| `core/tsup.config.ts`, `core/package.json` | Modernize browser exports (P2.8), auto-detect twins (P3.15) |
| `ui/src/components/providers/NostrConnectionProvider.tsx` | Centralized relay connection (P2.9) |
| `ui/test/playwright.config.ts` | Test file naming patterns (P2.10) |
| `core/src/utils/common.ts`, `core/src/matching/feedback/`, etc. | Unit test targets (P2.11) |
| `eslint.config.js` | ESLint/Prettier (P3.13) |

---

## Acceptance Criteria for Next Session

- [ ] Vite plugins reduced from 6 to 4 (merge name polyfill, remove ignore-node-imports)
- [ ] Single `fetchHistoricalEvents` utility used by 3 hooks
- [ ] All tsconfig.json have strict flags enabled
- [ ] Duplicate profile fetching eliminated (`useContacts` uses `useNostrProfile`)
- [ ] Test race conditions fixed (`clearRelay()` awaits relay confirmation)
- [ ] Network hooks consolidated from 6 to 3 (useNetwork + useNetworkFilters + useNetworkActions)
- [ ] Chat hooks flattened from 4 layers to 2 (useChat + useChatView)
- [ ] Core browser exports modernized (tsup exportConditions + package.json exports)
- [ ] Centralized relay connection via NostrConnectionProvider
- [ ] Test files renamed with consistent patterns
- [ ] Vitest unit tests added for core utilities
- [ ] Bundle size monitoring configured with budget
- [ ] ESLint config consolidated to single flat config
- [ ] Browser twins auto-detected in tsup config
- [ ] All 47 showcase tests still pass after refactoring