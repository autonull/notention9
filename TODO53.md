# Notention — TODO53: Post-TODO52 Remaining Work Consolidation

**Created:** 2026-12-23 (successor to TODO52).  
**Status:** TODO52 Phases 1, 2, 3, 5 ✅ COMPLETE. Phase 4 (Test Coverage) deferred here. P1 (Motion/Polish) blocked on look-#4 verdict.

---

## 1. Mission (Carried from TODO52)

Ship a performant, well-tested, demonstrable notebook-parity experience.

- **Performance**: ≤50 useMemo/useCallback; bundle ≤305 KB gzipped (✅ 162.8 KB); CI-gated budgets.
- **Testing**: `pnpm verify:all` single command; critical paths 100%; UI components 80%; flake <1%.
- **Demonstrability**: Showcase gallery auto-current; demo video reliable; journeys trustworthy.
- **Architecture**: Single `useNoteContext` for all note-scoped state; property editors migrated; no duplicate tokens.

---

## 2. Remaining Work (Prioritized)

### 2.1 P2b: Perf Audit Finish — useMemo/useCallback ≤50 🟡 **HIGH PRIORITY**
**Current:** 88 across components (down from 257→179→107→93→88).  
**Target:** ≤50 with measurable benefit each (hot-path production code only).

| Area | Count | Action |
|------|-------|--------|
| `contexts/` | 9 | `NoteContext` 9 — consolidated value memo (verify each needed) |
| `hooks/` | 4 | `useStrategyResolver` 2, `useAIAlign` 2 — audit |
| `editor/` | 11 | `HybridEditor` 3, `TiptapEditor` 2, `TemplateSelector` 1, `PropertyChip` 1 — profile |
| `settings/` | 14 | `SettingsWizard` 5, `LabelsTab` 5, `ShortcutsTab` 2, `RelayManagementSection` 2, `NostrTab` 2 — audit |
| `editors/` (generated) | 15 | `PropertyEditorMobile` 5, `DescribeItComposer` 5, `EditorManager` 5 — **low priority** |
| `help/` | 7 | `HelpSearch` 5, `HelpInteractiveDemo` 5 (static) — keep only search debounce |
| `views/` | 2 | `SettingsView` 2 — profile |
| `note/` | 3 | `NoteContextRail` 3 — verify `receiptTimelineFor` memo needed |
| `next-steps/` | 2 | `NextStepsDrawer` 2 — audit |
| `dev/` | 10 | `GraphEditor` 5, `SkeletonRenderer` 2, `FlagsPanel` 2 — **dev only, lowest priority** |
| `properties/` | 6 | `BasePropertyWidget` 3, `UnifiedSelector` 3 — audit |
| `ui/` | 4 | `ResizablePane` 3, `BasePanel` 0 — audit |
| `plugins/` | 0 | `PluginSystemProvider` — audit |

**Method:** Remove memo, measure render count in dev; restore only where measurable benefit.  
**Exit:** `grep -r "useMemo\|useCallback" ui/src --include="*.tsx" | grep -v test | wc -l` → ≤50 (hot-path only).

---

### 2.2 Phase 4: Test Coverage & Flake Hardening 🟡 **MEDIUM PRIORITY**
**Current:** ~35% coverage (323 UI tests, 1255 core tests, 323 optimize tests passing).  
**Target:** Critical paths 100%, UI components 80%, journey flake <1% (20 runs local).

| Task | Detail | Exit |
|------|--------|------|
| **4.1 Critical path unit tests** | `Button`/`IconButton`/`ActionChip` 100%; `NoteContextRail` sections, `CommandPalette` actions 80% | Coverage targets met |
| **4.2 Integration tests** | Editor flows, property extraction, sync, Nostr round-trips | Key flows covered |
| **4.3 Journey flake hardening** | Local `pnpm test:e2e` 20 runs; flake <1% | Flake rate <1% |
| **4.4 Coverage reporting** | `pnpm --filter @notention/ui exec vitest run --coverage` with thresholds | CI-gated minimums |

---

### 2.3 P1 (Post look-#4 Verdict) ⏸ **BLOCKED**
| Slice | Scope |
|-------|-------|
| **4.1 Motion polish** | Micro-interactions, stagger, scroll parallax |
| **4.2 Paper-cuts** | Bare glyphs→chips, HelpSearch 3-col, Settings hover, Empty CTAs, Toast gap |
| **4.3 Demonstrability** | `scene()` helper, gallery auto-build, demo video capture/stitch, flake dashboard |
| **4.4 A11y** | HelpSearch roving tabindex, CommandPalette aria-live, MapPicker focus trap, ExtractionStatusBadge icon+text |

---

### 2.4 P3 (Nice to Have) 🔵 **BACKLOG**
| Area | Items |
|------|-------|
| **Code quality** | ESLint React 19 rules, import sorting, unused imports, naming, JSDoc |
| **Testing infra** | Visual regression, a11y CI, mutation testing, contract testing, load/chaos |
| **Documentation** | API docs (typedoc), ADRs, component catalog, changelog automation, releases |
| **Observability** | Structured logging (pino), error tracking (Sentry), perf marks, bundle timeline, dep graph, web-vitals |
| **Architecture hardening** | Plugin sandbox, strategy serialization, offline-first, multi-device sync, E2E encryption, capability security |
| **Package publishing** | @notention/core npm, @notention/ui lib build, CLI binary (npm/GH releases), Docker, Homebrew |

---

## 3. Carried Context (from TODO50/TODO51/TODO52)

- **Provider preference**: smallest model first, Gemini opt-in only (TODO49 #101).
- **Gate-3 items** (§4 TODO50): unchanged — P2.3 skeleton-fallback import, TODO41 waiver accelerants, 864-note corpus, README2, Tier 0–3 kernel gaps (graph modelling allowed).
- **Latency baseline** (§1.6): n=1 seeded; real-user sessions needed before claim.
- **Decision-1 resolver keep**: grep obligation at context/profile continuations.
- **Decision-5 layout-fixed residual**: control reachable in 390px journey.
- **TS strict flags**: exactOptionalPropertyTypes, noUncheckedIndexedAccess, noImplicitReturns, noFallthroughCasesInSwitch, noImplicitOverride, noPropertyAccessFromIndexSignature enabled.

---

## 4. Verification Commands

```sh
# P2b: Perf audit (≤50 useMemo/useCallback)
grep -r "useMemo\|useCallback" ui/src --include="*.tsx" | grep -v test | wc -l

# Phase 4: Tests
pnpm --filter @notention/ui exec vitest run --coverage  # 100% critical, 80% UI
pnpm --filter @notention/ui exec playwright test --project=journeys --retries=0 --reporter=list  # Flake check

# P1 (post verdict)
grep -r "useTransition\|useDeferredValue\|useOptimistic\|useActionState" ui/src --include="*.tsx"
pnpm --filter @notention/ui exec playwright test --config test/playwright.config.ts --project=showcase --workers=1
```

---

## 5. Continuation Log

- #43 (2026-12-23): **TODO52 Phase 4 deferred to TODO53** — Test coverage work moved here. P2b perf audit (88→≤50) is now highest priority. TODO52 Phases 1, 2, 3, 5 complete.