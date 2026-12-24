# Notention — TODO53: Post-TODO52 Consolidation & Ratchet Plan

**Created:** 2026-12-23 (successor to TODO52).  
**Status:** TODO52 phases 1, 2, 3, 5 ✅ complete (Phase 4 deferred here). P1 4.4 a11y ✅. Verified 2026-12-23.  
**Progress (2026-12-24):** WS-1 (1.1–1.6) ✅; WS-2 (2.1–2.3) ✅; WS-3.1 audit ✅; WS-3.2 ✅; WS-3.3 ✅; WS-6.1–6.5 ✅; WS-6.8–6.9 ✅. `pnpm verify:all` passes; showcase 48/48 green. Fixed critical UI boot regression from prior context migration (unmounted view providers + wrong hooks in `ErrorDisplay`/`useLiveContextSync`), stale event names (`nav:open-*`, `editor:*`) in palette/editor listeners, and Settings lazy/Suspense deep-link race. Core FaultInjection timeout flake pre-existing.

**Goal:** Lock in TODO52 gains with ratchet gates, finish the last perf axes, unify duplicated tooling, and sequence the remaining P1/P3 work by value.

---

## 1. Verified Baseline (2026-12-23)

Facts measured with the commands shown; re-measure before starting any workstream.

| Metric | Current | Target | Command |
|--------|---------|--------|---------|
| Main bundle gz | **162.8 KB** | ≤305 KB ✅ | `cd ui && pnpm build && node scripts/check-bundle-size.mjs` |
| Bundle gate budget | **305 KB** ratchet (was 805 KB stale) | 305 KB ✅ | `ui/scripts/check-bundle-size.mjs` |
| `useMemo`/`useCallback` call sites (`*.tsx`, non-test) | **47** (34 files; 6 dev) | ≤50 ✅ (TODO52 grep counted import lines) | `scripts/check-hook-budget.mjs` |
| `useMemo`/`useCallback` call sites (`*.ts`, non-test) | **301** (hooks heavy) | audit top offenders only | `scripts/check-hook-budget.mjs` |
| `TODO:`/`FIXME:`/`HACK:` markers (non-test) | 3 (allowlisted; 4 + 1 stale removed) | 0 or allowlisted ✅ | `pnpm lint:todos` |
| UI unit tests | 121 files / 323 tests (46 generated) | keep green | `pnpm test:ui` |
| UI coverage | 35.4% stmts | ratchet (§4) | `pnpm test:coverage` |
| Core / optimize tests | 1255 / 319 | keep green | `pnpm --filter @notention/core test` etc. |
| Journey specs | 37 (`workers: 1` serial) | flake <1% | `pnpm test:e2e --project=journeys` |
| Showcase scenes | 10, `build-index.mjs` wired to `showcase.mjs` only | wired to `verify` | `ui/test/scripts/showcase.mjs` |
| Demo video projects | `demo-video-capture`, `demo-video-stitch` exist | keep | `ui/test/playwright.config.ts` |
| Storybook stories | 11 | expand (§4) | `pnpm --filter @notention/ui build-storybook` |
| `uisg` priority data | `doc/uisg/priority.json` stale (2026-11-24, scores 0) | refresh | `pnpm uisg rank` |

`pnpm verify:all` passes (lint:fabricated, lint:schemas, uisg check, typecheck:all, UI/core/optimize tests).

---

## 2. Improvement Principles

1. **Ratchet, don't regress** — every completed target becomes a scripted gate.
2. **Count what you mean** — a grep line count is not a call-site count (TODO52 P2b proved this); define exact metrics.
3. **Unify duplicated tooling** — one verify ladder, one showcase entry, shared scene helper.
4. **Audit before editing** — P1 items 4.1–4.3 are partly done; check before rewriting.
5. **Deprioritized work stays tracked** — test coverage is a budgeted ratchet, not a headline.

---

## 3. Workstreams (Reprioritized)

