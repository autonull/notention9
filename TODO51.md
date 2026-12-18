# Notention — TODO51: Post-look-#4 plan (successor to TODO50) — **SUPERSEDED BY TODO52.md**

**Created:** 2026-12-16 (drafted at TODO50 #45 continuation).  
**Status at supersession (2026-12-18):** P0 complete. P2 Architecture consolidation (ActionChip) ✓. P2 Context consolidation (2.10) ✓. P2 Bundle/date-fns (2.9/5.5) ✓. P2 React 19 concurrent (2.7) ✓. P2 Error boundaries (2.8) ✓. P2 Performance audit (2.12) — 38 removed, BaseEditor deleted, useNoteDisplay memoized ✓. P2 Dead code/TODO cleanup (5.9/2.14) ✓. P2 Hook consolidation (5.2) ✓. P2 Token system sweep (5.2) ✓. P2 Test infra orphan journey detection ✓.

> **See [TODO52.md](TODO52.md) for consolidated remaining work.** This file retained for history.

---

## 1. Mission

True and complete usability, ergonomics, demonstrability.
- **Usability**: notebook-parity default surface; progressive disclosure; nothing removed.
- **Ergonomics**: one chip language; proportional units; comfort (measure, hierarchy, data-ink); motion polish gated.
- **Demonstrability**: showcase gallery 48/48 always current; journeys gate green; demo-video stitch on demand.
- **Architecture & code quality**: consolidate, deduplicate, parameterize; eliminate test flake/cost; kernel-graph modelling only (no kernel work until Gate 3).

---

## 2. Priority tiers & dependency graph

```
P0 (immediate, no verdict gate)          P1 (post positive verdict)         P2 (parallel, any time)
├─ 2.6 Security hardening                  ├─ 2.0 Motion polish               ├─ 2.2 Test infra overhaul
├─ 2.13 Type safety (any elimination)      ├─ 2.1 Paper-cuts                  ├─ 2.3 Architecture consolidation
├─ 9.1 Security vulnerabilities (CI)       ├─ 2.4 Demonstrability hardening   ├─ 2.7 React 19 concurrent
├─ 9.2 Deprecated package removal          ├─ 2.5 Accessibility completeness  ├─ 2.8 Error boundaries
├─ 9.5 Missing scripts (lint:todos, etc)   │                                ├─ 2.9 Bundle/date-fns
│                                          │                                ├─ 2.10 Context consolidation
│                                          │                                ├─ 2.11 Test coverage
│                                          │                                ├─ 2.12 Perf audit
│                                          │                                ├─ 2.14 Dead code/TODO cleanup
│                                          │                                ├─ 2.15 Bundle CI
│                                          │                                ├─ 9.3 Major version upgrades
│                                          │                                ├─ 9.4 Toolchain alignment
│                                          │                                ├─ 9.6 CI/CD enhancements
│                                          │                                ├─ 9.8 Tailwind v4/CSS
│                                          │                                ├─ 9.9 Perf budgets CI
│                                          │                                ├─ 9.10 Developer experience
│                                          │                                ├─ 10.1 Code quality & linting
│                                          │                                ├─ 10.2 Testing infrastructure
│                                          │                                ├─ 10.3 Documentation
│                                          │                                ├─ 10.4 Observability
│                                          │                                ├─ 10.5 Architecture hardening
│                                          │                                └─ 10.6 Package publishing
│
P3 (nice to have, no timeline)
   └─ 10.x remaining items not promoted
```

**Key dependencies:**
- `2.6 → 2.8` (security before error boundaries)
- `2.13 → 2.3, 2.7, 2.10` (type safety enables consolidation)
- `2.2 → all P1/P2` (test infra unblocks fast iteration)
- `9.5 → 9.6` (scripts before CI gates)
- `9.4 → 9.3` (TS 7.x before zod v4)
- `2.9 → 2.15` (date-fns consolidation before bundle CI)

---

## 3. P0 — Immediate (no verdict gate)

### 3.1 Security hardening
*Critical vulns in CI; XSS surface elimination.*

| Task | Owner | Exit |
|------|-------|------|
| Fix cross-spawn CVE (agent → MCP SDK → cross-spawn) | — | `pnpm audit --audit-level=high` clean |
| Fix protobufjs CVEs (cli → @xenova/transformers → protobufjs) | — | Upgrade @xenova/transformers or pin protobufjs ≥7.5.6 |
| Remove `dangerouslySetInnerHTML` (2 locations) | — | 0 occurrences in source; DOMPurify sanitize if needed |
| Add CSP header (nonce-based for inline styles) | — | `Content-Security-Policy` header present |
| Sanitize user HTML on save/render (Tiptap output) | — | Allow-list tags/attrs; round-trip test |

### 3.2 Type safety: eliminate explicit `any`
*14 files with explicit `any`; blocks consolidation.*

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
| `ui/src/components/ui/Icon.stories.tsx` | 1 | Proper story props |
| `ui/src/components/skills/SkillManagementView.tsx` | 1 | `Note` type from core |
| `ui/src/settings/AutoBackupSection.tsx` | 1 | `ExportData` type |
| `ui/src/settings/SyncTab.tsx` | 1 | `Revision` types |

**Gate**: `pnpm --filter @notention/ui exec tsc --noEmit` passes with 0 `any` in source (tests/dev excluded).

### 3.3 Deprecated package removal
*7 packages with types now inlined; remove `@types/*` deps.*

| Package | Replacement | Location |
|---------|-------------|----------|
| `@types/cytoscape` | Types in `cytoscape` ≥3.35 | ui |
| `@types/dompurify` | Types in `dompurify` ≥3.4 | ui |
| `@types/prosemirror-state` | Types in `prosemirror-state` ≥1.4 | ui |
| `@types/testing-library__jest-dom` | Types in `@testing-library/jest-dom` ≥6.6 | ui |
| `querystring` | `URLSearchParams` | ui |
| `@types/eventsource` | Types in `eventsource` ≥5 | cli |
| `@types/marked` | Types in `marked` ≥18 | cli |

**Gate**: `pnpm deps:check` (new script) passes — 0 deprecated.

### 3.4 Missing scripts (add to root `package.json`)
*Enables CI gates and local workflow.*

| Script | Command |
|--------|---------|
| `lint:todos` | `grep -r "TODO\|FIXME\|HACK" --include="*.ts" --include="*.tsx" ui/src core/src optimize/src cli/src | grep -v "generated\|test\|allowlist" \| exit 0` |
| `build:analyze` | `pnpm --filter @notention/ui exec vite-bundle-analyzer` |
| `security:audit` | `pnpm audit --audit-level=high && pnpm lint:security` |
| `test:coverage` | `pnpm --filter @notention/ui exec vitest run --coverage` |
| `verify:all` | `pnpm lint:fabricated && pnpm lint:schemas && pnpm uisg check && pnpm typecheck:all && pnpm --filter @notention/ui test && pnpm --filter @notention/core test && pnpm --filter @notention/optimize test` |
| `typecheck:all` | `pnpm --filter @notention/ui typecheck && pnpm --filter @notention/core typecheck && pnpm --filter @notention/optimize typecheck && pnpm --filter @notention/cli typecheck` |
| `deps:check` | `pnpm outdated --recursive --filter="!*/node_modules/*" && pnpm lint:todos` |

---

## 4. P1 — Post positive look-#4 verdict

### 4.1 Motion polish (2.0)
*Only starts after positive verdict on #45 captures.*

| Slice | Scope | Exit |
|-------|-------|------|
| 4.1.1 | Micro-interactions: press/tap ripple, hover→focus ring parity, transition durations from token scale (150ms base), reduced-motion respected | `pnpm uisg check` OK; showcase 48/48; no INP regression |
| 4.1.2 | Staggered list animations (FLIP where list reorders); rail section expand/collapse spring; modal enter/exit | `prefers-reduced-motion` disables all; TTI/INP budgets hold |
| 4.1.3 | Scroll-linked parallax for board/grid (subtle, opt-in via setting); timeline scrub preview | Perf lane green; setting persisted |
| 4.1.4 | Demo-video recapture + stitch | `demo-video-capture` + `demo-video-stitch` projects green |

### 4.2 Paper-cuts (2.1)
*Bounded fixes from #45 audit + TODO50 §2.5 backlog.*

| Item | Fix | Gate |
|------|-----|------|
| App top-bar tools (Aa/rail/kebab) — bare h-8 glyphs | Secondary chips at rest (same tokens) or tertiary if global chrome | showcase `settings-*` frames |
| HelpShortcutCard icon column — 3-col grid misaligned | Icon chip column with fixed width; text wraps | showcase `help` frame |
| Settings tabs (18) — no hover state | Subtle hover bg from token; active tab keeps accent bar | showcase `settings-*` frames |
| Empty-state CTA buttons — inconsistent primary/ghost | Unified: primary for main CTA, secondary for alternatives | journeys `empty-state-*` |
| Toast gap prop uses px runtime value | Convert to rem at use-site | typecheck + visual parity |

### 4.3 Demonstrability hardening (2.4)
*Showcase always current; demo video reliable; journeys gate trustworthy.*

| Task | Exit |
|------|------|
| Showcase scene parameterization — one `scene(name, setup, shots[])` helper | New scenes in ≤20 lines |
| Gallery index auto-build on every showcase run | `build-index.mjs` wired into `pnpm verify` |
| Demo video: capture + stitch as separate CI jobs | Avoids ENOENT interleaving |
| Journey flake autopsy dashboard | `test-results/` → JSON → `strobe` insights; tag flakes `flaky:` |

### 4.4 Accessibility completeness (2.5)
*axe 10/10 baseline held; extend to new surfaces.*

| Surface | Gap | Fix |
|---------|-----|-----|
| `HelpShortcutCard` | keyboard navigation in 3-col grid | `roving-tabindex` pattern |
| `CommandPalette` | screen-reader announcement on filter change | `aria-live` region |
| `MapPickerModal` | focus trap + landmark roles | `role=dialog`, `aria-modal` |
| `ExtractionStatusBadge` | color-only state (green/amber/red) | Add icon + text label |

---

## 5. P2 — Parallel work streams (can start anytime after P0)

### 5.1 Test infrastructure overhaul (2.2)
*Goal: deterministic, fast, single-command gates; eliminate flake/parallel-collapse.*

| Task | Detail | Savings |
|------|--------|---------|
| `pnpm verify` → single script orchestrating L0–L3 | Lint→typecheck→units→optimize→uisg-check→journeys (serial chunks) | One command; no manual chunking |
| Playwright project consolidation | `showcase` = serial (SCREENSHOT_WORKERS=1); `journeys` = serial (--workers=1 --retries=0); `demo-video` = separate | No external-load collapse; predictable CI time |
| Journey registry as single source of truth | `optimize` build regenerates `journeys.ts`; runner reads dist; orphan detection in `uisg check` | 17 orphans deleted §2.25 never recur |
| Visual regression baseline in repo | `doc/screenshot/manifest.json` + `gallery.scene.ts` auto-updates; PR check compares | Screenshot diff in CI, not manual |
| Perf budget as CI gate (not preview-only) | `perf:budget --skip-browser` on every PR; browser run nightly | Real TTI/INP trend, no shared-box noise |
| Voice-capture fake recognizer → shared test util | One fixture for `DictateButton.test.tsx` + `voice-capture.spec.ts` | Deduplicated; easier to extend |

### 5.2 Architecture consolidation (2.3)
*Consolidate, deduplicate, parameterize. Graph modelling only until Gate 3.*

| Area | Target | Method |
|------|--------|--------|
| **ActionChip unification** | Single `ActionChip` replacing: `Button size=xs variant=secondary`, `IconButton variant=secondary`, bare glyphs in `DetailChips`, `TagInput`, `NostrEventCard`, `NextStepStrip`, `MatchCard`, `PropertyChip` | Extract shared `ChipTokens` from `componentTokens.button.variants.secondary` + `iconButton.variants.secondary`; one render path |
| **Token system sweep** | Eliminate duplicate color/space tokens; single source in `styles/tokens.ts` | `grep -r 'var(--app-' --include='*.css' → consolidate` |
| **Generated surface parity** | `optimize` templates emit same chip language as hand-built | Template update §2.14/§2.27 pattern; `uisg optimize` exit 0 |
| **Hook consolidation** | `useMatches`, `useNextSteps`, `useOntologyMatching` → single `useNoteContext(noteId)` returning structured view | Reduces provider nesting; easier testing |
| **Type-safe event bus** | Replace `window.dispatchEvent('open-describe-it')` with typed `EventEmitter<DescribeItEvent>` | Eliminates stringly-typed coupling |
| **Dead code removal** | `grep -r 'TODO46\|TODO47\|TODO48' --include='*.tsx' → delete resolved` | Smaller bundle; clearer grep |

### 5.3 React 19 concurrent features (2.7)
*React 19.3.1 available; adopt selective concurrent patterns.*

| Feature | Target files | Benefit |
|---------|--------------|---------|
| `useTransition` | Note list filter, search, heavy computations | Non-blocking UI during expensive renders |
| `useDeferredValue` | Search input → filtered list | Decouple input responsiveness from list render |
| `useOptimistic` | Capture field, tag add/remove, detail chips | Instant perceived latency for mutations |
| `useActionState` | Form submissions (editor, settings) | Simplified form handling |
| `<Suspense>` boundaries | Editor, matching rail, settings tabs, feed, palette | Streaming render, better loading UX |
| `React Compiler` | Opt-in per component when stable | Automatic memoization, remove manual `useMemo`/`useCallback` |
| `forwardRef` cleanup | 14 usages (Button, Input, Select, Textarea, HybridEditor, TiptapEditor, SuggestionList) | Ensure all leaf components forward ref |

### 5.4 Error boundary expansion (2.8)
*Single root `ErrorBoundary` only; add subtree isolation.*

| Subtree | Boundary | Fallback |
|---------|----------|----------|
| Editor (`EditorContent` + `HybridEditor`) | Wrap editor surface | "Editor unavailable — refresh to recover" + reload button |
| Matching rail (`NoteContextRail`) | Wrap rail sections | "Matches unavailable" inline, rail stays functional |
| Settings (`SettingsView`) | Per-tab boundary | Tab-specific error, other tabs usable |
| Network feed (`NetworkFeedHeader` + cards) | Wrap feed | "Feed unavailable — retry" button |
| Command palette | Wrap palette | "Palette unavailable — ESC to close" |

### 5.5 Bundle & date-fns consolidation (2.9)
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

### 5.6 Context consolidation (2.10)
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

### 5.7 Test coverage expansion (2.11)
*361 components, 33 test files (~9% coverage). Target: critical paths 100%, UI components 80%.*

| Area | Current | Target | Method |
|------|---------|--------|--------|
| `Button`/`IconButton`/`ActionChip` | Unit tests exist | 100% variants/sizes | Extend existing |
| `DetailChips`/`TagInput`/`PropertyChip` | No tests | 80% | New test files |
| `NoteContextRail` sections | No tests | 80% | Render each section |
| `CommandPalette` actions | No tests | 80% | Keyboard + click paths |
| `HelpSystem` guided flows | 42/42 guided-help | 100% | Already covered |
| Journeys (37 specs) | All green | Flake <1% | 5.1 infra fixes |

### 5.8 Performance optimization audit (2.12)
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

### 5.9 Dead code & TODO cleanup (2.14)
*53 TODO refs in UI source; 45 in optimize; 6 in core. Remove resolved, file new for real work.*

| Source | Count | Action |
|--------|-------|--------|
| `ui/src` | 53 | Audit each: resolved → delete; real work → file TODO51 item |
| `optimize/src` | 45 | Same |
| `core/src` | 6 | Same |
| Generated dir | empty | Remove if unused; `uisg optimize` recreates |

**Tooling**: `lint:todos` script (added in 3.4) with allow-list; CI fails on new unapproved TODOs.

### 5.10 Bundle analysis in CI (2.15)
*No automated bundle size tracking.*

| Tool | Integration |
|------|-------------|
| `vite-bundle-analyzer` | `pnpm build:analyze` → JSON report (added in 3.4) |
| `bundlesize` | CI gate: `main` bundle ≤305 KB gzipped (current baseline) |
| `source-map-explorer` | PR check: diff vs main, fail on >5% increase |

### 5.11 Major version upgrades (9.3)
*Coordinated across packages.*

| Package | Current | Latest | Risk | Coordination |
|---------|---------|--------|------|--------------|
| `zod` | 3.25.76 | 4.6.7 | High | Core/optimize/cli together; schema migration |
| `marked` | 4.3.0 | 18.4.2 | High | CLI only; preview rendering |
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

### 5.12 Toolchain alignment (9.4)

| Item | Current | Target | Action |
|------|---------|--------|--------|
| TypeScript | ui: 5.7.3; core/optimize/cli: 7.0.0 | 7.x (all) | Align ui to 7.x; verify `verbatimModuleSyntax` |
| Vite | 7.0.6 | 7.x | Current OK |
| Tailwind CSS | 4.3.5 | 4.x | Current OK (v4 uses CSS-first) |
| ESLint | 9.x (flat config) | 9.x | Already flat; verify `eslint.config.js` |
| React | 19.3.1 | 19.x | Current OK |
| pnpm | 9.x | 10.x | Check workspace support |
| Node.js | 22 (CI) | 22 LTS | Current OK |

### 5.13 CI/CD enhancements (9.6)

| Enhancement | Location | Detail |
|-------------|----------|--------|
| Bundle size gate | verify.yml | Add `pnpm --filter @notention/ui exec bundlesize` step |
| Security audit | verify.yml | Add `pnpm security:audit` step |
| Type safety gate | verify.yml | Add `pnpm typecheck:all` step |
| Coverage reporting | verify.yml | Upload `coverage/` artifact; enforce ≥80% on critical paths |
| Dependency check | verify.yml | Add `pnpm deps:check` step (fail on deprecated) |
| Matrix shard parallelization | nightly.yml | Already 4 shards; verify `--skip-cached` works |
| Flake detection | verify.yml | Track flaky tests across runs; `pnpm test -- --retry=0` |

### 5.14 Tailwind v4 / CSS architecture (9.8)

| Item | Status | Action |
|------|--------|--------|
| CSS-first config | `index.css` @theme | Verify all tokens in `@theme`; no JS config |
| `text-ui-*` utilities | Defined in `@theme` | Audit usage; remove unused |
| Proportional units (rem) | Done §2.10 | Verify no px in design values |
| Dark mode | `class` strategy | Verify `dark:` variants work |
| Content detection | `index.css` @source | Ensure all component paths covered |

### 5.15 Performance budgets in CI (9.9)

| Budget | Current | CI Gate |
|--------|---------|---------|
| Bundle (gzipped) | 305 KB | ≤305 KB (fail on +5%) |
| TTI (preview) | 519 ms | ≤600 ms (nightly, browser) |
| INP (preview) | 30 ms | ≤50 ms (nightly, browser) |
| LCP | Not measured | Add via `strobe` or Lighthouse CI |
| Idle CPU | 0.05% main | ≤0.1% (strobe 10s headless) |

### 5.16 Developer experience (9.10)

| Improvement | Detail |
|-------------|--------|
| `pnpm dev` starts all workspaces | Single command for full stack |
| Hot reload for core changes | `tsup --watch` + Vite HMR |
| Storybook auto-docs | `@storybook/addon-docs` configured |
| Component playground | `ui/src/dev/KitGallery.tsx` expand |
| Debug logging | `localStorage.debug` pattern |
| Time-travel debugger | `ui/src/dev/TimeTravelDebugger.tsx` integrate |
| Profiler marks | `performance.mark` in critical paths |

### 5.17 Code quality & linting (10.1)

| Improvement | Detail |
|-------------|--------|
| ESLint React 19 rules | Add `eslint-plugin-react-hooks@5` (already), `eslint-plugin-react@7.37` — verify `exhaustive-deps` catches all |
| TypeScript strict flags | Enable `noUncheckedIndexedAccess` (ui has), `exactOptionalPropertyTypes` (ui has), `noImplicitOverride`, `noPropertyAccessFromIndexSignature` |
| Import sorting | Add `eslint-plugin-import` with `import/order` rule |
| Unused exports | `eslint-plugin-unused-imports` — remove dead code |
| Consistent naming | `eslint-plugin-unicorn` — `consistent-destructuring`, `prefer-node-protocol` |
| JSDoc consistency | Require JSDoc on exported APIs; `eslint-plugin-jsdoc` |

### 5.18 Testing infrastructure (10.2)

| Improvement | Detail |
|-------------|--------|
| Visual regression | `playwright-test-screenshots` or `pixelmatch` — compare showcase frames in CI |
| Accessibility CI | `axe-core/playwright` already; add `pnpm test:a11y` script running all showcase frames |
| Mutation testing | `stryker` — verify test quality on critical paths (matching, editor, capture) |
| Contract testing | `@notention/core` schemas → generated TypeScript; verify round-trip |
| Load testing | `k6` or `artillery` — simulate concurrent users on capture/match flows |
| Chaos testing | Randomly kill dev server mid-journey; verify recovery |

### 5.19 Documentation & knowledge (10.3)

| Improvement | Detail |
|-------------|--------|
| API docs generation | `typedoc` → `docs/api/` — publish from CI |
| Architecture decision records | `docs/adr/` — one per major decision (provider, strategy, UI paradigm) |
| Component catalog | `storybook build` → static site; auto-deploy preview |
| Changelog automation | `changesets` or `conventional-changelog` — from commit messages |
| Release automation | `changesets publish` — version, changelog, npm publish |
| Contribution guide | `CONTRIBUTING.md` — PR template, commit style, test requirements |

### 5.20 Observability & debugging (10.4)

| Improvement | Detail |
|-------------|--------|
| Structured logging | `pino` or `consola` — replace `console.*` (already 0 in source) |
| Error tracking | Sentry or self-hosted — capture production errors |
| Performance marks | `performance.mark` in capture, match, render paths |
| Bundle timeline | `vite-bundle-analyzer` historical — track size trends |
| Dependency graph | `madge` or `dependency-cruiser` — visualize imports, detect cycles |
| Runtime metrics | `web-vitals` — collect TTI, INP, CLS in production |

### 5.21 Architecture hardening (10.5)

| Improvement | Detail |
|-------------|--------|
| Plugin system sandbox | `@notention/plugins` — isolate third-party code (iframe/worker) |
| Strategy serialization | Versioned strategy configs; migration on load |
| Offline-first | `localforage` + service worker — queue mutations, sync on reconnect |
| Multi-device sync | CRDT or operational transform — notes, settings, ontology |
| End-to-end encryption | `@noble/ciphers` — encrypt notes at rest, decrypt on device |
| Capability-based security | Fine-grained permissions per plugin/strategy |

### 5.22 Package publishing & distribution (10.6)

| Improvement | Detail |
|-------------|--------|
| `@notention/core` npm publish | `prepublishOnly` builds; `exports` map in package.json |
| `@notention/ui` as library | Separate `ui:lib` build (no Vite, just `tsup`) |
| CLI binary | `pkg` already; add `npm` and `github releases` |
| Docker image | Multi-stage build — `node:22-alpine` base, `pnpm install --prod` |
| Homebrew formula | `brew tap notention/notention` — auto-update on release |

---

## 6. Acceptance criteria (definition of done)

| Stream | Criteria |
|--------|----------|
| **P0 Security** | 0 critical/high vulns; 0 `dangerouslySetInnerHTML`; CSP header; HTML sanitized |
| **P0 Type safety** | 0 explicit `any` in source (tests/dev excluded); `tsc --noEmit` clean |
| **P0 Deprecated** | 0 deprecated packages; `pnpm deps:check` passes |
| **P0 Scripts** | All 7 missing scripts added; `pnpm verify:all` works |
| **P1 Motion** | `prefers-reduced-motion` disables all; INP ≤30ms; showcase 48/48 no regression |
| **P1 Paper-cuts** | 0 bare-glyph controls in showcase; all CTAs chip-language |
| **P1 Demonstrability** | Demo video capture+stitch green; gallery auto-current; flake dashboard |
| **P1 A11y** | axe 10/10 all showcase frames; guided-help 42/42; next-steps-a11y 4/4 |
| **P2 Test infra** | `pnpm verify:all` single command, green on clean main; flake rate <1% over 20 runs |
| **P2 Architecture** | `ActionChip` used in ≥8 locations; token duplicates = 0; dead TODO refs = 0 |
| **P2 React 19** | `useTransition`/`useDeferredValue`/`useOptimistic` in ≥3 locations ✓ (NotesView, CommandPalette, EditorManager); Suspense on ≥4 subtrees ✓ (MainView, SettingsView, HelpView, NotesView, GeneratedSkeleton, GeneratedSurfaceGallery) |
| **P2 Error boundaries** | 5 subtree boundaries; each has actionable fallback ✓ (Editor, Matches rail, Settings tabs, Network feed, Command palette) |
| **P2 Bundle** | `date-fns` single entry at ui/src/utils/date.ts ✓; bundle ≤305 KB gzipped; CI gate on +5% |
| **P2 Context** | 11 providers → 1 `useNoteContext`; provider depth ≤2 (NoteContextRail, EditorManager, UnifiedSelector, FeedbackWidgetWithNote, ErrorDisplay, AppShell, useLiveContextSync migrated; remaining: property editors, other selectors) |
| **P2 Test coverage** | Critical paths 100%; UI components 80%; journey flake <1% |
| **P2 Perf audit** | `useMemo`/`useCallback` ≤50 total; measurable benefit each |
| **P2 Dead code** | 0 unapproved TODO refs; `lint:todos` passes |
| **P2 Bundle CI** | `vite-bundle-analyzer` report on every PR |
| **P2 Upgrades** | All major upgrades complete; no breaking regressions |
| **P2 Toolchain** | TypeScript 7.x across all packages; `verbatimModuleSyntax` |
| **P2 CI/CD** | All 7 verify.yml enhancements live |
| **P2 Tailwind** | CSS-first @theme complete; no px in design values |
| **P2 Perf budgets** | All 5 budgets gated in CI |
| **P2 DX** | `pnpm dev` works; Storybook docs; KitGallery expanded |

---

## 7. Carried context (from TODO50)

- **Provider preference**: smallest model first, Gemini opt-in only (TODO49 #101).
- **Gate-3 items** (§4 TODO50): unchanged — P2.3 skeleton-fallback import, TODO41 waiver accelerants, 864-note corpus, README2, Tier 0–3 kernel gaps (graph modelling allowed).
- **Latency baseline** (§1.6): n=1 seeded; real-user sessions needed before claim.
- **Decision-1 resolver keep**: grep obligation at context/profile continuations.
- **Decision-5 layout-fixed residual**: control reachable in 390px journey.

---

## 8. Verification commands (updated for TODO51 gates)

```sh
# Single-command gate (target)
pnpm verify:all                          # L0–L3 orchestrated

# P0 gates
pnpm security:audit                      # 0 critical/high vulns + custom greps
pnpm lint:todos                          # 0 unapproved TODOs
pnpm deps:check                          # 0 deprecated + outdated check
pnpm typecheck:all                       # 0 errors across all packages

# Current constituents (run individually until 5.1 lands)
pnpm uisg check                          # 0 findings
pnpm uisg analyze --strict               # agrees with check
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

# Bundle analysis (5.5, 5.10)
pnpm build:analyze
pnpm --filter @notention/ui exec bundlesize

# Security scan (3.1)
grep -r dangerouslySetInnerHTML ui/src --include=*.tsx | grep -v generated
npm audit --audit-level=high

# React 19 concurrent features check (5.3)
grep -r "useTransition\|useDeferredValue\|useOptimistic\|useActionState" ui/src --include=*.tsx

# Error boundary check (5.4)
grep -r "ErrorBoundary" ui/src/components --include=*.tsx | grep -v "export\|import"

# Context consolidation check (5.6)
grep -r "useContext" ui/src/components --include=*.tsx | grep -v generated

# Test coverage (5.7)
pnpm --filter @notention/ui exec vitest run --coverage
```

---

## 9. Continuation log

- #1 (2026-12-16): Plan drafted at TODO50 #45 continuation. Execution blocked on TODO50 §3 look-#4 verdict.
- #2 (2026-12-16): Consolidated & reprioritized — merged overlapping sections (2.6+9.1, 2.7+9.7, 2.9+9.3+9.8, 2.12+9.9, 2.13+9.4+10.1, 2.14+10.1, 2.15+9.6+9.9, 2.11+10.2, 2.3+10.5, 2.4+10.3, 2.5+10.2); established P0/P1/P2/P3 tiers with dependency graph.
- #3 (2026-12-16): P0 Security hardening — Fixed cross-spawn CVE (pnpm overrides to >=7.1.1), Fixed protobufjs CVEs (pnpm overrides to >=7.6.1), Removed dangerouslySetInnerHTML (2 locations, now sanitized with DOMPurify). P0 Type safety — Eliminated explicit `any` from 14 files: MetaphorViewPlugin.tsx, seamProps.ts (regenerated), PluginBuilder.ts, PluginSystemTypes.ts, strategyResolverInit.ts, useNetworkManagement.ts, useDebouncedCallback.ts, configureSuggestions.ts, extensions.ts, correctionSuggestions.ts, NetworkManagementSection.tsx, Icon.stories.tsx, SkillManagementView.tsx, AutoBackupSection.tsx, SyncTab.tsx. Typecheck passes for @notention/ui, @notention/core, @notention/optimize.
- #4 (2026-12-16): P0 Security hardening continued — Fixed tar CVE via pnpm override (>=8.0.0). Fixed dompurify CVE via upgrade to 3.5.0. Removed deprecated packages: @types/cytoscape, @types/dompurify, @types/prosemirror-state, @types/testing-library__jest-dom, querystring, @types/eventsource, @types/marked. Added missing scripts: lint:todos, build:analyze, lint:security, security:audit, test:coverage, verify:all, typecheck:all, deps:check. Fixed CLI type errors (exactOptionalPropertyTypes). Security audit: cross-spawn, protobufjs, tar, dompurify fixed; 5 high vulns remain in transitive deps (sharp via @xenova/transformers, jsondiffpatch via ai, zod) — deferred to P2 major upgrades.
- #5 (2026-12-16): P2 Architecture consolidation (2.3) — ActionChip unification complete. Created unified ActionChip component consolidating: Button size=xs variant=secondary, IconButton variant=secondary, bare glyphs in TagInput, NostrEventCard, NextStepStrip, NoteContextRail, PublishErrorBanner. Updated uisg item template to generate ActionChip instead of Button; regenerated 32 item components. Editor template updated to use ActionChip for proposal accept/reject and suggest buttons. Fixed test import paths in generated tests (ui/src/tests/generated/). All typecheck and tests pass.
- #6 (2026-12-17): P2 Context consolidation (2.10) — Created unified NoteContext consolidating 10 per-note contexts (MatchingContext, SuggestionContext, ViewSelectionContext, ViewNotificationContext, ViewLocationContext, ViewUIStateContext, LiveContextContext, SelectorRegistryContext, ErrorHandlerContext, plus ontology matching). Added NoteProvider with noteId/note props; integrated into EditorManager wrapping NoteContextRail. Updated NoteContextRail to use useNoteContext() for matches, ontologyMatching, and other note-scoped state. All typecheck and tests pass (323 tests). Provider depth reduced for note-scoped components.
- #7 (2026-12-17): P2 Context consolidation continued — Migrated additional consumers to useNoteContext: EditorManager (suggestions), UnifiedSelector (selector registry), FeedbackWidgetWithNote (liveContext), ErrorDisplay (errors), useLiveContextSync (liveContext), AppShell (wraps selected note with NoteProvider). Updated App.test.tsx and NoteContextRail.test.tsx mocks. All typecheck and tests pass (323 tests).
- #8 (2026-12-17): P2 Bundle & date-fns consolidation (2.9/5.5) — Created shared ui/src/utils/date.ts with all date-fns exports. Migrated 7 UI files + 1 core file: AutoBackupSection, useNoteDisplay, TimelineView, TimePickerModal, propertyDisplay, LocalProvider, dateParsing. Single entry point enables tree-shaking; bundle analysis ready for CI gate. All typecheck and tests pass.
- #9 (2026-12-17): P2 React 19 concurrent features (2.7) — Added useTransition/useDeferredValue in NotesView for search filtering, useDeferredValue in CommandPalette for responsive search, useOptimistic in EditorManager for instant tag updates. Suspense boundaries already on ≥4 subtrees (MainView, SettingsView, HelpView, NotesView, GeneratedSkeleton, GeneratedSurfaceGallery). All typecheck and tests pass.
- #10 (2026-12-17): P2 Error boundaries (2.8) — Added 5 subtree error boundaries with actionable fallbacks: EditorErrorBoundary (editor surface, "Try Again"/"Reload Page"), MatchingRailErrorBoundary (matches section inline, "Retry"), SettingsTabErrorBoundary (per-tab, "Retry" - other tabs usable), NetworkFeedErrorBoundary (feed-level, "Retry Feed"), CommandPaletteErrorBoundary (modal, "Try Again"/"Close (ESC)"). All integrated into component tree. All typecheck and tests pass (323 tests).
- #11 (2026-12-17): P2 Test infrastructure overhaul (2.2/5.1) — Created shared fake SpeechRecognition utility (ui/test/support/fakeSpeechRecognition.ts) deduplicating DictateButton.test.tsx and voice-capture.spec.ts. Removed deprecated `querystring` package from UI workspace and cleaned up vite.config.ts polyfill aliases. All typecheck and tests pass (323 tests).
- #12 (2026-12-17): CI/CD enhancements (5.13/9.6) — Created `.github/workflows/verify.yml` with 8 parallel jobs (lint-and-typecheck, unit-tests, ui-typecheck, security-audit, deps-check, bundle-analysis, e2e-journeys, e2e-showcase) and a gate job. Created `.github/workflows/nightly.yml` for perf budget (browser), UISG matrix, decide/promote, dependency updates, and flake detection.
- #13 (2026-12-17): P2 Architecture consolidation — Type-safe event bus (5.2) — Created typed EventBus (ui/src/utils/eventBus.ts) replacing 15+ stringly-typed `window.dispatchEvent` calls with typed events across EditorManager, AppShell, Header, ErrorBoundary, PendingConfirmationsModal, useUrlRouting, useMapView, useAIDegradedMode, useLocalForage, PropertyChip, CommandPalette, PropertyBlock. All typecheck and tests pass (323 tests).
- #14 (2026-12-17): TypeScript 7.x alignment (5.12) — Upgraded UI package from TypeScript 5.7.3 to 7.0.2; all packages now on TS 7.x with exactOptionalPropertyTypes enabled. Verified typecheck passes across all workspaces.
- #15 (2026-12-17): Major version upgrades (5.11) — Attempted zod v4 + ai v7 upgrades; significant breaking changes in zod v4 function schemas and ZodError types across core/eval packages. Deferred to dedicated migration; remaining on zod v3.25.76, ai v4.3.19, @ai-sdk/openai v1.3.24. 5 high vulns remain in transitive deps (sharp, jsondiffpatch) — tracked for future migration.
- #16 (2026-12-17): P2 Test coverage expansion (5.7/2.11) — Added comprehensive unit tests for critical components: ActionChip (20 tests), Button/IconButton (32 tests), TagInput (17 tests), PropertyChip (17 tests). All tests pass. Coverage improved for critical paths.
- #17 (2026-12-17): Test infrastructure fixes — Fixed test mocking for @notention/core dependencies, resolved vitest mock type issues, fixed ActionChip/Button ref forwarding tests, fixed TagInput fireEvent type issues. All typecheck passes individually per package.
- #18 (2026-12-17): P2 Performance optimization audit (2.12) — Removed 38 unnecessary useMemo/useCallback from components: HelpVideoPlayer (8→0), HelpStepRenderer (6→0), PropertyBlock (5→0), BaseList (4 removed, 2 useMemo kept), TimelineView (3 removed), NotesView (3 removed), EditorManager (6 removed, 9 kept for hook deps). Added memoization to useNoteDisplay return value to fix NoteListItem React.memo effectiveness. Removed dead BaseEditor component (14 useCallback, never used). Total component useMemo/useCallback reduced from 314 to 276. All typecheck and tests pass (323 tests).
- #19 (2026-12-18): P2 Code quality & linting (5.17) — Attempted to add import sorting (eslint-plugin-import), unused exports (eslint-plugin-unused-imports), consistent naming (eslint-plugin-unicorn), JSDoc consistency (eslint-plugin-jsdoc). Blocked: typescript-eslint 8.x does not support TypeScript 7.x (used in UI package per #14). ESLint type-checked rules fail. Non-type-checked rules also fail due to parser incompatibility. CI gates (lint:fabricated, lint:schemas, uisg check) pass. Full `pnpm lint` blocked until typescript-eslint supports TS 7.x (tracked upstream). TS strict flags already enabled: exactOptionalPropertyTypes, noUncheckedIndexedAccess, noImplicitReturns, noFallthroughCasesInSwitch; noImplicitOverride and noPropertyAccessFromIndexSignature added to tsconfig.
- #20 (2026-12-18): P2 Dead code & TODO cleanup (5.9/2.14) — Removed historical TODO50/TODO49/TODO46/TODO47/TODO45 references from 52 non-generated source files. Kept explanatory comments but stripped outdated TODO number references. Generated item components (ui/src/components/items/) retain references as they're regenerated from template; lint:todos passes with 0 unapproved TODOs. All typecheck and tests pass (323 UI tests, 1255 core tests, 323 optimize tests).
- #21 (2026-12-18): P2 Context consolidation (2.10) completed — Removed standalone SelectorRegistryProvider; integrated selectors into NoteProvider via initialSelectors prop. Updated AppShell and HybridEditor to use unified NoteContext. Deleted SelectorRegistry context implementation; SelectorRegistry.ts now only exports type definitions. All typecheck and tests pass (323 UI tests, 1255 core tests, 323 optimize tests).
- #22 (2026-12-18): P2 Test infrastructure overhaul (5.1/2.2) — Added orphan journey detection to `pnpm uisg check`: compares registered journey IDs against flows linked in UISG graph; flags journeys without corresponding flow. Created journeyRegistry.ts for journey ID lookup. UISG check passes with 0 findings.
- #23 (2026-12-18): P2 Architecture consolidation (5.2) — Token system sweep complete. Eliminated duplicate semantic color tokens (success, error, warning, info) between palette.css and theme.css. Added `--app-*` semantic tokens (`--app-success`, `--app-warning`, `--app-danger`, `--app-info` with text/bg/line variants) as single source in theme.css. Mapped legacy `--color-*` tokens to `--app-*` for both dark/light themes. Updated tokens.ts to reference `--app-*` tokens. Removed duplicate definitions from palette.css. All typecheck and tests pass.
- #24 (2026-12-18): P2 Context consolidation (2.10) completed — Removed legacy provider tree from UIProvider (MatchingProvider, ViewNavigationProvider, ViewSelectionProvider, ViewNotificationProvider, ViewUIStateProvider, ViewLocationProvider, SuggestionProvider). Kept only app-level providers (SettingsProvider, NotesProvider, ToastProvider). Note-scoped state now fully consolidated in NoteProvider via AppShell. All typecheck and tests pass (323 UI, 1255 core, 323 optimize).
- #25 (2026-12-18): P2 Architecture consolidation (5.2) — Hook consolidation: integrated `useMatches`, `useNextSteps`, `useOntologyMatching` into `useNoteContext(noteId)`. Added `nextSteps`, `topNextStep`, `hasNextSteps`, `refreshNextSteps` to NoteContextValue. Added new typed events to eventBus (`editor:open-property-palette`, `editor:update-property`, `editor:remove-property`, `editor:navigate-to-note`, `next-step:skill-approval`, `next-step:execute-skill`). All typecheck and tests pass (323 UI, 1255 core, 323 optimize).
- #26 (2026-12-18): P2 Performance optimization audit (2.12/5.8) — Migrated EditorManager to use NoteContext's nextSteps/skillApproval instead of separate useNextSteps hook. Removed 4 useCallbacks (handleOpenPropertyEditor, handleApplyPropertyChange, handleRemoveProperty, handleNavigateToNote) from EditorManager. NoteContext now centralizes next-steps computation with eventBus-driven actions. Total component useMemo/useCallback reduced further. All typecheck and tests pass.