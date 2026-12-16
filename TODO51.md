# Notention — TODO51: Post-look-#4 plan (successor to TODO50)

**Created:** 2026-12-16 (drafted at TODO50 #45 continuation).
**Status:** Planning only. Execution blocked until TODO50 §3 look-#4 verdict recorded (positive → motion polish; revise → refinement cycle; retire → scope change).

---

## 1. Mission

True and complete usability, ergonomics, demonstrability.
- **Usability**: notebook-parity default surface; progressive disclosure; nothing removed.
- **Ergonomics**: one chip language; proportional units; comfort (measure, hierarchy, data-ink); motion polish gated.
- **Demonstrability**: showcase gallery 48/48 always current; journeys gate green; demo-video stitch on demand.
- **Architecture & code quality**: consolidate, deduplicate, parameterize; eliminate test flake/cost; kernel-graph modelling only (no kernel work until Gate 3).

---

## 2. Work streams (priority order)

### 2.0 Motion polish (priority 1, post positive look-#4 verdict)
*Only starts after TODO50 §3 records a positive verdict on #45 captures.*

| Slice | Scope | Exit |
|-------|-------|------|
| 2.0.1 | Micro-interactions: press/tap ripple, hover→focus ring parity, transition durations from token scale (150ms base), reduced-motion respected | `pnpm uisg check` OK; showcase 48/48; no INP regression |
| 2.0.2 | Staggered list animations (FLIP where list reorders); rail section expand/collapse spring; modal enter/exit | `prefers-reduced-motion` disables all; TTI/INP budgets hold |
| 2.0.3 | Scroll-linked parallax for board/grid (subtle, opt-in via setting); timeline scrub preview | Perf lane green; setting persisted |
| 2.0.4 | Demo-video recapture + stitch (TODO50 §2.0 slice 3 track) | `demo-video-capture` + `demo-video-stitch` projects green |

### 2.1 Erasure of remaining paper-cuts (priority 1, parallel with 2.0)
*Bounded fixes from audit of #45 captures + TODO50 §2.5/UI-audit backlog.*

| Item | Fix | Gate |
|------|-----|------|
| App top-bar tools (Aa/rail/kebab) — still bare h-8 glyphs | Secondary chips at rest (same tokens) or tertiary if global chrome | showcase `settings-*` frames |
| HelpShortcutCard icon column — 3-col grid, icons not aligned | Icon chip column with fixed width; text wraps | showcase `help` frame |
| Settings tabs (18) — mnemonic icons added §2.9, but tab rows lack hover state | Subtle hover bg from token; active tab keeps accent bar | showcase `settings-*` frames |
| Empty-state CTA buttons — "Create your first note" primary, others ghost | Unified: primary for main CTA, secondary for alternatives | journeys `empty-state-*` |
| Toast gap prop uses px runtime value | Convert to rem at use-site (already tokenized in CSS) | typecheck + visual parity |

### 2.2 Test infrastructure overhaul (priority 1 — minimizes test time costs)
*Goal: deterministic, fast, single-command gates; eliminate flake/parallel-collapse.*

| Task | Detail | Savings |
|------|--------|---------|
| `pnpm verify` → single script orchestrating L0–L3 in optimal order | Lint→typecheck→units→optimize→uisg-check→journeys (serial chunks) | One command; no manual chunking |
| Playwright project consolidation | `showcase` = serial (SCREENSHOT_WORKERS=1); `journeys` = serial (--workers=1 --retries=0); `demo-video` = separate | No external-load collapse; predictable CI time |
| Journey registry as single source of truth | `optimize` build regenerates `journeys.ts`; runner reads dist; orphan detection in `uisg check` | 17 orphans deleted §2.25 never recur |
| Visual regression baseline in repo | `doc/screenshot/manifest.json` + `gallery.scene.ts` auto-updates; PR check compares | Screenshot diff in CI, not manual |
| Perf budget as CI gate (not preview-only) | `perf:budget --skip-browser` on every PR; browser run nightly | Real TTI/INP trend, no shared-box noise |
| Voice-capture fake recognizer → shared test util | One fixture for `DictateButton.test.tsx` + `voice-capture.spec.ts` | Deduplicated; easier to extend |

### 2.3 Architecture & code quality (priority 2 — graph modelling only until Gate 3)
*Consolidate, deduplicate, parameterize. No kernel work (Gate-3 §4).*

| Area | Target | Method |
|------|--------|--------|
| **Button/IconButton/Chip unification** | Single `ActionChip` component replacing: `Button size=xs variant=secondary`, `IconButton variant=secondary`, bare glyphs in `DetailChips`, `TagInput`, `NostrEventCard`, `NextStepStrip`, `MatchCard`, `PropertyChip` | Extract shared `ChipTokens` from `componentTokens.button.variants.secondary` + `iconButton.variants.secondary`; one render path |
| **Token system sweep** | Eliminate duplicate color/space tokens; single source in `styles/tokens.ts` | `grep -r 'var(--app-' --include='*.css' → consolidate` |
| **Generated surface parity** | `optimize` templates emit same chip language as hand-built | Template update §2.14/§2.27 pattern; `uisg optimize` exit 0 |
| **Hook consolidation** | `useMatches`, `useNextSteps`, `useOntologyMatching` → single `useNoteContext(noteId)` returning structured view | Reduces provider nesting; easier testing |
| **Type-safe event bus** | Replace `window.dispatchEvent('open-describe-it')` with typed `EventEmitter<DescribeItEvent>` | Eliminates stringly-typed coupling |
| **Dead code removal** | `grep -r 'TODO46\|TODO47\|TODO48' --include='*.tsx' → delete resolved` | Smaller bundle; clearer grep |

### 2.4 Demonstrability hardening (priority 2)
*Showcase always current; demo video reliable; journeys gate trustworthy.*

| Task | Detail |
|------|--------|
| Showcase scene parameterization | One `scene(name, setup, shots[])` helper; new scenes in 20 lines |
| Gallery index auto-build on every showcase run | `build-index.mjs` already does this; wire into `pnpm verify` |
| Demo video: capture + stitch as separate CI jobs | Avoids ENOENT interleaving (TODO50 #15) |
| Journey flake autopsy dashboard | `test-results/` → JSON → `strobe` insights; tag flakes with `flaky:` prefix |

### 2.5 Accessibility completeness (priority 2)
*axe 10/10 baseline held; extend to new surfaces.*

| Surface | Gap | Fix |
|---------|-----|-----|
| `HelpShortcutCard` | keyboard navigation in 3-col grid | `roving-tabindex` pattern |
| `CommandPalette` | screen-reader announcement on filter change | `aria-live` region |
| `MapPickerModal` | focus trap + landmark roles | `role=dialog`, `aria-modal` |
| `ExtractionStatusBadge` | color-only state (green/amber/red) | Add icon + text label |

---

### 2.6 Security hardening (priority 2)
*Eliminate XSS surface; CSP-ready.*

| Item | Current | Fix |
|------|---------|-----|
| `dangerouslySetInnerHTML` | 2 locations (`NicheSelectors`, `TemplatePlayground`) | Sanitize with DOMPurify or replace with safe rendering |
| Content Security Policy | None | Add `Content-Security-Policy` header (nonce-based for inline styles) |
| User-generated HTML in notes | Tiptap output directly rendered | Sanitize on save + render; allow-list tags/attrs |
| WebSocket/relay messages | No validation on receive | Schema-validate all inbound Nostr events (`zod` schemas exist) |

---

### 2.7 React 19 concurrent features (priority 2)
*React 19.3.1 available; adopt selective concurrent patterns.*

| Feature | Target | Benefit |
|---------|--------|---------|
| `useTransition` | Note list filtering, search, heavy computations | Non-blocking UI during expensive renders |
| `useDeferredValue` | Search input → filtered list | Decouple input responsiveness from list render |
| `useOptimistic` | Capture field, tag add/remove, detail chips | Instant perceived latency for mutations |
| `<Suspense>` boundaries | Expand beyond Help/DevBridge: editor, matching, settings subtrees | Streaming render, better loading UX |
| `React Compiler` (when stable) | Opt-in per component | Automatic memoization, remove manual `useMemo`/`useCallback` |

---

### 2.8 Error boundary expansion (priority 2)
*Single root `ErrorBoundary` only; add subtree isolation.*

| Subtree | Boundary | Fallback |
|---------|----------|----------|
| Editor (`EditorContent` + `HybridEditor`) | Wrap editor surface | "Editor unavailable — refresh to recover" + reload button |
| Matching rail (`NoteContextRail`) | Wrap rail sections | "Matches unavailable" inline, rail stays functional |
| Settings (`SettingsView`) | Per-tab boundary | Tab-specific error, other tabs usable |
| Network feed (`NetworkFeedHeader` + cards) | Wrap feed | "Feed unavailable — retry" button |
| Command palette | Wrap palette | "Palette unavailable — ESC to close" |

---

### 2.9 Bundle size & date-fns consolidation (priority 2)
*`date-fns` imported in 7 files (UI + core); tree-shaking works but consolidate.*

| Location | Imports | Action |
|----------|---------|--------|
| `ui/src/components/settings/AutoBackupSection.tsx` | `formatDistanceToNow, parseISO, isPast` | Move to shared `ui/src/utils/date.ts` |
| `ui/src/components/sidebar/useNoteDisplay.tsx` | `formatDistanceToNowStrict` | Use shared util |
| `ui/src/components/views/TimelineView.tsx` | `format, getDay, parse, startOfWeek` | Use shared util |
| `ui/src/components/ui/TimePickerModal.tsx` | `format, isValid, parseISO` | Use shared util |
| `ui/src/services/ai/LocalProvider.ts` | `addDays, format` | Use shared util |
| `ui/src/utils/propertyDisplay.ts` | `format, isValid, parseISO` | Use shared util |
| `core/src/utils/dateParsing.ts` | `addDays, nextFriday, format` | Use shared util (cross-pkg) |

**Target**: Single `date-fns` entry point, Vite tree-shakes unused; bundle audit with `vite-bundle-analyzer` in CI.

---

### 2.10 Context consolidation (priority 2)
*11 context providers → single `useNoteContext(noteId)` returning structured view.*

| Current context | Consumers | Consolidation target |
|-----------------|-----------|---------------------|
| `MatchingContext` | 1 | `useNoteContext().matches` |
| `SuggestionContext` | 1 | `useNoteContext().suggestions` |
| `ViewSelectionContext` | 1 | `useNoteContext().selection` |
| `ViewNotificationContext` | 1 | `useNoteContext().notifications` |
| `ViewLocationContext` | 1 | `useNoteContext().location` |
| `ViewUIStateContext` | 1 | `useNoteContext().uiState` |
| `ViewNavigationContext` | 1 | `useNoteContext().navigation` |
| `LiveContextContext` | 1 | `useNoteContext().live` |
| `SelectorRegistryContext` | 1 | `useNoteContext().selectors` |
| `ErrorHandlerContext` | 1 | `useNoteContext().errors` |

**Benefit**: Reduces provider nesting depth from ~8 to 1; easier testing; single subscription per note.

---

### 2.11 Test coverage expansion (priority 2)
*361 components, 33 test files (~9% coverage). Target: critical paths 100%, UI components 80%.*

| Area | Current | Target | Method |
|------|---------|--------|--------|
| `Button`/`IconButton`/`ActionChip` | Unit tests exist | 100% variants/sizes | Extend existing |
| `DetailChips`/`TagInput`/`PropertyChip` | No tests | 80% | New test files |
| `NoteContextRail` sections | No tests | 80% | Render each section |
| `CommandPalette` actions | No tests | 80% | Keyboard + click paths |
| `HelpSystem` guided flows | 42/42 guided-help | 100% | Already covered |
| Journeys (37 specs) | All green | Flake <1% | 2.2 infra fixes |

---

### 2.12 Performance optimization audit (priority 2)
*217 `useMemo`/`useCallback` across components; audit for over-memoization.*

| Component | Count | Action |
|-----------|-------|--------|
| `EditorManager` | 15 | Profile; keep only stable references |
| `BaseEditor` | 15 | Profile; keep only stable references |
| `HelpVideoPlayer` | 9 | Profile |
| `PropertyEditor` | 8 | Profile |
| `BaseList` | 8 | Profile |
| `TimelineView` | 7 | Profile |
| `HelpStepRenderer` | 7 | Profile |
| `PropertyBlock` | 6 | Profile |
| `useNoteDisplay` | 6 | Profile |
| `NotesView` | 6 | Profile |

**Method**: Remove memo, measure render count in dev; restore only where measurable benefit. Target: ≤50 total across codebase.

---

### 2.13 Type safety: eliminate explicit `any` (priority 2)
*14 files with explicit `any`; replace with proper types.*

| File | Count | Strategy |
|------|-------|----------|
| `ui/src/plugins/metaphor/MetaphorViewPlugin.tsx` | 14 | Define `PluginViewProps` interface |
| `ui/src/strategies/seamProps.ts` | 14 | Generic `SeamProps<T>` |
| `ui/src/plugins/PluginBuilder.ts` | 11 | Type plugin config schema |
| `ui/src/hooks/strategyResolverInit.ts` | 10 | Infer from strategy registry |
| `ui/src/hooks/useNetworkManagement.ts` | 6 | `NetworkProviderConfig` type |
| `ui/src/hooks/utils/useDebouncedCallback.ts` | 4 | Generic callback type |
| `ui/src/components/editor/configureSuggestions.ts` | 4 | `SuggestionConfig` interface |
| `ui/src/components/editor/extensions.ts` | 4 | `MentionCommandProps` type |
| `ui/src/components/properties/correctionSuggestions.ts` | 2 | `AttributeDef` from ontology |
| `ui/src/components/settings/NetworkManagementSection.tsx` | 3 | Nostr event types from core |

---

### 2.14 Dead code & TODO ref cleanup (priority 3)
*53 TODO refs in UI source; 45 in optimize; 6 in core. Remove resolved, file new for real work.*

| Source | Count | Action |
|--------|-------|--------|
| `ui/src` | 53 | Audit each: resolved → delete; real work → file TODO51 item |
| `optimize/src` | 45 | Same |
| `core/src` | 6 | Same |
| Generated dir | empty | Remove if unused; `uisg optimize` recreates |

**Tooling**: Add `lint:todos` script → `grep -r TODO` with allow-list; CI fails on new unapproved TODOs.

---

### 2.15 Bundle analysis in CI (priority 3)
*No automated bundle size tracking.*

| Tool | Integration |
|------|-------------|
| `vite-bundle-analyzer` | `pnpm build:analyze` → JSON report |
| `bundlesize` | CI gate: `main` bundle ≤305 KB gzipped (current baseline) |
| `source-map-explorer` | PR check: diff vs main, fail on >5% increase |

---

## 3. Gating & sequencing

```
look-#4 verdict (TODO50 §3)
    │
    ├─ positive → 2.0 motion polish + 2.1 paper-cuts (parallel, 2-week sprints)
    │                │
    │                └─ 2.2 test infra (ongoing, each PR)
    │                └─ 2.3 architecture (graph modelling; PR-sized)
    │                └─ 2.4 demonstrability (as scenes added)
    │                └─ 2.5 a11y (per surface)
    │                └─ 2.6 security (PR-sized, no verdict gate)
    │                └─ 2.7 React 19 (PR-sized, no verdict gate)
    │                └─ 2.8 error boundaries (PR-sized)
    │                └─ 2.9 bundle/date-fns (PR-sized)
    │                └─ 2.10 context consolidation (PR-sized)
    │                └─ 2.11 test coverage (ongoing)
    │                └─ 2.12 perf audit (PR-sized)
    │                └─ 2.13 type safety (PR-sized)
    │                └─ 2.14 dead code (PR-sized)
    │                └─ 2.15 bundle CI (infra)
    │
    ├─ revise → refinement cycle (new §2.x in TODO50, same pattern)
    │
    └─ retire → scope change (record in TODO51 §3, replan)
```

**No work starts before verdict.** This file is the plan; TODO50 remains the single current execution plan.

*Streams 2.6–2.15 are not verdict-gated; they can begin as PR-sized work once the tree is open for development (post positive verdict or parallel prep). Security (2.6) and type safety (2.13) are highest priority for immediate start.*

---

## 4. Test-time cost budget (guardrails)

| Lane | Current | Target | Mechanism |
|------|---------|--------|-----------|
| `pnpm verify` (full) | ~7 min (chunked manual) | ≤4 min (single script, parallel where safe) | Lint/typecheck parallel; units parallel; journeys serial |
| Showcase (48 frames) | 2.5 min (SCREENSHOT_WORKERS=1) | ≤2 min (workers=2 with relay isolation) | Port-per-worker (7000-7003) already works |
| Journeys (37 specs) | 3 min serial | ≤2 min (workers=2, retries=0) | Isolated dev-servers per worker |
| Perf budget (browser) | preview-only | CI gate (nightly) | GitHub Actions scheduled workflow |
| Bundle analysis | manual | CI gate (every PR) | `vite-bundle-analyzer` + `bundlesize` |
| Type safety check | manual | CI gate | `tsc --noEmit` + `lint:todos` |
| Security scan | none | CI gate | `npm audit` + custom `dangerouslySetInnerHTML` grep |

---

## 5. Acceptance criteria (definition of done)

| Stream | Criteria |
|--------|----------|
| 2.0 Motion | `prefers-reduced-motion` disables all; INP ≤30ms; showcase 48/48 no visual regression |
| 2.1 Paper-cuts | Zero bare-glyph controls in showcase frames; all CTAs chip-language |
| 2.2 Test infra | `pnpm verify` single command, green on clean main; flake rate <1% over 20 runs |
| 2.3 Architecture | `ActionChip` used in ≥8 locations; token duplicates = 0; dead TODO refs = 0 |
| 2.4 Demonstrability | Demo video capture+stitch green on demand; gallery index auto-current |
| 2.5 A11y | axe 10/10 all showcase frames; guided-help 42/42; next-steps-a11y 4/4 |
| 2.6 Security | 0 `dangerouslySetInnerHTML`; CSP header present; HTML sanitized on save/render |
| 2.7 React 19 | `useTransition`/`useDeferredValue` in ≥3 locations; Suspense on ≥4 subtrees |
| 2.8 Error boundaries | 5 subtree boundaries; each has actionable fallback |
| 2.9 Bundle | `date-fns` single entry; bundle ≤305 KB gzipped; CI gate on +5% |
| 2.10 Context | 11 providers → 1 `useNoteContext`; provider depth ≤2 |
| 2.11 Test coverage | Critical paths 100%; UI components 80%; journey flake <1% |
| 2.12 Perf audit | `useMemo`/`useCallback` ≤50 total; measurable benefit each |
| 2.13 Type safety | 0 explicit `any` in source (tests/dev excluded) |
| 2.14 Dead code | 0 unapproved TODO refs; `lint:todos` passes |
| 2.15 Bundle CI | `vite-bundle-analyzer` report on every PR |

---

## 6. Carried context (from TODO50)

- **Provider preference**: smallest model first, Gemini opt-in only (TODO49 #101).
- **Gate-3 items** (§4 TODO50): unchanged — P2.3 skeleton-fallback import, TODO41 waiver accelerants, 864-note corpus, README2, Tier 0–3 kernel gaps (graph modelling allowed).
- **Latency baseline** (§1.6): n=1 seeded; real-user sessions needed before claim.
- **Decision-1 resolver keep**: grep obligation at context/profile continuations.
- **Decision-5 layout-fixed residual**: control reachable in 390px journey.

---

## 7. Verification commands (updated for TODO51 gates)

```sh
# Single-command gate (target)
pnpm verify                          # L0–L3 orchestrated

# Current constituents (run individually until 2.2 lands)
pnpm uisg check                      # 0 findings
pnpm uisg analyze --strict           # agrees with check
pnpm --filter @notention/optimize test
pnpm --filter @notention/core test
pnpm --filter @notention/ui test
pnpm --filter @notention/ui exec tsc --noEmit
pnpm --filter @notention/ui typecheck:test
pnpm lint:fabricated
pnpm lint:schemas
pnpm optimize:check
pnpm lint:tone
pnpm exec tsx scripts/verify-param-visibility.ts

# Showcase (serial, workers=1)
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts --project=showcase \
  test/showcase/matching.scene.ts --workers=1 --reporter=list

# Journeys (serial, retries=0)
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts \
  --project=journeys --project=mobile --retries=0 --reporter=list

# Perf (preview on :4173; CI nightly)
pnpm perf:budget
LLAMA_MODEL_PATH=models/... pnpm perf:budget --skip-browser --runs=20

# Bundle analysis (2.9, 2.15)
pnpm --filter @notention/ui exec vite-bundle-analyzer
pnpm --filter @notention/ui exec bundlesize

# Security scan (2.6)
grep -r dangerouslySetInnerHTML ui/src --include=*.tsx | grep -v generated
npm audit --audit-level=high

# Type safety + TODO lint (2.13, 2.14)
pnpm --filter @notention/ui exec tsc --noEmit
pnpm lint:todos   # TODO: add script

# React 19 concurrent features check (2.7)
grep -r "useTransition\|useDeferredValue\|useOptimistic" ui/src --include=*.tsx

# Error boundary check (2.8)
grep -r "ErrorBoundary" ui/src/components --include=*.tsx | grep -v "export\|import"

# Context consolidation check (2.10)
grep -r "useContext" ui/src/components --include=*.tsx | grep -v generated

# Test coverage (2.11)
pnpm --filter @notention/ui exec vitest run --coverage
```

---

## 8. Continuation log (this file)

- #1 (2026-12-16): Plan drafted at TODO50 #45 continuation. Execution blocked on TODO50 §3 look-#4 verdict.

---

## 9. Dependency updates & maintenance (priority 1–2)

### 9.1 Security vulnerabilities (priority 1 — immediate)

| Vulnerability | Severity | Package | Path | Fix |
|---------------|----------|---------|------|-----|
| cross-spawn command injection (Windows) | Critical | cross-spawn | `agent>@modelcontextprotocol/sdk>cross-spawn` | Upgrade `@modelcontextprotocol/sdk` or pin cross-spawn ≥7.1.0 |
| protobufjs code injection | High | protobufjs | `cli>@xenova/transformers>onnxruntime-web>onnx-proto>protobufjs` | Upgrade `@xenova/transformers` or pin protobufjs ≥7.5.6 |

**Action**: `pnpm audit --audit-level=high` in CI verify job; fail on new critical/high.

### 9.2 Deprecated packages (priority 1 — remove/replace)

| Package | Status | Replacement |
|---------|--------|-------------|
| `@types/cytoscape` | Deprecated | Types now in `cytoscape` (v3.35+) |
| `@types/dompurify` | Deprecated | Types now in `dompurify` (v3.4+) |
| `@types/prosemirror-state` | Deprecated | Types now in `prosemirror-state` (v1.4+) |
| `@types/testing-library__jest-dom` | Deprecated | Types now in `@testing-library/jest-dom` (v6.6+) |
| `querystring` | Deprecated (Node.js) | Use `URLSearchParams` or `querystringify` |
| `@types/eventsource` (cli) | Deprecated | Types now in `eventsource` (v5+) |
| `@types/marked` (cli) | Deprecated | Types now in `marked` (v18+) |

### 9.3 Major version upgrades (priority 2 — planned)

| Package | Current | Latest | Risk | Notes |
|---------|---------|--------|------|-------|
| `zod` | 3.25.76 | 4.6.7 | High | Breaking API changes; coordinate across core/optimize/cli |
| `marked` | 4.3.0 | 18.4.2 | High | Major rewrite; CLI only |
| `ai` (ui) | 4.3.19 | 7.1.7 | Medium | `@ai-sdk/openai` 1.x → 4.x; verify streaming |
| `ai` (cli) | 4.0.0 | 7.1.7 | Medium | Same |
| `commander` (optimize) | 11.1.0 | 15.1.0 | Low | CLI only |
| `commander` (cli) | 10.0.1 | 15.1.0 | Low | CLI only |
| `glob` | 13.0.6 | 15.0.5 | Low | Breaking: `glob.sync` removed |
| `undici` | 6.29.1 | 8.14.1 | Low | Node fetch impl |
| `@noble/ciphers` | 1.3.0 | 2.5.0 | Medium | Core crypto; test encryption |
| `@noble/hashes` | 2.2.0 | 2.5.0 | Low | Core hashing |
| `better-sqlite3` | 13.1.1 | 13.2.0 | Low | Native rebuild |
| `@tiptap/*` | 3.33.0 | 3.35.2 | Low | Patch-level; safe |
| `@playwright/test` | 1.65.2 | 1.66.0 | Low | Test runner |
| `storybook` | 11.0.2 | 11.0.6 | Low | Dev only |
| `react-router-dom` | 7.15.0 | 7.18.7 | Low | Patch-level |
| `@typescript-eslint/*` | 8.74.0 | 8.76.0 | Low | Lint only |
| `date-fns` | 4.4.0 | 4.4.0 | None | Current |

### 9.4 Toolchain alignment (priority 2)

| Item | Current | Target | Action |
|------|---------|--------|--------|
| TypeScript | ui: 5.7.3; core/optimize/cli: 7.0.0 | 7.x (all) | Align ui to 7.x; verify `verbatimModuleSyntax` |
| Vite | 7.0.6 | 7.x | Current OK |
| Tailwind CSS | 4.3.5 | 4.x | Current OK (v4 uses CSS-first) |
| ESLint | 9.x (flat config) | 9.x | Already flat; verify `eslint.config.js` |
| React | 19.3.1 | 19.x | Current OK |
| pnpm | 9.x | 10.x | Check workspace support |
| Node.js | 22 (CI) | 22 LTS | Current OK |

### 9.5 Missing scripts (priority 1 — add to package.json)

| Script | Package | Purpose |
|--------|---------|---------|
| `lint:todos` | root | `grep -r TODO/FIXME/HACK` with allow-list; CI gate |
| `build:analyze` | ui | `vite-bundle-analyzer` → JSON report |
| `security:audit` | root | `pnpm audit --audit-level=high` + custom greps |
| `test:coverage` | ui | `vitest run --coverage` (v8 provider) |
| `verify:all` | root | Single-command `pnpm verify` (target for 2.2) |
| `typecheck:all` | root | `tsc --noEmit` across all packages |
| `deps:check` | root | `pnpm outdated --recursive` + deprecated check |

### 9.6 CI/CD enhancements (priority 1 — verify.yml)

| Enhancement | Location | Detail |
|-------------|----------|--------|
| Bundle size gate | verify.yml | Add `pnpm --filter @notention/ui exec bundlesize` step |
| Security audit | verify.yml | Add `pnpm security:audit` step |
| Type safety gate | verify.yml | Add `pnpm typecheck:all` step |
| Coverage reporting | verify.yml | Upload `coverage/` artifact; enforce ≥80% on critical paths |
| Dependency check | verify.yml | Add `pnpm deps:check` step (fail on deprecated) |
| Matrix shard parallelization | nightly.yml | Already 4 shards; verify `--skip-cached` works |
| Flake detection | verify.yml | Track flaky tests across runs; `pnpm test -- --retry=0` |

### 9.7 React 19 migration gaps (supplement to 2.7)

| Feature | Status | Files to update |
|---------|--------|-----------------|
| `useTransition` | Not used | Note list filter, search, heavy renders |
| `useDeferredValue` | Not used | Search input → filtered list |
| `useOptimistic` | Not used | Capture field, tag add/remove, detail chips |
| `useActionState` | Not used | Form submissions (editor, settings) |
| `<Suspense>` boundaries | Help/DevBridge only | Editor, matching rail, settings tabs, feed, palette |
| `React Compiler` | Not ready | Opt-in per component when stable |
| `forwardRef` cleanup | 14 usages | Ensure all leaf components forward ref |

### 9.8 Tailwind v4 / CSS architecture (priority 2)

| Item | Status | Action |
|------|--------|--------|
| CSS-first config | `index.css` @theme | Verify all tokens in `@theme`; no JS config |
| `text-ui-*` utilities | Defined in `@theme` | Audit usage; remove unused |
| Proportional units (rem) | Done §2.10 | Verify no px in design values |
| Dark mode | `class` strategy | Verify `dark:` variants work |
| Content detection | `index.css` @source | Ensure all component paths covered |

### 9.9 Performance budgets in CI (supplement to 4)

| Budget | Current | CI Gate |
|--------|---------|---------|
| Bundle (gzipped) | 305 KB | ≤305 KB (fail on +5%) |
| TTI (preview) | 519 ms | ≤600 ms (nightly, browser) |
| INP (preview) | 30 ms | ≤50 ms (nightly, browser) |
| LCP | Not measured | Add via `strobe` or Lighthouse CI |
| Idle CPU | 0.05% main | ≤0.1% (strobe 10s headless) |

### 9.10 Developer experience (priority 3)

| Improvement | Detail |
|-------------|--------|
| `pnpm dev` starts all workspaces | Single command for full stack |
| Hot reload for core changes | `tsup --watch` + Vite HMR |
| Storybook auto-docs | `@storybook/addon-docs` configured |
| Component playground | `ui/src/dev/KitGallery.tsx` expand |
| Debug logging | `localStorage.debug` pattern |
| Time-travel debugger | `ui/src/dev/TimeTravelDebugger.tsx` integrate |
| Profiler marks | `performance.mark` in critical paths |

---

## 10. Other improvements (priority 2–3)

### 10.1 Code quality & linting

| Improvement | Detail |
|-------------|--------|
| ESLint React 19 rules | Add `eslint-plugin-react-hooks@5` (already), `eslint-plugin-react@7.37` — verify `exhaustive-deps` catches all |
| TypeScript strict flags | Enable `noUncheckedIndexedAccess` (ui has), `exactOptionalPropertyTypes` (ui has), `noImplicitOverride`, `noPropertyAccessFromIndexSignature` |
| Import sorting | Add `eslint-plugin-import` with `import/order` rule |
| Unused exports | `eslint-plugin-unused-imports` — remove dead code |
| Consistent naming | `eslint-plugin-unicorn` — `consistent-destructuring`, `prefer-node-protocol` |
| JSDoc consistency | Require JSDoc on exported APIs; `eslint-plugin-jsdoc` |

### 10.2 Testing infrastructure

| Improvement | Detail |
|-------------|--------|
| Visual regression | `playwright-test-screenshots` or `pixelmatch` — compare showcase frames in CI |
| Accessibility CI | `axe-core/playwright` already; add `pnpm test:a11y` script running all showcase frames |
| Mutation testing | `stryker` — verify test quality on critical paths (matching, editor, capture) |
| Contract testing | `@notention/core` schemas → generated TypeScript; verify round-trip |
| Load testing | `k6` or `artillery` — simulate concurrent users on capture/match flows |
| Chaos testing | Randomly kill dev server mid-journey; verify recovery |

### 10.3 Documentation & knowledge

| Improvement | Detail |
|-------------|--------|
| API docs generation | `typedoc` → `docs/api/` — publish from CI |
| Architecture decision records | `docs/adr/` — one per major decision (provider, strategy, UI paradigm) |
| Component catalog | `storybook build` → static site; auto-deploy preview |
| Changelog automation | `changesets` or `conventional-changelog` — from commit messages |
| Release automation | `changesets publish` — version, changelog, npm publish |
| Contribution guide | `CONTRIBUTING.md` — PR template, commit style, test requirements |

### 10.4 Observability & debugging

| Improvement | Detail |
|-------------|--------|
| Structured logging | `pino` or `consola` — replace `console.*` (already 0 in source) |
| Error tracking | Sentry or self-hosted — capture production errors |
| Performance marks | `performance.mark` in capture, match, render paths |
| Bundle timeline | `vite-bundle-analyzer` historical — track size trends |
| Dependency graph | `madge` or `dependency-cruiser` — visualize imports, detect cycles |
| Runtime metrics | `web-vitals` — collect TTI, INP, CLS in production |

### 10.5 Architecture hardening

| Improvement | Detail |
|-------------|--------|
| Plugin system sandbox | `@notention/plugins` — isolate third-party code (iframe/worker) |
| Strategy serialization | Versioned strategy configs; migration on load |
| Offline-first | `localforage` + service worker — queue mutations, sync on reconnect |
| Multi-device sync | CRDT or operational transform — notes, settings, ontology |
| End-to-end encryption | `@noble/ciphers` — encrypt notes at rest, decrypt on device |
| Capability-based security | Fine-grained permissions per plugin/strategy |

### 10.6 Package publishing & distribution

| Improvement | Detail |
|-------------|--------|
| `@notention/core` npm publish | `prepublishOnly` builds; `exports` map in package.json |
| `@notention/ui` as library | Separate `ui:lib` build (no Vite, just `tsup`) |
| CLI binary | `pkg` already; add `npm` and `github releases` |
| Docker image | Multi-stage build — `node:22-alpine` base, `pnpm install --prod` |
| Homebrew formula | `brew tap notention/notention` — auto-update on release |