### WS-1: Lock In & Ratchet (P0 — do first, small & safe) ✅ COMPLETE
| ID | Task | Detail | Exit | Status |
|----|------|--------|------|--------|
| 1.1 | Bundle budget ratchet | `ui/scripts/check-bundle-size.mjs`: `MAIN_BUDGET_KB` 805 → 305; update stale comment (mentions Phase 3.1/785 KB). 162.8 KB leaves ~47% headroom. | Gate passes at 305 KB | ✅ |
| 1.2 | Hook-budget script | New `scripts/check-hook-budget.mjs`: count `useMemo`/`useCallback` **call sites** (exclude imports/tests/generated) in `ui/src/**/*.tsx` (budget 50, current 47) and report `.ts` count (302). Wire into `verify:all`. | Script fails on +1 over budget | ✅ |
| 1.3 | Unify verification | `pnpm verify:all` (fast) and `pnpm verify` (`scripts/verify.ts`, full L0–L3) overlap and diverge. Make `verify:all` the canonical fast gate and add `lint:todos` + hook budget + all cheap lints; keep `verify` as the full ladder. Document both in §6. | One documented ladder; no missing lanes | ✅ |
| 1.4 | Clean TODO allowlist | `.todo-allowlist` had stale `CommandPalette.tsx` entry (0 hits). Removed; 4 remaining `TODO:` markers allowlisted. | `pnpm lint:todos` clean, allowlist accurate | ✅ |
| 1.5 | Fix `build:analyze` | Root script runs bare `vite-bundle-analyzer` (blocks/serves); Vite config already supports `ANALYZE_BUNDLE=1`. Point script at `ANALYZE_BUNDLE=1 pnpm --filter @notention/ui build`. | `pnpm build:analyze` finishes and writes `ui/bundle-analysis.html` | ✅ |
| 1.6 | Refresh `uisg` priority | `doc/uisg/priority.json` was stale (scores 0, 2026-11-24). Refreshed via `pnpm uisg rank`; scores remain 0 (no metric inputs yet). | Fresh data; noted all-zero ranking | ✅ |

### WS-2: Perf Audit Closure (P1 — corrected scope) ✅ COMPLETE
TODO52's exit metric (`grep ... | wc -l` → ≤50) counts import lines; real `.tsx` call sites are **47**, already at target. Script measures 47 `.tsx` / 301 `.ts`.

| ID | Task | Detail | Exit | Status |
|----|------|--------|------|--------|
| 2.1 | Adopt call-site metric | Record 47 `.tsx` / 301 `.ts` in §1; no blind memo deletion. | Baseline pinned by script (§3.1) | ✅ |
| 2.2 | Audit top `.ts` hook offenders | All 8 top offenders audited: `useFrictionRecorder` 23, `useHelp` 18, `useHelpAnalytics` 15, `useNoteSuggestions` 11→10, `useTouchGestures` 10, `useNetworkManagement` 10, `useNotesData` 10, `useNostrEvents` 8. All `useCallback` sites are stable event/listener handlers (keep); all `useMemo` sites are legitimate except `useNoteSuggestions.ts:49` redundant singleton memo (`useMemo(() => suggestionOrchestrator, [])` → direct module ref). | Documented keep/remove per file; no INP regression | ✅ |
| 2.3 | Context/editor spot-check | `NoteContext` 7 sites (`refreshMatches`, `refreshLiveContext`, `nextSteps`, `topNextStep`, `requestSkillApproval`, `closeSkillApproval`, `refreshNextSteps`, provider `value`) — all correct, keep. `GraphEditor` 4 (dev-only `surfaceId` lookups) — keep. | Notes in continuation log | ✅ |

### WS-3: P1 UX — Split by Verdict Dependency (P1/P2)
Only 4.4 a11y is complete. Some 4.2/4.3 work already exists (see §1). Audit first, then finish.

**WS-3.1 Audit (2026-12-24, against TODO52 §4.1–4.3):**

