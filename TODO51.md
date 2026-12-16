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
    │
    ├─ revise → refinement cycle (new §2.x in TODO50, same pattern)
    │
    └─ retire → scope change (record in TODO51 §3, replan)
```

**No work starts before verdict.** This file is the plan; TODO50 remains the single current execution plan.

---

## 4. Test-time cost budget (guardrails)

| Lane | Current | Target | Mechanism |
|------|---------|--------|-----------|
| `pnpm verify` (full) | ~7 min (chunked manual) | ≤4 min (single script, parallel where safe) | Lint/typecheck parallel; units parallel; journeys serial |
| Showcase (48 frames) | 2.5 min (SCREENSHOT_WORKERS=1) | ≤2 min (workers=2 with relay isolation) | Port-per-worker (7000-7003) already works |
| Journeys (37 specs) | 3 min serial | ≤2 min (workers=2, retries=0) | Isolated dev-servers per worker |
| Perf budget (browser) | preview-only | CI gate (nightly) | GitHub Actions scheduled workflow |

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
```

---

## 8. Continuation log (this file)

- #1 (2026-12-16): Plan drafted at TODO50 #45 continuation. Execution blocked on TODO50 §3 look-#4 verdict.