| Item | Verdict | Evidence |
|------|---------|----------|
| 4.1.1 Micro-interactions / 150ms / reduced-motion | Partial (verdict-gated) | `ui/src/index.css:162`, `ui/src/styles/theme.css:546` reduced-motion; `ui/src/hooks/useMotion.ts`; no ripple/focus-ring parity work |
| 4.1.2 Staggered list / FLIP / spring | Not started (verdict-gated) | No FLIP/spring implementation found |
| 4.1.3 Scroll-linked parallax / scrub | Not started (verdict-gated) | No setting or implementation found |
| 4.1.4 Demo recapture + stitch | Done | `demo-video-capture`, `demo-video-stitch` projects in `ui/test/playwright.config.ts:112,125` |
| 4.2 App top-bar bare h-8 glyphs | N/A | `Header.tsx` uses `IconButton variant="ghost"` with tooltips (`h-8` absent) |
| 4.2 HelpShortcutCard icon column | Fixed (WS-3.3) | 3-col grid + roving tabindex + hover existed; added fixed `h-7 w-7` icon chip column |
| 4.2 Settings tabs hover | Done | `SettingsDirectory.tsx:80` `hover:bg-[var(--app-hover)]` |
| 4.2 Empty-state CTA hierarchy | Done | `ActionableEmptyState.tsx` `btn-primary` / `btn-secondary`; hand `SharedEmptyState` caller-driven |
| 4.2 Toast gap rem | Fixed (WS-3.3) | `ToastProvider` used `gap-2`; `ToastContainer.tsx:174` px runtime gap → rem |
| 4.3 `scene()` helper | Done (WS-3.2) | `ui/test/support/scene.ts` + `gallery.scene.ts` refactored |
| 4.3 `build-index.mjs` in verify | Done (WS-3.2) | Wired into `scripts/verify.ts` L1 (`--merge`), empty-tmp guard added |
| 4.3 Demo capture/stitch CI jobs | Done | Separate Playwright projects exist |
| 4.3 Flake autopsy dashboard | Done (WS-3.2) | `scripts/flake-autopsy.mjs` / `pnpm flake:autopsy` (single-run + N-run JSON aggregation) |

| ID | Task | Detail | Exit | Status |
|----|------|--------|------|--------|
| 3.1 | P1 status audit | Audit table above | Audit table in this file | ✅ |
| 3.2 | Demonstrability (unblocked) | `ui/test/support/scene.ts` shared helper; `build-index.mjs` wired into `pnpm verify` with empty-tmp guard; `scripts/flake-autopsy.mjs` + `pnpm flake:autopsy`. | New scene ≤20 lines; verify builds gallery index; flake summary artifact | ✅ |
| 3.3 | Paper-cuts (verdict-independent) | Confirmed gaps fixed: HelpShortcutCard fixed-width icon chip column, `ToastContainer` px→rem gap. Other items already done/N/A. | Showcase/journey gates green | ✅ |
| 3.4 | Motion polish (verdict-gated) | TODO52 §4.1.1–4.1.4. Confirm look-#4 verdict status before starting; reduced-motion already supported. | `uisg check` OK; showcase green; TTI/INP budgets hold | ⏸ verdict-gated |

### WS-4: Test Coverage & Flake (P2 — deprioritized, budgeted)
| ID | Task | Detail | Exit |
|----|------|--------|------|
| 4.1 | Coverage thresholds | Add `coverage.thresholds` in `ui/vitest.config.ts` at current floor, then ratchet by slice (+5% per slice). Use per-directory floors for critical paths, not a global 80%. | `pnpm test:coverage` fails below floor |
| 4.2 | Critical-path check | Verify existing tests cover `Button`, `ActionChip`, `NoteContextRail` (hand + generated exist), `CommandPalette` (generated exists). Add gaps only. Avoid duplicate generated/hand coverage. | Critical components ≥ targeted floor |
| 4.3 | Flake harness | Script runs journeys N times (20), aggregates failures from `test-results/`, outputs JSON; tag flakes `flaky:`. Reuse `strobe` skill where useful. | Flake rate reported; <1% goal tracked option |
| 4.4 | Generated-test health | 46 generated tests in `ui/src/tests/generated/`; ensure they pass and are not tautological (template quality). | No generated test drift |

### WS-5: P3 Backlog (P3 — keep, add concrete first slices)
| Area | First slice |
|------|-------------|
| 10.1 Code quality | Wire `lint:todos` into verify; import sorting; resolve the 4 TODOs; React 19 lint rules |
| 10.2 Testing infra | Visual regression via existing `scripts/visual-diff.ts`; a11y via existing `ui/test/audit/axe-audit.spec.ts`; contract/mutation/load later |
| 10.3 Documentation | Storybook docs build (11 stories); typedoc; ADR index; changelog automation |
| 10.4 Observability | Reuse `scripts/perfBudgetLane.ts` + perf marks; add web-vitals, structured logging, error tracking |
| 10.5 Architecture hardening | Plugin sandbox, strategy serialization, offline-first, multi-device sync, E2E encryption, capability security |
| 10.6 Package publishing | `@notention/core` npm, `@notention/ui` lib build, CLI binary, Docker, Homebrew |

### WS-6: Low-Effort Opportunistic Wins (do alongside WS-1/WS-3)
Verified 2026-12-23; each is small, mechanical, and reuses existing assets.

| ID | Win | Evidence / how | Exit | Status |
|----|-----|----------------|------|--------|
| 6.1 | Delete dead `ui/vite.config.analyze.ts` | 235-line tracked config, unreferenced; `ANALYZE_BUNDLE=1` already lives in `ui/vite.config.ts`. Either delete or point `build:analyze` at it — prefer delete. | File gone; `pnpm build:analyze` works via env flag | ✅ |
| 6.2 | Single source of aliases | `ui/vite.config.ts` (43 aliases) and `ui/vitest.config.ts` (75, repeated twice at top-level `resolve` and `test.resolve`) have drifted: vitest lacks `storage/autoBackup|migrations|recovery|workspaceEncryption` aliases and node-polyfill aliases. Extract shared `ui/config/aliases.ts`. | Both configs import one shared list; no duplicate blocks | ✅ |
| 6.3 | Wire existing cheap gates into `verify:all` | All pass locally in seconds and are in `package.json` but absent from `verify:all`/`scripts/verify.ts`: `lint:tone`, `lint:type`, `lint:ui-layers`, `lint:contracts`, `lint:security`, `lint:copy`, `eval:verify-manifest`, `lint:todos`. Reuse as ratchets; no new code. | `pnpm verify:all` runs all guards | ✅ |
| 6.4 | Shrink tone baseline | `check-tone.mjs` reports destination files already below baseline (e.g. `ErrorBoundary.tsx` 12→0). Run `pnpm lint:tone --update` for touched files only. | Baseline total decreases | ✅ |
| 6.5 | Unify showcase entry | Root `showcase` → `scripts/generate-showcases.ts`; `ui/test/scripts/showcase.mjs` already builds gallery index. Pick the latter as canonical and make root script delegate. | One showcase entry; index always built | ✅ |
| 6.6 | Align `verify:all` test coverage | Root `pnpm test` runs agent/cli/simulator; `verify:all` skips them. Add if fast, else document why. | Ladder documented; no hidden suites | ⏳ |
| 6.7 | Coverage denominator | Add `coverage.exclude` for `tests/**`, `dev/**`, generated surfaces; also exclude generated tests from denominator so the ratchet measures product code (WS-4.1 complement). | Coverage % reflects product code | ⏳ |
| 6.8 | Script alias cleanup | Added `pnpm verify:bundle` (build + `check-bundle-size.mjs`); `pnpm flake:autopsy` for flake summary. | One command per gate | ✅ |
| 6.9 | Component-name collision guard | `lint:ui-layers` now warns about UISG-generated files living outside `generated/` (`do not hand-edit`), preserving generated marker check. | Guarded; no accidental edits to generated | ✅ |
| 6.10 | Remove unused `scripts` exports? | Quick sweep of scripts with `refs:1` (self-only) after 6.5/6.3 — keep `check-demo-match.ts`, `detect-browser-twins.ts`, `leak-check.ts` unless proven dead. | No dead scripts added to gates | ⏳ |

---

## 4. Sequencing

```
Wave 0 (now):    WS-1 (1.1–1.6)                — ✅ complete
Wave 1:          WS-3.1 audit → WS-2.2/2.3      — ✅ complete (perf closure + P1 audit)
Wave 2:          WS-3.2/3.3 (unblocked UX)      — ✅ complete (demonstrability + confirmed paper-cuts)
Wave 3:          WS-4 (coverage/flake ratchets)  — option, deprioritized (next)
Blocked/verdict: WS-3.4 motion polish            — needs look-#4 verdict confirmation
Backlog:         WS-5 slices, WS-6.6/6.7/6.10   — as capacity allows
```
Dependencies: 1.2 enables WS-2; 3.1 enables 3.2–3.4; 1.6 informs ordering if refreshed.

---

## 5. Unify / Repurpose Map

| Existing asset | Reuse for |
|----------------|-----------|
| `scripts/verify.ts` | Full L0–L3 ladder; extend with new gates |
| `ui/scripts/check-bundle-size.mjs` | Ratchet gate (lower budget 805→305) |
| `scripts/test-ui-batched.ts` | Keep as UI test runner (`pnpm test:ui`) |
| `ui/test/scripts/build-index.mjs` | Wire into `verify` (currently only `showcase.mjs`) |
| `ui/test/scripts/showcase.mjs` + `scripts/generate-showcases.ts` | Audit overlap; keep one canonical showcase path |
| `ui/test/showcase/gallery.scene.ts` helper | Extract shared `scene()` helper for all scenes |
| `ui/test/playwright.config.ts` projects | Already separates `demo-video-capture`/`demo-video-stitch`; reuse for flake/audit |
| `ui/test/support/bundleReporter.ts` / JSON reporter | Flake autopsy artifact |
| `scripts/visual-diff.ts`, `ui/test/audit/axe-audit.spec.ts`, `scripts/perfBudgetLane.ts` | P3 slices without new tooling |
| `.todo-allowlist` + `pnpm lint:todos` | Add to fast verify; clean stale entries |
| `optimize/src/uisg` codegen + generated tests | Coverage expansion / drift checks |
| `strobe` skill | Flake/matrix performance insights |

---

## 6. Verification Commands (Corrected)

```sh
# Fast gate (canonical) — all pass as of 2026-12-23
pnpm verify:all

# Full ladder
pnpm verify                                  # scripts/verify.ts L0-L3

# Bundle
pnpm verify:bundle                           # build + ≤305 KB gz gate
pnpm build:analyze                           # ANALYZE_BUNDLE=1 build (WS-1.5)

# Perf metric / flake autopsy
node scripts/check-hook-budget.mjs           # TSX: 47/50, TS: 301
pnpm flake:autopsy [--runs <dir>] [--out <file>]

# Tests / coverage / flake
pnpm test:ui
pnpm test:coverage                           # thresholds in ui/vitest.config.ts
CI=1 pnpm --filter @notention/ui exec playwright test --config test/playwright.config.ts --project=showcase --workers=1
pnpm --filter @notention/ui exec playwright test --config test/playwright.config.ts --project=journeys --retries=0 --reporter=list

# P1 (after verdict confirmation)
pnpm --filter @notention/ui exec playwright test --config test/playwright.config.ts --project=showcase --workers=1
```

**Note:** `pnpm verify:all` now includes: `lint:fabricated`, `lint:schemas`, `uisg check`, `typecheck:all`, UI/core/optimize tests, `lint:todos`, `check-hook-budget`, `lint:tone`, `lint:type`, `lint:ui-layers`, `lint:contracts`, `lint:security`, `lint:copy`, `eval:verify-manifest`.

---

## 7. Open Decisions

1. **look-#4 verdict** — still recorded as "blocked" in TODO52; 4.4 shipped anyway. Confirm verdict status to unblock WS-3.4 (motion polish).
2. **Hook budget scope** — 50 `.tsx` call-site budget (current 47); `.ts` hooks audited only where profiling shows cost (302 sites; many legitimate).
3. **Coverage ratchet** — per-directory floors preferred over blanket 80%/100% (deprioritized by request).
4. **Showcase entry** — **RESOLVED:** `ui/test/scripts/showcase.mjs` is canonical; root `showcase` script delegates to it.

---

## 8. Carried Context (from TODO50/51/52)

- **Provider preference**: smallest model first, Gemini opt-in only (TODO49 #101).
- **Gate-3 items** (§4 TODO50): unchanged — P2.3 skeleton-fallback import, TODO41 waiver accelerants, 864-note corpus, README2, Tier 0–3 kernel gaps (graph modelling allowed).
- **Latency baseline** (§1.6): n=1 seeded; real-user sessions needed before claim.
- **Decision-1 resolver keep**: grep obligation at context/profile continuations.
- **Decision-5 layout-fixed residual**: control reachable in 390px journey.
- **TS strict flags**: exactOptionalPropertyTypes, noUncheckedIndexedAccess, noImplicitReturns, noFallthroughCasesInSwitch, noImplicitOverride, noPropertyAccessFromIndexSignature enabled.

---

## 9. Continuation Log

- #43 (2026-12-23): **TODO52 Phase 4 deferred to TODO53** — test coverage moved here; P2b highest priority.
- #44 (2026-12-23): **Plan revised** — corrected P2b metric (49 `.tsx` call sites, not 88 grep lines; 304 `.ts` sites to audit), added WS-1 ratchet gates (bundle 805→305, hook-budget script, verify unification, TODO allowlist cleanup, `build:analyze` fix, uisg priority refresh), split P1 by verdict dependency, marked partially-done items (a11y, demo video projects, build-index), reprioritized with sequencing and repurpose map, coverage made a budgeted ratchet.
- #45 (2026-12-23): **Added WS-6 low-effort wins** — dead `vite.config.analyze.ts`, shared alias source (vite/vitest drift), wire 7 already-passing lint gates into `verify:all`, tone baseline shrink, showcase entry unification, coverage denominator exclusion, `verify:bundle` script, generated/hand component-name guard.
