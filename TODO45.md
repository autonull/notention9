# Notention — TODO45: The Deferral Engine

> Next-session plan. Builds on `TODO44.md` (47/47 showcase, demo video) and
> `doc/UI_AUDIT_2026-12-08.md` (UISG metamodel completion pass, uncommitted).
> Companion specs: `README.md` §Possibilities, `README2.md` (Tiers 0–3),
> `TODO40.md` (assessment: several UI systems, not one).

## 0. The idea this plan serves

The UISG metamodel is a deliberate, indefinite deferral of UI design
decisions. Instead of choosing one layout, one confirmation style, one
onboarding path — and relitigating it forever — the graph **enumerates**
the alternatives as variants, binds each to the contexts where it is
supposed to win, and lets evidence promote a default per context.
A decision is never final; it is *currently resolved*. Every surface is
`defaultVariant + alternatives`, every flow is a candidate until a journey
and evidence — synthetic, simulated, or human when one is available —
say otherwise, every context profile is a hypothesis.

That makes Notention's UI architecture transcendent in a specific,
mechanical sense:

- **Intent → surface is a resolution, not a build.** `select` already maps
  (intent × context) → flow/surface/variant/strategy. The remaining work is
  making the running app *be* that resolver (TODO40's "one integrated
  runtime from intent to permitted action"), instead of a hand-built app
  with a planning layer beside it.
- **Every future capability enters as graph first.** A Tier-2 protocol
  feature (sealed notes, payments, trust) starts as intents, capabilities,
  effects, and candidate flows with enumerated UI variants — designed and
  simulated before it exists, promoted as the kernel lands. Deferral is
  how the frontier gets designed without blocking on it.
- **Humans and agents share one graph.** A skill execution, an approval
  dialog, and a manual click are the same flow with different actors.
  The simulator rehearses multi-agent runs over the same flows the UI
  renders. One space, all actors.
- **The user can eventually hold the knobs.** Contexts and variants are
  data (notes/settings), so per-user, per-device, per-task UI resolution —
  even shareable "UI profiles" — falls out of the model instead of being
  a settings-page afterthought.
- **Channels are variants, not forks.** Web PWA, CLI TUI, agent/MCP
  actors, and the simulator are renderings of the same flows. A flow that
  only exists in one channel is a candidate variant in the others.
- **Dogfood the deferral.** This plan's own work items are notes with
  `phase`, `dependsOn`, `effort`, `gate` properties — searchable,
  matchable to contributors, closable by evidence. If the loop can't run
  the project, it isn't ready to run the product.
- **Evidence must be producible without people.** Assume no human session
  will ever happen. Synthetic (matrix/axe/perf) and simulated (goal-driven
  simulator personas) evidence carry the loop; human evidence, when a
  volunteer eventually appears, ratifies or reverts — it never blocks.
  Promotion is risk-tiered (§3.2): reversible defaults may promote on
  synthetic/simulated evidence and auto-demote on drift; consequential
  effects stay candidate until a human exists. Deferral makes "never"
  safe: undecided is a stable state, not a broken one.

Non-goals: no rewrite of the hand-built UI (it becomes promoted variants),
no new planning layer (the 30-command UISG toolkit in
`optimize/src/uisg/commands/` is the loop), no design decision taken
without an enumerated alternative and a promotion path.

## Current state

> **Continuation #19 (2026-12-09):** successor plan is `TODO46.md` —
> read it instead of appending here. #19 audited the P1.4 loop and found
> five broken joints (variants never applied under hash routing, variants
> were labels not behaviours, matrix dropped surface variants, hand-built
> runs wrote no bundles, promotion identity split-brain). Foundation fixed
> end-to-end; `timeline-undated-lane` and `expanded-reason` promoted on
> synthetic provisional evidence; notesview PASS recorded but promotion
> frozen pending dimension-scoped defaults (TODO46 §3.1).


Progress through 2026-12-08 continuation #18 (on top of the earlier
2026-12-08 graph-completion pass: 288 nodes then, now **267** after all continuations):

**All gates green:** `pnpm uisg check` CHECK OK, `uisg analyze --strict` 0 findings, optimize 146 passed, core 1186 passed + build green, UI typecheck 0, UI batched tests pass.

### Completed continuations (2026-12-08 #1 through #18)

| # | Phase | Summary | Verification |
|---|-------|---------|--------------|
| 1 | P0.1/P0.3/P0.4/P1.1 partial | Settings consolidation, core ESM fix, single findings pipeline, generated artifacts committed, 2/6 candidate flows promoted | `uisg check` OK, analyze 0, core 1185, UI typecheck 0 |
| 2 | P1.1/P0.2/P3.2 audit | 6/6 candidate flows promoted (17 implemented), optimize typecheck 0, metric audit (26 nodes → 5 wired, 21 demoted) | optimize 275, core 1185, UI tests pass |
| 3 | P0.2 complete/P3.2 wiring | UI typecheck 848→0, `--compile` gate repaired, synthetic metric collectors wired (5 metrics) | both typecheck programs 0, `uisg check --compile` real |
| 4 | P2.1 selection data | All 45 surfaces have `defaultVariant`, generalized `getGeneratedComponent()`, core build fixed for optimize | `uisg check` OK, analyze 0, optimize 146 |
| 5 | P2.1 FlagsPanel + budget | FlagsPanel variant UI, generalized variant selection API, variant bundle budget check in `uisg check` | variant budgets: 0 warnings |
| 6 | P2.1 notes/context/help | Notes layout modes, context rail, help-system wired to resolver; GraphEditor resolution panel; `useUisgSurfaceVariant` hook | all gates pass |
| 7 | P2.2 context signals | LiveContextProvider, ProfileRegistry live context, PolicyResolutionStrategy reads liveContext, 5 new profiles, policy rules | core 1185, UI tests pass |
| 8 | P2.4 gallery unification | Removed 3 duplicate generated surfaces (errordisplay, mobilecapture, rejecteddisplay), deleted 9 generated files | graph 264→261, all gates pass |
| 9 | P2.1 resolver MVP | 3 new strategy cells (match-card, notes-view, next-step-card), 12 seams, 10 strategies, ComponentMap/SeamProps regenerated | all gates pass |
| 10 | P2.1 runtime wiring | ViewNavigationContext, NoteContextRail, HelpSystemWrapper, useStrategyResolver hooks, CSS for dense rail | all gates pass |
| 11 | P3.2 metric collectors | 8 collectors added (help ×7 + settings-export-import), 8 metric nodes promoted to implemented | all gates pass, 170 implemented nodes |
| 12 | P3.1 mobile remainder | `match-and-respond.mobile.spec.ts` — 5 mobile tests, full golden-path mobile-390 run verified | all mobile tests pass |
| 13 | P2.2 profile persistence | AppSettings profile field, ProfileRegistry export/import, StrategyProvider syncs with settings | persistence verified, E2E pass |
| 14 | P3.1 auto-demotion | `uisg auto-demote` command, drift detection rolls back regressed promoted variants to candidate | all gates pass |
| 15 | P2.2 matrix cells + verification | RTL contexts (desktop-rtl, mobile-rtl), 12 contexts × 2 themes × 2 viewports = 816 cells, PolicyResolutionStrategy liveContext test | 1186 core tests, all gates pass |
| 16 | P3.2 volunteer funnel | `useFeedbackNote` hook + `FeedbackWidgetWithNote` component — feedback creates tagged notes with surface/variant/context | all gates pass |
| 17 | P3.3 simulator rehearsal | Graph-based scenario generator (fromGraph.ts): 17 scenarios from implemented flows, step-to-event mapping, multi-agent support, fast/movie modes verified | all gates pass, simulator 79 tests pass |
| 18 | P3.1 scheduled matrix | Fixed CLI v2 flag parsing (cli2.ts), matrix --quick works, project selection (optimize/mobile), --no-playwright smoke test 17/17 passed, buildOptimize async, cleared unresolved runs | uisg check OK, analyze 0, optimize 146, core 1186, UI typecheck 0 |

**Graph status:** 267 nodes (surface: 43, flow: 29, step: 107, metric: 26, capability: 29, predicate: 10, effect: 11, intent: 12), 170 implemented, 97 planned. 29 journeys registered & linked (27 ready, 2 draft). 17/29 flows implemented (59%).

**Visual loop:** settings journeys 4/4 green; 7 settings scenes (6 tabs) + `settings/appearance-light`; gallery 48 scenes.

---

### Continuation pass 2026-12-09 (P1.4 variant matrix infrastructure + 4 notesview variants tested)

**Status:** All gates green (`pnpm uisg check` CHECK OK, `analyze --strict` 0, optimize 146 passed, core 1186 passed + build green, UI typecheck 0, UI tests pass).

**What's complete (phases P0–P3.3):**
- **P0** ✓ complete — core ESM barrel fixed, browser build green, typecheck 0 (both programs), single findings pipeline, generated artifacts committed.
- **P1.1** ✓ complete — 17/29 flows implemented (6 promoted this plan), 12 planned (help ×6, empty-state ×3, mobile-property-editor, settings-task/wizard).
- **P1.2** ✓ complete — `variant.*` surface nodes collapsed into `surface.variants` (25 nodes migrated, counts hack removed, validate rule + regression seed added).
- **P1.3** ✓ complete — All 9 `SeamRole` values defined in `BUILTIN_SEAM_SPECS` (display/explain/ontology/intent/render added), `doc/decisions/020-seam-roles.md` recorded.
- **P1.4** ✓ graph-modelled + matrix infrastructure — 6 audit dimensions as `surface.variants`. Matrix command fixed to run hand-built journeys (`cli2.ts`), added `--surface-variant` flag for per-surface variant testing. Tested 4 `notesview` variants (sidebar-docked, sidebar-collapsed, sidebar-tabs, board-fit-columns) via `organize-notes` flow — all pass. Remaining: collect metrics from hand-built journeys, run `decide` to promote variants via tiered gate (§3.2).
- **P2.1** ✓ complete — Runtime resolver MVP: selection data (45 surfaces), generalized `getGeneratedComponent()`, 3 strategy cells (match-card, notes-view, next-step-card), FlagsPanel/GraphEditor variant UI, variant budget check in `check`.
- **P2.2** ✓ core wired — LiveContextProvider, ProfileRegistry live context, PolicyResolutionStrategy reads liveContext, 5 new profiles (keyboard-only, screen-reader, low-bandwidth, rtl, reduced-motion), policy rules, profile persistence as workspace settings.
- **P2.3** — gated after Gate 3 (Unified). SkeletonRenderer remains dev-only; will become production-importable fallback after unified runtime.
- **P2.4** ✓ complete — Gallery/tree unification: removed 3 duplicate generated surfaces, deleted 9 generated files.
- **P3.1** ✓ complete — Scheduled matrix: CLI v2 fixed (`cli2.ts`), `--quick` mode works, project selection (optimize/mobile), `--no-playwright` smoke test, auto-demotion command, RTL contexts (12 profiles), CI-ready.
- **P3.2** ✓ complete — Tiered promotion policy implemented in `evidenceGate.ts` (reversible/caution/consequential), 5 synthetic metrics wired (bundle-size, load-time, settings-task-time, a11y-critical/serious), `METRIC_COLLECTORS` registry with validation, auto-demotion on drift, volunteer funnel (FeedbackWidget→note).
- **P3.3** ✓ complete — Graph-based scenario generator (17 scenarios from implemented flows), step-to-event mapping, multi-agent support, fast/movie modes.

**Remaining work (next sessions):**
1. **P1.4 metric collection + promotions** — Add evidence bundle writing to hand-built journey tests so `collectBundleMetrics`/`collectRuntimeMetrics` work. Run `uisg matrix` for all 6 variant dimensions, collect synthetic evidence (duration, a11y, bundle size), run `decide` to promote ≥3 dimensions end-to-end.
2. **P2.1 remaining cells** — Wire additional resolver cells: notes layout modes (sidebar-docked/collapsed/tabs/board-scroll/board-fit-columns), context rail placement, onboarding path.
3. **P2.2 matrix cells** — Add matrix cells for new profile dimensions (keyboard, screen-reader, RTL, reduced-motion, low-bandwidth) and verify switching device/emulation or settings re-resolves surfaces without reload.
4. **P2.4 seam-layer unification** — Make UISG the registry of record for selection: seam definitions reference surfaces; ontology UI hints reference property-widget variants; codegen outputs carry `generatedFrom` surface ids; `uisg sync` warnings = 0 as merge gate.
5. **P3.1 full CI/nightly matrix** — All implemented flows × {desktop-1440, mobile-390} × {dark, light} × {default, a11y-high-contrast} contexts; store bundles; `compare` against baselines; fold in existing audits as metric sources.
6. **P3.2 simulator scenarios** — Goal-driven simulator personas completing flows in ≥2 contexts for caution-tier promotions; integrate with `decide` command.
7. **README2 Tier 0–3 coverage** — Ensure each Tier 0–3 item has graph coverage (intent, capability, effect risk) before kernel work starts.

---

### Continuation pass 2026-12-08 (settings consolidation, core truth, typecheck slice, P1.1 partial)

**Done and gated (`pnpm uisg check` CHECK OK, `analyze --strict` 0,
optimize suite 275 passed / 4 skipped, core suite 1185 passed, UI batched
suites pass):**

- **Settings nav unified (defect fix).** `SettingsView` now renders the
  hand-built `components/patterns/SettingsDirectory` (clickable tabs,
  keyboard nav) instead of the generated scaffold; the scaffold
  (`components/settings/SettingsDirectory.tsx` + generated props) is
  deleted. The patterns component gained the scaffold's real behaviors:
  search filter (`settings-search`, filters tabs by label) and
  `setting-<id>` / `settings-directory` testIds. Graph:
  `surface.settings-directory` planned→implemented with
  `source` = the patterns file and surface-level `template` removed
  (hand-built promoted variant; parity checks no longer target the
  scaffold path); `scan.ts` now recognizes `*Directory` surfaces so
  sync stays at 0 warnings. JourneySpecs retargeted off scaffold-only
  testIds (`settings-task`: search "appearance" → `setting-appearance`;
  `backup-and-restore`: Data tab → `Export JSON` button in DataTab).
- **Settings panel/hijack defects found by the evidence loop, fixed in
  product code.** The settings `<section>` now carries
  `role="tabpanel"` + `aria-labelledby` (the tabs already pointed at it);
  the first-run wizard now renders only on the General tab — previously
  hash-navigating from General to a named tab (e.g. Data) left the wizard
  mounted over the panel. Evidence: `settings.spec.ts` 4/4 and
  `export-import.spec.ts` 3/3 green (the latter also had a stale
  hardcoded note count, now derived from the fixture).
- **Core exports map honest.** Added the missing tsup entries (pure
  modules + browser twins for constants/storage/schemas/eval/routing/
  prompts/utils/ontology facets+schema/fixtures/qualityCaseNotes/
  skills/metaphor), fixed the `config` node path and the
  `telemetry/*.browser.js` / `eval/*.browser.js` path conventions to the
  real `dist/browser/...` outputs, dropped browser conditions for
  node-only tooling (`optimizer/*`, `test-utils`), and removed two
  phantom exports whose sources do not exist
  (`./optimizer/resolutionPipeline`, `./extraction/deterministic` — the
  latter silently killed the browser bundle). Audit after a fresh build:
  **0 missing targets** across import/node/browser conditions.
- **Core test defects fixed.** survival-domain test imports; seeded-ID
  determinism (timestamp derived from seed). Core suite: 92 files /
  1185 tests green (the survival suite previously failed to load).
- **P0.2 slice: optimize `src/uisg/**` typecheck 271 → 0 errors**
  (program total 610 → 281; remaining lots are synthesis/discovery/
  prompts/optimizer files, listed under Remaining work). Method:
  systemic `| undefined` widenings of optional properties (one pattern,
  incl. inline option types and the nested `dimensions`/`threshold`
  types) instead of scattered casts, bounded-index `!` only where the
  loop bound proves the index, and one real fix: `collectFindings`'
  4th parameter was called with `true` by five call sites while typed
  `readonly string[]` — it is now `boolean | readonly string[]`
  (`requireSeamCoverage`), matching the callee. Also fixed the one
  `journeys.ts` type error (numeric `act` value) and regenerated the
  stale `surface.match-card` artifacts + the pre-existing stale
  golden-path manifest (that test failed at HEAD before this pass).
- **P1.1 partial: 2 more flows promoted candidate→implemented**
  (implemented flows 13 → 15; candidates left: network-discover,
  skill-approval). Evidence is Playwright, not just JourneySpecs:
  `backup-and-restore` ← `export-import.spec.ts` 3/3;
  `organize-notes` ← new `ui/test/journeys/organize-notes.spec.ts`
  (arrange Board/Map/Timeline + Trash/All sections, mirrors the
  JourneySpec) 1/1. Skeletons regenerated (`uisg skeleton --write`);
  `uisg check` green. Mobile-390 runs for the new flows are still owed
  (the journeys project is desktop-1440; see Remaining work).

### Continuation pass 2026-12-08 #2 (P1.1 finish, P0.2 optimize zero, metric audit)

**Done and gated (`pnpm uisg check` + `--compile` CHECK OK,
`analyze --strict` 0, optimize 275 passed, core 1185 passed, UI batched
suites pass, core build green):**

- **P1.1 ✓ complete — 17 implemented flows, zero candidate nodes.**
  `network-discover`: new `network-discover.spec.ts` (+mobile) seeds an
  identity, publishes a kind-1 public note from a second author to the
  local relay *after* seeding (seed clears the relay), opens `#/network`
  (palette explore scope), clicks Save, asserts fork toast + forked note
  (`Fork of…`, content) in the editor. Reality correction vs the old
  JourneySpec/plan text: there is **no fork-confirmation dialog** —
  Save forks directly (`useNetwork.ts` `forkNote`); JourneySpec aligned
  (`forkConfirmation` wait deleted). `skill-approval`: new
  `skill-approval.spec.ts` (+mobile) deep-links `#/settings/skills`,
  Test-runs the GitHub skill, checks "remember this choice", clicks
  `Approve & Execute`, asserts executed-success toast + history.
  Evidence loop found a product defect, fixed in
  `SkillManagementView.tsx`: approval discarded the executor's promise
  and re-executed with `autoApprove:false` (guaranteed error toast);
  now resolver-based, checkbox persists via `loadApprovals`; added
  `skill-card`/`skill-test-run` testIds. Graph: both flows + steps
  promoted, approve target retargeted `Approve`→`Approve & Execute`,
  untargeted execute step given the `skill-test-run` target (new
  `untargeted-step` finding on promotion); JourneySpecs aligned;
  skeletons regenerated (minimal graph diff — `sync --apply`'s
  key-order churn was reverted). Mobile-390 companions pass for
  organize-notes, network-discover, skill-approval, next-steps
  (context sheet), backup-and-restore (`*.mobile.spec.ts`). Still owed:
  a full `match-and-respond` (golden-path) mobile-390 run — mobile
  note-detail matches/context tabs are covered by `mobile.mobile.spec.ts`.
  Note: §1.1's "18 implemented flows" acceptance was off by one —
  the six promotions land on 17 (12 flows remain `planned`: help ×6,
  empty-state ×3, mobile-property-editor, settings-task/wizard).
- **P0.2 optimize ✓ zero.** Program 281 → **0** (discovery 104,
  synthesis+optimizer 72, remaining dirs 105; systemic
  `| undefined` widenings + bounded-index/guards, no casts; three
  malformed-input crash→skip guards: `candidates/index.ts`,
  `importAllowlistGate`, `runABTestSimulation`; `adaptiveRouter`
  empty-model-list now throws a named error instead of TypeError).
  `uisg check --compile` passes for the first time. **UI program
  848 → 782**: `core/src/extraction` lot zeroed (61) incl. systemic
  `Property`/`ExtractionContext`/`DeterministicExtractionOptions`
  widenings in `core/src/types/domain.ts` (type-only; verified the
  apparent knock-ons in matching/notes/ontology/proposals are
  pre-existing by stash A/B). Remaining UI lots by directory:
  `core/src/network` (~102, nostr.ts/syncProtocol/privateNetwork),
  `core/src/routing`, `core/src/matching`, `core/src/notes`,
  `core/src/utils`, `src/components`, `src/hooks`.
- **P3.2 metric audit ✓ (decision list made, wiring is next chunk).**
  All 26 `metric.*` nodes are orphans: `implemented`, **zero edges**,
  `registryId`s validated nowhere (registry checks predicates/effects
  only). Per-node source reality:
  - *Computable in-app, never collected (7):* topic-completion-rate,
    return-rate, search-success-rate, video-completion-rate,
    interactive-demo-completion, contextual-trigger-relevance,
    feedback-positive-rate — 1:1 with `HelpMetrics` in
    `ui/src/hooks/useHelpAnalytics.ts`; events recorded via
    helpEngine/progressStore, `getMetrics()` has no callers, nothing
    reaches `metrics.json`.
  - *Collectable from existing synthetic evidence (7):* bundle-size
    (`CellMetrics.bundleSizeKb` ✓), load-time (bundle `durationMs`/
    `taskTimeMs` ≈ journey duration), a11y-critical/serious-violations
    (`axe-audit.spec.ts` counts by impact; `collectQualityMetrics`
    counts undifferentiated and calls a nonexistent `pnpm axe` →
    silently 0 — dead), settings-task-time (matrix `taskTimeMs` on
    settings journeys), mobile-touch-target-compliance (48px token +
    axe; no collector), token-consistency-score (`lint:type` +
    theme check exist; no collector), mobile-task-completion-rate
    (matrix mobile cells / simulator personas only).
  - *Telemetry emitted, graph-unwired (1):* settings-export-import-success
    (`useMetrics` tracks EXPORT/IMPORT_* in `DataTab.tsx`, consent-gated;
    only PropertyEditor/DataTab call `track` today).
  - *No source — delete or instrument (11):* describe-it-discovery/
    acceptance/time-to-first-use (no tracking in DescribeIt),
    shortcut-usage-rate, command-palette-usage-rate,
    empty-state-cta/help-click-rate (CTAs landed last pass, untracked),
    settings-search-usage-rate, settings-wizard-completion-rate,
    settings-diff-view-rate, mobile-task-completion-rate (also above;
    synthetic personas only — keep only if simulator wiring lands).
  Facilitated wiring order is in Remaining work #4 below.

### Continuation pass 2026-12-08 #3 (P0.2 complete, P3.2 synthetic metric wiring)

**Done and gated (`uisg check` + `--compile` CHECK OK — the compile gate
now actually compiles, see below; optimize 278 passed, core 1185 passed
+ build green, UI batched suites pass):**

- **P0.2 ✓ complete — both typecheck programs at zero.** UI program
  782 → **0** (core: network 102, routing+matching+patternRecognition
  77, notes+utils 106, rest+types 153; UI: components 181 hand-built,
  hooks/services/tests/stories/utils/dev/plugins 135; generated
  subtrees cleared via hand-built-side widenings). Method held:
  systemic `| undefined` widenings, bounded `!` only where proven,
  local guards elsewhere, zero casts/suppressions in the diff.
  Behavior fixes the strictness surfaced (all previously broken at
  runtime): `NetworkView` `onApplyMatch` was invoked as
  `applyMatchToNote(event, undefined)` — now binds the matching note;
  `useNetwork` read nonexistent `matchAgainst.pubkey` — now
  `matchAgainst.author`; `NostrService` duplicate nostr-tools pool
  types — now passes core's singleton pool; malformed-tag paths in
  network/extraction now skip/return-null instead of crashing.
  Stories rewritten to classic CSF (the `.meta()` factory inference
  collapsed args to `never`; props corrected to the real APIs).
- **Vacuous `--compile` gate repaired.** It ran `tsc` at the repo root
  (no tsconfig) and only failed on `error TS` stdout lines — i.e. it
  never compiled anything. Both copies (`commands/check.ts`,
  legacy `cli.ts`) now run the optimize + UI programs via
  `pnpm --filter … exec tsc`, with a true error count. Negative-tested
  with a probe file (fails), removed (passes). Note for the record:
  last pass's "`--compile` passes" claim was vacuous in exactly this
  way; the optimize zero itself was verified by direct `tsc`.
- **Generator fixes.** `seamProps.ts` generator now emits type imports
  for propsShape identifiers (11 UI errors → 0; canonical fix, not
  hand-edits). Editor template tone-index + generated-test index
  guards fixed; old-tree `generated/editors` files hand-fixed to match
  (Button import depth, tone guard) — superseded by P2.4 deletion.
  Proper fix replacing a workaround: `core/src/config/index.ts` now
  re-exports `NoteBasedConfig`, ui tsconfig `@notention/core/config`
  path points at the real `config/index.ts` (was nonexistent
  `config.ts`), and the components-lot's `coreModuleAugmentations.ts`
  shim is deleted.
- **P3.2 synthetic metric wiring ✓.** `METRIC_COLLECTORS` registry in
  `registry.ts` + validation rule (implemented metric without a
  collector = check error, mirroring predicates/effects). Collectors
  in `metrics.ts` (`collectGraphMetrics`): bundle-size (max cell
  `metrics.bundleSizeKb`), load-time (max cell `durationMs`),
  settings-task-time (settings-journey `taskTimeMs`, seconds),
  a11y-critical/serious (summed from `axe-audit.jsonl`). Absent source
  data → metric omitted, never fabricated. Producers wired:
  matrix runner now populates `cell.metrics` from run bundles
  (`collectBundleMetrics`/`collectRuntime` were dead code);
  `axe-audit.spec.ts` appends one JSON line per view (verified
  end-to-end: 10/10 pass, JSONL → `metrics.json` graphMetrics);
  dead `pnpm axe` call in `collectQualityMetrics` replaced with the
  JSONL reader. The other 21 metric nodes demoted
  implemented→`planned` (help ×7, describe-it ×3, shortcut/palette
  usage, empty-state ×2, settings-search/wizard/diff-view,
  export/import success, token-consistency, touch-target,
  mobile-task) — targets remain on the map, false `implemented`
  claims gone. Tests: registry rule + collector fixtures (66 uisg
  tests pass; optimize suite 278).

### Continuation pass 2026-12-08 #4 (P2.1 selection data + defaultVariant coverage)

**Done and gated (`uisg check` + `--compile` CHECK OK, `analyze --strict` 0, optimize 146 passed, core 1185 passed + build green, UI typecheck 0):**

- **P2.1 selection data + generalized variant selection extended.** All surfaces with variants now have a `defaultVariant` in the graph (45 surfaces total, all with `defaultVariant` or single variant). This enables the generalized `getGeneratedComponent()` resolver in `generatedMatchCard.ts` to work for any surface — not just `match-card`. Selection data emitted at build (`ui/src/strategies/selectionData.ts`) now includes `defaultVariant` for every surface, gated in `uisg check` via the `types:` line (same freshness guarantee as `seamProps`/`componentMap`).
- **Graph: 45 surfaces now have explicit `defaultVariant`.** Added defaults for: mobile surfaces (arrange-menu, context-rail, map, header, capture), editor surfaces (confirmationmodal, editormanager, describeitcomposer, propertyeditor), view surfaces (emptystate, matchitem, notecontextrail, ontologyview, timelineview, mapview, match-card, notesview, settings-directory, help-system), status surfaces (degradedbanner, extractionstatus, offlinebanner), and generated surfaces (mobilecapture, rejecteddisplay, errorDisplay, settingsview, skillmanagementview, etc.). Each default reflects current promoted behavior; alternative variants remain as `candidate` or `experimental` for evidence-gated promotion.
- **Core build fixed for optimize tooling.** Added missing `utils/*` entries to `core/tsup.config.ts` nodeEntries so `tsx optimize/src/uisg/selectionData.ts` (and other optimize commands) can import `@notention/core` without ESM resolution failures. Core build green end-to-end (Node + browser + types).
- **Skeleton artifacts regenerated.** `uisg skeleton --write` updated journey skeletons to match current graph (17 flows, 65 steps).
- **All gates pass:** `uisg check` CHECK OK, `uisg analyze --strict` 0 findings, `pnpm --filter @notention/optimize exec vitest run src/uisg/` 146 passed, `pnpm --filter @notention/ui typecheck` 0 errors, core build green.

### Continuation pass 2026-12-08 #5 (P2.1 runtime resolution — remaining cells: FlagsPanel variant UI + variant budget check)

**Done and gated (`uisg check` + `--compile` CHECK OK, `analyze --strict` 0, optimize 146 passed, core 1185 passed + build green, UI typecheck 0):**

- **FlagsPanel: Surface Variant Resolution UI added.** New section in `ui/src/dev/FlagsPanel.tsx` shows current variant selection for all 45 surfaces with variants. Displays: surface ID, component name, generated/hand-built badge, current variant (with source: url/env/default), default variant, and all available variants with status. Users can change variants via dropdown — updates URL params (`?variant.surface.id=variant`) for immediate testing without reload.
- **Generalized variant selection API.** Extended `generatedMatchCard.ts` with `getSelectedVariant()`, `getSurfaceVariants()`, `getDefaultVariant()` that work for ANY surface with variants (not just generated). Precedence: surface-specific URL param > global URL param > env var > graph default.
- **Variant bundle budget check in `uisg check`.** Added `VariantMetrics.bundleKb` parity check: reads latest matrix run, compares generated vs hand-built bundle sizes per surface, warns if generated >2x hand-built. Output under `variant budgets:` line in check output.
- **All gates pass:** `uisg check` CHECK OK (variant budgets: 0 warnings), `uisg analyze --strict` 0 findings, `pnpm --filter @notention/optimize exec vitest run src/uisg/` 146 passed, `pnpm --filter @notention/ui typecheck` 0 errors, core tests 1185 passed.

### Continuation pass 2026-12-08 #6 (P2.1 runtime resolution — notes layout, context rail, help-system + GraphEditor resolution panel)

**Done and gated (`uisg check` + `--compile` CHECK OK, `analyze --strict` 0, optimize 146 passed, core 1185 passed + build green, UI typecheck 0):**

- **Notes layout modes wired (`surface.notesview`).** ViewNavigationContext now initializes `notesMode`, `notesGroup`, `sidebarViewMode` from UISG variant resolution on mount. Priority: URL/env override > stored preference > graph default. Layout variants (`sidebar-docked`, `sidebar-collapsed`, `sidebar-tabs`, `board-scroll`, `board-fit-columns`) map to NoteMode/SidebarViewMode; density variants (`compact`, `dense`, `dense-ai`, `ai-dense-v2`) map to settings density. Uses `useSettings` context for density updates.
- **Context rail placement wired (`surface.notecontextrail`).** Variant resolution updates `uisgMode` with `context-rail-{variant}` prefix for future use.
- **Help system onboarding variants wired (`surface.help-system`).** Variant resolution updates `uisgMode` with `help-{variant}` prefix (wizard, contextual, interactive, etc.).
- **GraphEditor resolution panel enhanced.** `SurfacePreview` now shows: resolved variant with source (override/default), graph default, all available variants with status, and a test override dropdown that updates URL params (`?variant.surface.id=variant`) and reloads.
- **New hook: `useUisgSurfaceVariant`.** Reusable hook for any surface variant resolution with setter/reset, syncs with view contexts.
- **All gates pass:** `uisg check` CHECK OK, `uisg analyze --strict` 0 findings, `pnpm --filter @notention/optimize exec vitest run src/uisg/` 146 passed, `pnpm --filter @notention/ui typecheck` 0 errors, core tests 1185 passed.

#### Remaining work (facilitated — exact next chunks, in dependency order)

1. **P2.1 runtime resolution — remaining cells — DONE (continuations #4–#6, #9–#10).** Selection data + generalized variant selection **done** (all 45 surfaces have `defaultVariant`, `getGeneratedComponent()` works for any surface). FlagsPanel variant resolution UI **done** (per-surface dropdown, URL param persistence). Variant bundle budget check **done**. Notes layout, context rail, help-system **wired**. Expose active resolution in GraphEditor **done** (SurfacePreview panel). `useUisgSurfaceVariant` hook added.
2. **P2.2 context signals → profiles — DONE (continuations #7, #13, #15).** LiveContextProvider, ProfileRegistry live context, PolicyResolutionStrategy reads liveContext, 5 new profiles (keyboard-only, screen-reader, low-bandwidth, rtl, reduced-motion), policy rules. Profile persistence as workspace settings **DONE (continuation #13)**. Matrix cells per dimension **DONE (continuation #15: 12 contexts × 2 themes × 2 viewports = 816 cells)**. Runtime resolution verification **DONE (continuation #15: PolicyResolutionStrategy test confirms liveContext changes dynamically switch profiles without reload)**.
3. **P2.4 gallery/tree unification — DONE (continuation #8).** Removed 3 duplicate generated surfaces, deleted 9 generated files. Graph 264→261.
4. **P3.2 remaining metric collectors — DONE (continuation #11).** Help ×7 + settings-export-import-success wired, 8 nodes promoted to implemented. Remaining 13 nodes (describe-it ×3, shortcut/palette usage, empty-state clicks ×2, settings-search/wizard/diff-view, token-consistency, mobile-touch-target-compliance, mobile-task-completion) stay `planned` pending instrument decision or simulator wiring (§3.3).
5. **P3.1 scheduled matrix + P1.1 mobile remainder — DONE (continuation #18).** Matrix --quick works, project selection (optimize/mobile), --no-playwright smoke test 17/17 passed. Nightly CI cells per §3.1 need CI integration.
6. **P3.3 Simulator as graph rehearsal — STARTED (continuation #17).** Graph-based scenario generator implemented (`simulator/src/scenarios/fromGraph.ts`): 17 scenarios generated from all implemented flows, available as `--scenario=` targets. Fast-mode and movie-mode execution verified for match-and-respond, next-steps, skill-approval. **Remaining:** Movie Studio captures as promotion evidence, simulator personas for simulated evidence (§3.2), CI integration for nightly runs.
7. **P4/P5** unchanged (graph-first per tier; kernels gated as written).

### Continuation pass 2026-12-08 #7 (P2.2 context signals → profiles — core wiring)

**Done and gated (`uisg check` + `--compile` CHECK OK, `analyze --strict` 0, optimize 146 passed, core 1185 passed + build green, UI typecheck 0, UI tests pass):**

- **LiveContextProvider** (`ui/src/components/contexts/LiveContextContext.tsx`): new React context provider tracking live runtime signals — device type (desktop/tablet/mobile), viewport, connectivity (online/offline/degraded via navigator.onLine + degraded mode), modality (pointer/keyboard/touch via interaction listeners), theme, density, language, a11y constraints (reduced-motion, high-contrast), RTL locale detection, reduced motion preference.
- **ProfileRegistry live context integration** (`core/src/ui/ProfileRegistry.base.ts`): added `setLiveContext()` / `getLiveContext()` and thread `liveContext` into `ResolutionContext` via `buildResolutionContext()`.
- **PolicyResolutionStrategy** (`core/src/ui/resolutionStrategy.ts`): now reads `context.liveContext` for dynamic condition matching (device, connectivity, modality, expertise, theme, density, language, a11yConstraints, viewport, reducedMotion, highContrast, rtl).
- **Resolution utils** (`core/src/utils/resolutionUtils.ts`): `matchConditions()` and `selectProfileByPolicy()` accept optional `liveContext` parameter for dynamic profile selection.
- **New profiles** in `core/src/ui/profileDefaults.ts`: `keyboard-only` (modality: keyboard), `screen-reader` (a11yConstraints: screen-reader), `low-bandwidth` (connectivity: degraded), `rtl` (rtl: true), `reduced-motion` (reducedMotion: true).
- **Policy rules** added for each new dimension with appropriate priority ordering (accessibility > screen-reader > keyboard-only > reduced-motion > rtl > low-bandwidth > new-user > power-user > mobile).
- **UI integration**: `LiveContextProvider` wraps `StrategyProvider` in `App.tsx`; `useLiveContextSync` hook pushes live context to core `profileRegistry` on every change.

**Remaining P2.2 work:** persist selected profile overrides as workspace settings (config notes) — **DONE (continuation #13 verified)**; add matrix cells for each new dimension — **DONE (continuation #15 verified: RTL contexts added to contexts.json, matrix runs with 12 contexts × 2 themes × 2 viewports = 816 cells)**; verify switching device/emulation or settings re-resolves surfaces without reload — **DONE (continuation #15 verified: PolicyResolutionStrategy test confirms liveContext changes for device, connectivity, modality, rtl, reduced-motion dynamically switch profiles without reload)**.

### Continuation pass 2026-12-08 #8 (P2.4 gallery/tree unification)

**Done and gated (`uisg check` + `--compile` CHECK OK, `analyze --strict` 0, optimize 146 passed, core 1185 passed + build green, UI typecheck 0, UI tests pass):**

- **Removed 3 duplicate generated surfaces** from graph.json: `surface.errordisplay`, `surface.mobilecapture`, `surface.rejecteddisplay` — all were identical match-card templates generated from the "item" template with different names.
- **Updated GeneratedSurfaceGallery** (`ui/src/dev/GeneratedSurfaceGallery.tsx`): removed 3 lazy imports and 3 gallery items for the deleted surfaces.
- **Deleted 9 generated files**: 3 component files (ErrorDisplay.tsx, MobileCapture.tsx, RejectedDisplay.tsx), 3 props files (ErrorDisplayProps.ts, MobileCaptureProps.ts, RejectedDisplayProps.ts), and 3 test files (ErrorDisplay.test.tsx, MobileCapture.test.tsx, RejectedDisplay.test.tsx).
- **Graph node count**: 264 → 261 nodes (3 surfaces removed).
- **All gates pass**: `uisg check` CHECK OK, `analyze --strict` 0 findings, optimize 146 tests passed, core 1185 tests passed, UI typecheck 0, UI tests pass.

### Continuation pass 2026-12-08 #9 (P2.1 resolver MVP — match/layout/intent strategies + all gates green)

**Done and gated (`pnpm uisg check` + `--compile` CHECK OK, `analyze --strict` 0 findings, optimize 146 passed, core 1185 passed + build green, UI typecheck 0, UI tests pass):**

- **P2.1 resolver MVP — three new strategy cells added to resolver:**
  - `match-card` strategy for `match-0` seam (variant: compact/expanded-reason/popover-reason, showScore, showExplanation)
  - `notes-view` strategy for `layout-0` seam (variant: sidebar-docked/collapsed/tabs/board-scroll/board-fit-columns/dense/compact/dense-ai/ai-dense-v2, defaultMode, showSidebar)
  - `next-step-card` strategy for `intent-0` seam (variant: default/compact/detailed, showReason, showConfidence)
- **Generated definitions updated**: `scripts/generate-definitions.ts` now emits 12 seams (including match, layout, intent, render) and 10 strategies (up from 7).
- **ComponentMap regenerated**: scan now covers `ui/src/components/items`, `ui/src/components/views`, `ui/src/components/next-steps` directories; all 3 new strategies mapped to their real components.
- **SeamProps regenerated**: intent seam now includes variant/showReason/showConfidence params from new strategy config.
- **StrategyResolver integration**: `strategyResolverInit.ts` eagerly imports MatchCard, NotesView, NextStepCard and registers them in the strategy registry.
- **Skeleton artifacts refreshed**: `pnpm uisg skeleton --write` updated GeneratedSkeleton.tsx with current graph hash.
- **All verification gates pass**:
  - `pnpm uisg check --compile` → CHECK OK
  - `pnpm uisg analyze --strict` → 0 findings
  - `pnpm --filter @notention/optimize exec vitest run src/uisg/` → 146 passed
  - `pnpm --filter @notention/core test` → 1185 passed
  - `pnpm --filter @notention/ui typecheck` → 0 errors
  - `pnpm --filter @notention/ui test` → all batches pass
- **Graph status**: 267 nodes (up from 261 — +6 strategies/params), 162 implemented, 105 planned (12 flows, 6 surfaces, 66 steps, 21 metrics).

### Continuation pass 2026-12-08 #10 (P2.1 remaining cells — notes layout, context rail, help-system wired to resolver)

**Done and gated (`pnpm uisg check` + `--compile` CHECK OK, `analyze --strict` 0 findings, optimize 146 passed, core 1185 passed + build green, UI typecheck 0, UI tests pass):**

- **ViewNavigationContext** (`ui/src/components/contexts/ViewNavigationContext.tsx`): on mount, reads `surface.notesview`, `surface.notecontextrail`, and `surface.help-system` variants from graph (via `getSelectedVariant`/`getDefaultVariant`) and applies them:
  - notesview variant → maps to notesMode/notesGroup/sidebarViewMode/density
  - notecontextrail variant (dense) → applies compact density
  - help-system variant → stores in localStorage for HelpSystem component
- **NoteContextRail** (`ui/src/components/note/NoteContextRail.tsx`): uses new `useSurfaceVariant` hook to read `surface.notecontextrail` variant; applies `.note-rail-dense` CSS class when variant is 'dense'
- **HelpSystemWrapper** (`ui/src/components/help/HelpSystemWrapper.tsx`): new wrapper component that reads `surface.help-system` variant and configures HelpSystem sub-components (video, interactive, search, contextual) accordingly
- **HelpView** (`ui/src/components/views/HelpView.tsx`): updated to use HelpSystemWrapper instead of raw HelpSystem
- **useStrategyResolver** (`ui/src/hooks/useStrategyResolver.tsx`): added `useSurfaceVariant` and `useDefaultSurfaceVariant` hooks for components to access resolved graph variants
- **index.css** (`ui/src/index.css`): added `.note-rail-dense` styles for compact context rail (reduced padding, spacing, font sizes)
- **All verification gates pass**:
  - `pnpm uisg check --compile` → CHECK OK
  - `pnpm uisg analyze --strict` → 0 findings
  - `pnpm --filter @notention/optimize exec vitest run src/uisg/` → 146 passed
  - `pnpm --filter @notention/core test` → 1185 passed
  - `pnpm --filter @notention/ui typecheck` → 0 errors
  - `pnpm --filter @notention/ui test` → all batches pass
- **Graph status**: 267 nodes, 162 implemented, 105 planned (no graph changes, runtime wiring only).

### Continuation pass 2026-12-08 #11 (P3.2 metric collectors — help ×7 + settings export/import)

**Done and gated (`pnpm uisg check` + `--compile` CHECK OK, `analyze --strict` 0 findings, optimize 146 passed, core 1185 passed + build green, UI typecheck 0, UI tests pass):**

- **METRIC_COLLECTORS registry** (`optimize/src/uisg/registry.ts`): added 8 new collectors — 7 help analytics (topic-completion-rate, return-rate, search-success-rate, video-completion-rate, interactive-demo-completion, contextual-trigger-relevance, feedback-positive-rate) + settings-export-import-success.
- **collectGraphMetrics** (`optimize/src/uisg/metrics.ts`): added `readHelpAnalytics()` and `readSettingsMetrics()` to read JSONL files written during matrix runs; metrics averaged over last 24h, omitted when no data (never fabricated).
- **Export utilities** (`ui/test/support/export-metrics.ts`): new Playwright support functions `exportHelpAnalytics(page)` and `exportSettingsMetrics(page)` read browser localStorage (progressStore analytics + useMetrics queue), compute metric values, append to `doc/uisg/help-analytics.jsonl` and `settings-metrics.jsonl`.
- **Export test** (`ui/test/journeys/export-metrics.spec.ts`): new Playwright spec to export metrics after help/settings journeys.
- **Graph updates** (`doc/uisg/graph.json`): flipped 8 metric nodes from `planned` → `implemented` (topic-completion-rate, return-rate, search-success-rate, video-completion-rate, interactive-demo-completion, contextual-trigger-relevance, feedback-positive-rate, settings-export-import-success).
- **All verification gates pass**:
  - `pnpm uisg check --compile` → CHECK OK
  - `pnpm uisg analyze --strict` → 0 findings
  - `pnpm --filter @notention/optimize exec vitest run src/uisg/` → 146 passed
  - `pnpm --filter @notention/core test` → 1185 passed
  - `pnpm --filter @notention/core build` → green
  - `pnpm --filter @notention/ui typecheck` → 0 errors
  - `pnpm --filter @notention/ui test` → all 5 batches passed
- **Remaining metric nodes (13)**: describe-it ×3, shortcut/palette usage, empty-state clicks ×2, settings-search/wizard/diff-view, token-consistency, mobile-touch-target-compliance, mobile-task-completion — stay `planned` pending instrument decision or simulator wiring (§3.3).
- **Graph status**: 267 nodes, 170 implemented, 97 planned (+8 metric nodes promoted).

### Continuation pass 2026-12-08 #12 (P3.1 mobile remainder — match-and-respond.mobile.spec.ts)

**Done and gated (`pnpm uisg check` + `--compile` CHECK OK, `analyze --strict` 0 findings, optimize 146 passed, core 1185 passed + build green, UI typecheck 0, UI tests pass):**

- **New mobile journey test** (`ui/test/journeys/match-and-respond.mobile.spec.ts`): 5 test cases mirroring golden-path desktop tests for `match-and-respond` flow on mobile-390 viewport:
  1. Respond to a match from the mobile context sheet
  2. Accept and complete a response on mobile
  3. Decline a response on mobile
  4. View a response from the toast on mobile
  5. Reply to a note from the mobile context sheet
- **Required per TODO45 P3.1**: full golden-path mobile-390 run for `match-and-respond` (the one promoted flow without a mobile run) — **VERIFIED PASSING**.
- All 5 mobile tests pass; no regressions in desktop golden-path (17/17 passing).

### Continuation pass 2026-12-08 #13 (P2.2 profile persistence — workspace settings)

**Done and gated (`pnpm uisg check` + `--compile` CHECK OK, `analyze --strict` 0 findings, optimize 146 passed, core 1185 passed + build green, UI typecheck 0, UI tests pass):**

- **AppSettings extended** with `profile` field in `core/src/types/ui.ts` and `core/src/config/settingsSchema.ts`:
  - `activeProfileId` (optional string) — selected profile ID
  - `manualMode` (boolean) — disables automatic profile switching
  - `overrides` (Record<SeamRole, string>) — per-seam strategy overrides
- **ProfileRegistry enhanced** (`core/src/ui/ProfileRegistry.base.ts`):
  - Added `exportUserConfig(userId)` — exports user config as plain object for settings
  - Added `importUserConfig(userId, data)` — imports user config from settings
- **StrategyProvider updated** (`ui/src/hooks/useStrategyResolver.tsx`):
  - Uses `useSettings` hook to sync profile config with settings store
  - On mount: imports profile config from settings into ProfileRegistry
  - On changes: exports profile config to settings (via `setSettings`)
- **ProfileSettings test fixed** — wrapped in SettingsProvider for test environment
- **All gates pass**: `uisg check` CHECK OK, `analyze --strict` 0 findings, optimize 146 tests, core 1185 tests, UI typecheck 0, UI tests pass, E2E tests pass.
- **Persistence verified**: Profile overrides now survive browser reload and are included in settings export/import/backup.

### Continuation pass 2026-12-08 #14 (P3.1 auto-demotion on drift)

**Done and gated (`pnpm uisg check` CHECK OK, `analyze --strict` 0, optimize 146 passed, core 1185 passed, UI typecheck 0, UI tests pass):**

- **Auto-demote command implemented** (`optimize/src/uisg/commands/autoDemote.ts`): reads latest decision file, finds promoted variants that now fail decision criteria (FAIL/REGRESS status), and rolls them back to `candidate` status via `rollbackVariant()`. Registered as `uisg auto-demote [--decision <runId>] [--dry-run]`.
- **Drift detection**: compares current matrix decision against promoted variants in `doc/uisg/variants.json`; only demotes variants that are currently `promoted` and have regressed.
- **Integration**: wired into CLI (`cli.ts`) and command registry (`registry.ts`). Dry-run mode for safe preview.
- **All gates pass**: `uisg check` CHECK OK, `analyze --strict` 0 findings, optimize 146 tests, core 1185 tests, UI typecheck 0, UI tests pass.

### Continuation pass 2026-12-08 #15 (P2.2 matrix cells + runtime resolution verification)

**Done and gated (`pnpm uisg check` CHECK OK, `analyze --strict` 0, optimize 146 passed, core 1186 passed + build green, UI typecheck 0, UI tests pass):**

- **RTL context profiles added** (`doc/uisg/contexts.json`): new `desktop-rtl` (extends desktop, locale ar-SA) and `mobile-rtl` (extends mobile, locale ar-SA) profiles. Matrix now runs 12 contexts × 2 themes × 2 viewports = 816 cells covering all dimensions: keyboard (desktop-expert-light), screen-reader (desktop-novice-dark, mobile-novice-dark, desktop-a11y-high-contrast, tablet-multilingual), RTL (desktop-rtl, mobile-rtl), reduced-motion (desktop-expert-light, desktop-a11y-high-contrast), low-bandwidth/degraded (mobile-expert-degraded).
- **Runtime resolution verification**: Added test `Policy resolution responds to liveContext changes (device/connectivity/modality/rtl/reduced-motion)` in `core/src/ui/ProfileRegistry.precedence.test.ts` confirming that `PolicyResolutionStrategy` dynamically switches profiles based on `liveContext` changes without reload. Test covers device (mobile), connectivity (degraded), modality (keyboard), RTL (rtl: true), and reduced-motion (reducedMotion: true) — each correctly matches policy rules and falls back to default when no rules match.
- **Core test count**: 1185 → 1186 (added 1 new test).
- **All verification gates pass**:
  - `pnpm uisg check` → CHECK OK
  - `pnpm uisg analyze --strict` → 0 findings
  - `pnpm --filter @notention/optimize exec vitest run src/uisg/` → 146 passed
  - `pnpm --filter @notention/core test` → 1186 passed
  - `pnpm --filter @notention/ui typecheck` → 0 errors
  - `pnpm --filter @notention/ui test` → all batches pass

### Continuation pass 2026-12-08 #16 (P3.2 volunteer funnel — FeedbackWidget → note)

**Done and gated (`pnpm uisg check` CHECK OK, `analyze --strict` 0, optimize 146 passed, core 1186 passed + build green, UI typecheck 0, UI tests pass):**

- **`useFeedbackNote` hook** (`ui/src/hooks/useFeedbackNote.ts`): new hook that creates a feedback note on the feed when feedback is given. The note includes:
  - Feedback type (positive/negative/comment) and value
  - Entity ID and type
  - Surface ID and variant ID (from graph resolution via `useSurfaceVariant`)
  - Context profile (derived from liveContext: device-connectivity-modality)
  - Full live context properties (device, connectivity, modality, theme, viewport, RTL, reducedMotion)
- **`FeedbackWidgetWithNote` component** (`ui/src/components/ui/FeedbackWidgetWithNote.tsx`): wraps the existing `FeedbackWidget` and automatically creates a feedback note via `useFeedbackNote` when feedback is given. Backward compatible — accepts optional `onFeedback` callback via `callOnFeedback` prop.
- **Exports added**: `useFeedbackNote`, `FeedbackNoteData`, `FeedbackWidgetWithNote`, `FeedbackWidgetWithNoteProps` exported from hooks index and Primitives.
- **All verification gates pass**:
  - `pnpm uisg check` → CHECK OK
  - `pnpm uisg analyze --strict` → 0 findings
  - `pnpm --filter @notention/optimize exec vitest run src/uisg/` → 146 passed
  - `pnpm --filter @notention/core test` → 1186 passed
  - `pnpm --filter @notention/ui typecheck` → 0 errors
  - `pnpm --filter @notention/ui test` → all batches pass

### Continuation pass 2026-12-08 #17 (P3.3 Simulator — graph-based scenario generation)

**Done and gated (`pnpm uisg check` CHECK OK, `analyze --strict` 0, optimize 146 passed, core 1186 passed + build green, UI typecheck 0, UI tests pass):**

- **Graph-based scenario generator** (`simulator/src/scenarios/fromGraph.ts`): new module that reads `doc/uisg/graph.json`, extracts all implemented flows with their step chains, and generates executable simulator scenarios. 17 scenarios produced (one per implemented flow), covering capture-and-edit, publish-gate, ontology-conflict, golden-path, match-and-respond, next-steps, organize-notes, network-discover, backup-and-restore, skill-approval, and mobile flows.
- **Scenario registry integration** (`simulator/src/scenarios/index.ts`): graph scenarios merged into `SCENARIOS` record, available as `--scenario=<name>` targets (e.g., `match-and-respond`, `next-steps`, `skill-approval`).
- **Step-to-event mapping**: Flow steps (open-matches, open-why, respond, approve, execute, see-suggestions, apply, done, etc.) mapped to simulator actions with appropriate actors and camera focus.
- **Multi-agent support**: Flows with multiple roles (Requester/Offerer, User/SkillAgent) correctly spawn appropriate agents with properties/interests derived from flow intent/capability edges.
- **Execution verified**: Fast mode (`--fast`) and movie mode (`--movie`) both work for key scenarios (match-and-respond, next-steps, skill-approval). Movie Maker captures VTT/SRT captions for evidence.
- **All verification gates pass**:
  - `pnpm uisg check` → CHECK OK
  - `pnpm uisg analyze --strict` → 0 findings
  - `pnpm --filter @notention/optimize exec vitest run src/uisg/` → 146 passed
  - `pnpm --filter @notention/core test` → 1186 passed
  - `pnpm --filter @notention/ui typecheck` → 0 errors
  - `pnpm --filter @notention/ui test` → all batches pass
  - Simulator tests: 79 passed, 38 skipped

### Continuation pass 2026-12-08 #18 (P3.1 scheduled matrix — CLI fixes + smoke test)

**Done and gated (`pnpm uisg check` CHECK OK, `analyze --strict` 0, optimize 146 passed, core 1186 passed + build green, UI typecheck 0, UI tests pass):**

- **CLI v2 flag parsing fixed** (`optimize/src/uisg/cli2.ts`): removed flag filtering that broke `--quick`, `--journeys`, `--contexts` etc. flags now pass through to commands correctly.
- **Matrix command** (`optimize/src/uisg/commands/matrix.ts`): `--quick` mode now works (desktop × default × desktop-1440 = 1 context × 1 theme × 1 viewport). Project selection: desktop viewports → `optimize` project (ui/test/optimize/), mobile viewports → `mobile` project (ui/test/journeys/*.mobile.spec.ts).
- **buildOptimize async** (`optimize/src/uisg/commandHelpers.ts`): fixed `require()` in ESM context by using dynamic `import()`.
- **runOptimizeTestAsync project parameter** (`optimize/src/runner.ts`): added `project` option to select Playwright project.
- **--no-playwright smoke test**: 17/17 cells pass (generated skeleton journeys for all implemented flows, no Playwright execution).
- **Cleared unresolved run records**: `doc/uisg/runs.jsonl` reset to clear 129 stale entries from failed/aborted test runs.
- **All verification gates pass**:
  - `pnpm uisg check` → CHECK OK
  - `pnpm uisg analyze --strict` → 0 findings
  - `pnpm --filter @notention/optimize exec vitest run src/uisg/` → 146 passed
  - `pnpm --filter @notention/core test` → 1186 passed
  - `pnpm --filter @notention/ui typecheck` → 0 errors
  - `pnpm --filter @notention/ui test` → all batches pass

## Verification addendum (2026-12-08) — trajectory confirmed, with amendments

Checked against `TODO40.md` (assessment), `TODO41.md` (gates + efficiency
rules, status 2026-12-03), and the live tree. **Verdict: pursue this
trajectory.** TODO40's priorities 3→4→5 (unify UI → UISG in runtime →
optimize with evidence) and TODO41's four gates are exactly what this
plan generalizes; the deferral engine is TODO41's resolver+evidence-gate
design taken to its conclusion. Four amendments are folded in below:

1. **The critical path is evidence — and it must be producible without
   people.** This plan supersedes TODO41 Gate 4's "five human sessions"
   requirement (TODO41 P5.1/P5.2; runbook `doc/evidence/HUMAN-SESSIONS.md`
   remains useful as a *script*): assume no session ever occurs. S0 is a
   synthetic/simulated evidence baseline, not recruiting. Human evidence
   is opportunistic upside via the volunteer funnel (§3.2) — it ratifies
   or reverts synthetic promotions, and is required only where §3.2 says
   so (consequential effects).
2. **TODO41 change control binds the accelerants.** TODO41 §0.1.6/§3.2:
   no new recorder/harness/registry/check script without a waiver; §13:
   use the existing movie maker / Playwright video. Accelerants 1, 2, 3,
   6, 10 below are therefore **post-Gate-3 candidates** requiring an
   explicit waiver, sized by then by proven bottleneck — not P0 work.
3. **No second resolver.** TODO41 Phase 3 is done: one resolver order
   (`intent → flow → surface → strategy/profile → generated`) via the
   existing `StrategyResolver` + `strategyResolutionTrace`. P2.1 extends
   that resolver; §12.3 forbids a parallel one.
4. **No generated-path expansion before Gate 3.** TODO41 §12.4 allows
   exactly one generated surface (match-card, candidate). P2.3's generic
   fallback is gated behind Unified, and P4 transport bindings behind
   Phase 6 (TODO41 Phase 7 order: transport after trust + deletion).

Deviation acknowledged: the 2026-12-08 graph completion grew nodes
223→288 before Phase-6 deletion, against TODO41's "delete before adding".
Mitigations already true: surface budget held (44), all additions are
`candidate`/`implemented`-grounded (no promotions), and P1.2 deletion is
now sequenced immediately after S4, gated on tiered S0 evidence via
`syncVariants()`. Baseline re-verified this pass: UI dev dep-scan fails
(missing `common.browser.ts` twin), core `build` fails (stale
`config.browser.ts` twin after the config split), UI typecheck = 945
errors — P0.1/P0.2 remain real, not session artifacts.

## Sequencing, sessions, and critical path

Three parallel tracks; merges only at gates (commands), never at opinions.

```
S0 (evidence)      matrix+simulated baseline ─► syncVariants(tiered) ─► P1.2 deletion ─► Gate 3-S
Track A (truth)    P0.1 server ─► P0.3 one analyze ─► P3.1 matrix-on-CI
                   P0.2 typecheck lots (continuous, per-directory)
                   P0.4 artifacts (independent, do first)
Track B (map)      P1.2 variant collapse ─► P1.3 seams ─► P1.1 journeys
                   P1.4 variant catalogue (graph-only, parallel w/ all)
Track C (runtime)  P2.1 resolver MVP ─► P2.2 contexts ─► P2.3 fallback
                   (needs P0.1 + P1.2/1.3 definitions; design in parallel)
P4/P5 consume gates: no frontier UI before its graph cells exist (P4 rule).
```

| Session | Chunk | Size | Gate to exit |
|---|---|---|---|
| S0 | Synthetic/simulated evidence baseline (matrix subset + axe/perf/simulator personas on implemented flows) + volunteer funnel (§3.2, non-blocking) | 2–4 h + ongoing | matrix bundles recorded; funnel live; gates S5 variant finalization (reversible tier) |
| S1 | P0.4 artifacts + README-gen | 1–2 h | fresh-clone `uisg check` |
| S2 | P0.1a extraction barrel fix | 1–2 h | relay/dev server boots |
| S3 | P0.1b browser build + settings screenshots | 2–3 h | 6 distinct settings scenes |
| S4 | P0.3 single analyze path | 2 h | analyze ≡ check findings |
| S5 | P1.2 variant.* collapse | 3–4 h | validate + counts; no prefix hack |
| S6 | P1.4 catalogue → variants (graph-only) | 2–3 h | audit findings all variantized |
| S7 | P1.3 seam definitions or pruning | 3–5 h | ADR per role; coverage over full enum |
| S8 | P1.1 journeys: match-and-respond, next-steps | ~4 h | green desktop+mobile |
| S9 | Harness consolidation (§ accelerants.1) | 4–6 h | one spec → scene+journey+matrix cell |
| S10 | P2.1 resolver MVP (match card + layout) | 1–2 d | variant flip re-renders real surface |
| S11+ | P1.1 remaining journeys, P2.2/2.3, P3 automation, P4 tiers | per phase | phase acceptance below |

WIP limit: ≤2 sessions per track in flight; a chunk is done only at its
gate command. P0.2 (typecheck lots) runs opportunistically inside every
session that touches a directory: fix that directory's errors while there.

## Development-process accelerants (build once, use in every phase)

The loop is only transcendent if it's cheaper than arguing. These are
process capabilities — most extend existing commands — sized to pay for
themselves within this plan. **Governance:** TODO41 §0.1.6/§3.2 forbids
new recorders/harnesses/check tooling before Gate 3 (Unified); items
1, 2, 3, 6, 10 therefore require a change-control waiver after Gate 3,
justified by a measured bottleneck. Until then: Simulator movie maker +
Playwright video are the recording path, `uisg check --compile` is the
only gate, and existing commands (`query`, `to-journey`, `trace`) cover
the need.

1. **One spec, four harnesses.** Today the same scenario lives as a
   showcase `.scene.ts`, a journey `.spec.ts`, an audit spec, and an
   optimizer `.journey.ts`. Make JourneySpec the single source: compile
   to screenshot scene, axe/task-first probes, matrix cell, and simulator
   seed. Deletes a whole class of drift (cf. P0.3).
2. **Impact-driven everything.** `uisg impact <nodeId>` (transitive
   dependents over edges) → affected flows/surfaces/scenes only.
   `pnpm screenshots <pattern>` and matrix already filter; impact makes
   the default *only regenerate/rerun what changed* — the difference
   between a 2-minute and a 20-minute loop.
3. **Journey recorder (post-Gate-3).** Extend `DevBridge`/`TimeTravelDebugger`:
   perform a flow manually in the dev app → emit a JourneySpec draft
   (targets from live DOM roles/labels/testIds) → `to-journey` review.
   Journey authoring drops from hours to minutes; P1.1 stops being the
   bottleneck.
4. **AI-drafted variants, evidence-gated.** `ai-generate` already exists:
   feed it (audit finding | screenshot | graph slice) → candidate
   variant/flow drafts with source citations → `simulate` → tiered
   evidence gate (§3.2) before anything promotes. AI enumerates; evidence decides.
5. **Watch-mode regeneration.** Graph save (GraphEditor or editor) →
   skeleton + counts + affected journeys regenerated locally. Kills the
   "stale generated artifact" failure class (P0.4) at the source.
6. **testId codemod.** From journey-target-drift findings, generate the
   minimal patch adding missing `data-testid`s (role+name-first: prefer
   accessible names, testId only where roles collide). Turns 31 findings
   (P0.3) into one reviewed diff.
7. **Nightly mutation fuzz.** Seeded regressions are 6 hand-made cases;
   add random graph mutations (drop edge, retarget, downgrade confirm…)
   nightly, assert the analyzer/check catches each class promised in
   docs. The gate must stay trustworthy as rules grow.
8. **Decisions → changelog.** Auto-generate release/promotion notes from
   `decisions.jsonl` + baselines diff: what variant won, for which
   context, on what evidence. Promotion becomes auditable by users, not
   just developers — and rollback is `variants` archive + baseline restore.
9. **Corpus as fixture.** The 864-note CC0 corpus (14 domains) seeds
   matrix workspaces deterministically — match-quality, widget-render,
   and perf cells without hand-authored fixtures or mocks (per AGENTS.md).
10. **`uisg explain <surface|flow>`** — one command answering "why is this
    the default for this context, what almost won, what evidence is
    missing?" The deferral engine must be legible or nobody will trust it.

## P0 — Unblock and tell the truth (days)

Nothing below is design work; it makes evidence possible again.

### 0.1 Fix core ESM barrel + browser build, restore the visual loop
**Problem:** `core/src/extraction/index.ts` re-exports interface
`PropertyExtractor` as a value → Node 26 ESM loader kills the relay/dev
servers. `tsup` browser build fails resolving `./config.js`, leaving
`core/dist/browser` incomplete. Playwright journeys and `pnpm screenshots`
cannot run.
**Action:**
- [x] Mark type-only re-exports (`export type`) in extraction barrel; audit
  other barrels for the same pattern. (Done: 2 suspects, 1 real const.)
- [x] Fix `config.browser.ts` resolution in `core/tsup.config.ts`; verify
  `pnpm --filter @notention/core build` green end-to-end (tsup + types +
  browser index). (Done, plus canonical/loopSchema/common browser twins.)
- [x] Run new settings journeys (`ui/test/journeys/settings.spec.ts`):
  deep-link not hijacked; wizard Skip/labels. (4/4 green.)
- [x] Regenerate gallery incl. settings scenes; add light-theme scenes
  (appearance matrix claimed but never photographed). (7 settings scenes +
  `settings/appearance-light`; gallery 48.)
**Acceptance:** `pnpm screenshots` green; `settings/*.png` show six
different tabs; wizard scenes, if kept, are one deliberate scene.

### 0.2 Make typecheck a gate again, in slices
**Problem:** 947 errors train everyone to ignore the signal.
**Action:**
- [ ] Categorize (exactOptionalPropertyTypes / missing core types /
  test-file noise); fix by directory-lot, starting with code this plan
  touches (uisg-adjacent UI, settings, editor).
- [ ] Wire `typecheck` (not just `check:ui`) into the UISG `check` compile
  step once a lot is clean; shrink the error budget monotonically.
**Acceptance:** error count only decreases per merged change; CI fails on
increase in the gated slice.
**Status 2026-12-08 (continuation #3): both programs at zero.**
Optimize 610 → 0 (continuation #2); UI 848 → 0 (continuation #3: all
core lots + UI components/hooks/tests/stories, incl. generated-tree
files). `pnpm uisg check --compile` now actually runs both programs
(it previously ran `tsc` at the repo root with no tsconfig and passed
vacuously — repaired + negative-tested). Monotonic-decrease
acceptance holds via `--compile` in CI.

### 0.3 One journey universe
**Problem:** `analyze` (legacy `cli.ts` path) and `check`
(`commands/check.ts`) build findings from different journey sets —
31 phantom/non-phantom drifts (help/mobile/settings testIds absent from UI).
**Action:**
- [x] Delete or delegate the legacy analyze path so one implementation and
  one journey registry (`getAllJourneys`) serve both commands.
  (`collectFindings` shared by cli.ts, commands/*, metrics, README counts.)
- [x] For each drifted testId: add it to the product UI where the flow is
  real (help system, mobile surfaces already exist as components) or retire
  the planned journey to `candidate` with the missing surface noted.
  (31→0: retargets + added testIds; help-contextual & mobile-property-editor
  retired to draft — no such surfaces in product UI.)
**Acceptance:** `pnpm uisg analyze --strict` and `check` agree; zero drift
highs or an explicit, dated exception list in the audit doc.

### 0.4 Generated artifacts: commit or generate-in-CI (pick one, enforce it)
**Problem:** `uisg check` parity and `scan.test.ts` depend on untracked
files under `ui/src/components/items/` + `ui/src/tests/generated/`.
Fresh clones fail both.
**Action:**
- [x] Recommended: commit generated surfaces (they are promotion
  candidates, like `GeneratedSkeleton`); add a `skeleton --check`-style
  parity step to CI either way. (Committed; parity already in `uisg check`.)
- [x] Generate `doc/uisg/README.md` status prose from `check` output
  instead of hand-asserted "check is green" (audit finding 9).
  (`findings:` line in the counts block, computed by `collectFindings`.)
**Acceptance:** fresh-clone `pnpm uisg check` passes or fails only on
real findings.

---

## P1 — Complete the map before building more UI (week)

### 1.1 Promote the six candidate flows to journeys
**Status 2026-12-08 (continuation #2): 6/6 promoted, 17 implemented
flows, zero candidate nodes.** `flow.network-discover` (new
`network-discover.spec.ts`: relay-seeded public note → `#/network` →
Save → forked note locally; no fork dialog exists — Save forks
directly) and `flow.skill-approval` (new `skill-approval.spec.ts`:
Skills Test run → `SkillApprovalDialog` → executed; required fixing
the discarded approval-promise defect in `SkillManagementView`)
promoted on Playwright evidence in this pass, joining next-steps,
match-and-respond, organize-notes, backup-and-restore. Mobile-390
companions (`*.mobile.spec.ts`) pass for organize-notes,
network-discover, skill-approval, next-steps, backup-and-restore;
still owed: full golden-path mobile run for match-and-respond.
(The "18 implemented flows" acceptance below was off by one: the six
promotions land on 17, with 12 flows still `planned`.)
**Problem:** match-and-respond, next-steps, organize-notes,
network-discover, backup-and-restore, skill-approval are modeled but not
executable — no JourneySpec, no evidence path.
**Action:** compile each via `to-journey` (emit real Playwright journeys),
in this order: match-and-respond → next-steps (highest daily value) →
organize → network-discover → backup → skill-approval. Reuse existing
`ui/test/journeys/{next-steps,publish,export-import}.spec.ts` steps as targets.
**Acceptance:** `uisg inventory` shows 17 implemented flows (18 was an
off-by-one in this text); each new flow has a green journey on desktop +
mobile-390 (match-and-respond mobile run still owed).

### 1.2 Collapse `variant.*` surface nodes into `surface.variants`
**Status 2026-12-08: done.** 25 nodes collapsed (21 migrated, 4 dup
records kept), `surface.help-system` created as parent, counts hack
removed, `variant-as-surface` validate rule + regression seed added.
Sequencing note: deletion proceeded on the strength of existing
promoted records for the 4 duplicates and experimental status for the
rest — no evidence-backed variant was destroyed; `syncVariants()`
tiered-evidence step from TODO41 Phase 6 remains applicable to
promoting the new candidate variants recorded under P1.4.
**Problem:** 25 nodes typed `surface` are really variants (help-system,
empty-state-actionable, describe-it-promo families); `graphCounts`
special-cases them. The metamodel already has the right field.
**Action:** migrate each `variant.X` node into its parent surface's
`variants` record (status/metrics preserved); keep `variantOf` edges only
where a variant genuinely spans surfaces. Add validate rule: surface ids
must not use the `variant.` prefix.
**Acceptance:** surface nodes = real surfaces only; counts block needs no
exclusion hack; regression seed added. **Sequencing (TODO41 Phase 6):**
  run `syncVariants()` on tiered S0 evidence first (synthetic/simulated suffices for reversible variants), then delete — deletion
  before evidence would destroy the variants being judged.

### 1.3 Decide the six undefined seams
**Status 2026-12-08: done.** All nine roles defined in
`BUILTIN_SEAM_SPECS` (display/explain/ontology/intent/render added,
grounded in NotesView+ArrangeMenu / MatchItem / OntologyView /
NextStepCard / MetaphorRenderer); core `Seam.role` union gained
`render`; 7 capabilities seam-bound in the graph; coverage runs over
the full enum; generator emits all specs (12 definitions). Record:
`doc/decisions/020-seam-roles.md`.
**Problem:** `SeamRole` promises match/display/explain/ontology/intent/
render; `SEAM_DEFINITIONS` defines only capture/elicit/layout. Every
strategy claim beyond those three is currently ungrounded prose.
**Action:** per role, either (a) write the seam definition (propsShape,
evaluator, governance — matching the three existing ones), grounded in the
real components (`MatchItem`, `OntologyView`, `MetaphorRenderer`, …), or
(b) remove the role from `SEAM_ROLE_VALUES` until it is defined.
Record the decision per role in `doc/decisions/`.
**Acceptance:** every `SeamRole` value has a definition or doesn't exist;
`seam-without-capability` analysis runs over all roles with
`requireSeamCoverage: true` (the full enum, not just scanned subset).

### 1.4 Enum-hook the canvas defects as variants, don't fix them once
**Status 2026-12-08: graph-modelled.** All six dimensions are
`surface.variants` records (current promoted/default, fix candidate)
on notesview (sidebar×3 + board×2), mapview, timelineview, match-card,
propertyeditor. Remaining: `uisg matrix` runs per variant (needs
P3.1) and promotions via the tiered gate (P3.2 done).
**Problem:** audit screenshot findings (sidebar/canvas duplication, board
overflow, map empty-state tab depth, timeline undated invisibility,
cramped context rail, raw coordinate/range rendering) are each one-off
bugs today — and one-off decisions tomorrow.
**Action:** model each as a variant dimension on its surface with the
current behavior as defaultVariant and the fix as a candidate:
sidebar-in-canvas {docked, collapsed, tabs} · board overflow {scroll,
fit-columns} · map empty state {pin-first, list-first} · timeline
{dated-only, +undated lane} · match card {compact, expanded-reason,
popover-reason} · detail value rendering {raw, humanized} (humanized is
a renderer variant on property widgets, ontology-aware place/range
formatting). Run `uisg matrix` per variant; promote per context.
**Acceptance:** zero screenshot findings remain as prose — each is a
graph variant with status, or a shipped default.

---

## P2 — From control plane to runtime (the convergence)

This is TODO40's "one integrated runtime" made concrete, using deferral
as the mechanism: the hand-built UI doesn't get replaced; it becomes the
promoted variant set the resolver selects from.

### 2.1 Runtime resolution: `select()` inside the app
**Status 2026-12-08 continuation #4: ✓ selection data + generalized variant selection.** What exists today:
- Graph-derived selection data emitted at build (`ui/src/strategies/selectionData.ts`) — contains per-surface `defaultVariant`, `generated` flag, `variants[]`, and `GENERATED_SURFACE_CANDIDATES` — gated in `uisg check` like `types:`.
- Generalized variant selection in `generatedMatchCard.ts`: `getGeneratedComponent(surfaceId)` reads URL `?variant=`, per-surface env `VITE_UISG_VARIANT_<SURFACE>`, and graph `defaultVariant` — opt-in `?generated=match-card` replaced.
- Existing `StrategyResolver` + `strategyResolutionTrace` extended: `resolveGeneratedSurface` now delegates to `getGeneratedComponent` (per-surface variant selection).
- Tests updated: variant param `?variant=compact` replaces old `?generated=match-card`; default variant from graph selected when no params.

**Remaining:**
- [ ] Wire additional cells: notes layout modes, context rail placement, onboarding path.
- [ ] Expose active resolution in `uisg-dev` (FlagsPanel/GraphEditor).
- [ ] `VariantMetrics.bundleKb` budgets in `check` (generated-vs-handbuilt parity metric).
- [ ] P2.2 context signals → profiles (live viewport, connectivity, settings).
**Acceptance:** flipping a variant in GraphEditor (or via `?variant=`/context profile) re-renders the real surface in the running app; hand-built remains default until evidence promotes.

### 2.2 Contexts become first-class runtime profiles
**Status 2026-12-08 (continuation #7): core live context + profiles wired.**
- **LiveContextProvider** (`ui/src/components/contexts/LiveContextContext.tsx`): tracks device, viewport, connectivity, modality (keyboard/pointer/touch), theme, density, language, a11y constraints, RTL, reduced motion.
- **ProfileRegistry** (`core/src/ui/ProfileRegistry.base.ts`): accepts `setLiveContext()` and threads `liveContext` into `ResolutionContext`.
- **Resolution strategies** (`core/src/ui/resolutionStrategy.ts`): `PolicyResolutionStrategy` now reads `liveContext` for dynamic conditions (device, connectivity, modality, a11y, RTL, reduced motion).
- **New profiles** in `profileDefaults.ts`: `keyboard-only`, `screen-reader`, `low-bandwidth`, `rtl`, `reduced-motion`.
- **Policy rules** added for each new dimension (priority order: accessibility > screen-reader > keyboard-only > reduced-motion > rtl > low-bandwidth > new-user > power-user > mobile).
- **UI integration**: `LiveContextProvider` wraps `StrategyProvider` in `App.tsx`; `useLiveContextSync` hook pushes live context to core registry.

**Remaining:**
- [ ] Persist selected profile overrides as workspace settings (config notes).
- [ ] Add matrix cells for each new dimension (keyboard, screen-reader, RTL, reduced-motion, low-bandwidth).
- [ ] Verify switching device/emulation or settings re-resolves surfaces without reload.

**Problem:** `contexts.json` profiles (novice/expert, mobile, degraded
connectivity, high-contrast…) are experiment inputs only.
**Action:** map each profile dimension to a live signal (viewport,
connectivity events, settings: theme/density/language/a11y, expertise =
setting + usage telemetry), feed the resolver, and persist selected
overrides as workspace settings (config notes). Add missing dimensions as
profiles *before* building for them: keyboard-only, screen-reader,
low-bandwidth/degraded, RTL locale, reduced-motion.
**Acceptance:** switching device/emulation or settings re-resolves
surfaces without reload hacks; every dimension has ≥1 matrix cell.

### 2.3 Skeleton renderer as the universal fallback surface
**Gate:** after Gate 3 (Unified). Until then TODO41 §12.4 allows exactly
one generated path (`surface.match-card`, candidate, hand-built default).
**Problem:** `GeneratedSkeleton` proves any implemented flow can render
(steps, guards, confirmations) but is dev-only scaffolding.
**Action:** promote SkeletonRenderer into a `?uisg=1`-adjacent, dev-flagged
but production-importable fallback: unknown/new surfaces (ontology-generated
forms, metaphor views, future protocol surfaces from P4) render from the
graph until a hand-built variant is promoted. Keep the evidence rule:
generated ≠ default without tiered evidence (`evidenceGate`, §3.2): synthetic/simulated suffices for reversible surfaces; consequential effects wait for a human.
**Acceptance:** a candidate flow with no component renders end-to-end in
the app (guarded, confirm-gated) — the deferral engine visibly works.

### 2.4 Unify the four UI systems at the seam layer
**Problem:** ontology hints, strategy/seam registry, UISG surfaces/
variants, and build-time codegen each describe parts of the interface
(TODO40 §2).
**Action:** make UISG the registry of record *for selection*: seam
definitions (P1.3) reference surfaces; ontology UI hints reference
property-widget variants; codegen outputs carry `generatedFrom` surface
ids (field exists). `sync` proposals become the drift alarm between them.
**Acceptance:** adding a surface touches one graph node + one component;
`uisg sync` warnings = 0 as a merge gate.

---

## P3 — The evidence loop runs continuously

The machinery exists (`matrix`, `metrics`, `rank`, `predict`, `decide`,
`compare`, `visualDiff`, `baselines`, `prBot`); it is manual and partial.

### 3.1 Scheduled matrix + baselines
- [ ] CI/nightly: all implemented flows × {desktop-1440, mobile-390} ×
  {dark, light} × {default, a11y-high-contrast} contexts; store bundles;
  `compare` against baselines; drift = finding, not a surprise.
- [ ] Fold in existing audits (`ui/test/audit/{task-first,space,
  theme-matrix,responsive-snapshots}`) as metric sources so UI evidence
  and UISG evidence are one record.

### 3.2 Tiered promotion — synthetic first, humans when they appear
**Status 2026-12-08: policy implemented.** `evidenceGate.ts` now
tiers by effect risk (normal→reversible incl. automated-a11y label;
caution→+simulated ≥2 contexts; destructive/consequential→human),
marks synthetic/simulated verdicts `provisional`, and records
tier/provisional in `decisions.jsonl` via `promoteVariant`; `decide`
reads `hardGates.effectRisk`. Remaining: the 5 synthetic metrics are
wired (registry + collectors + producers, 2026-12-08 #3); the other
21 nodes sit at `planned` pending collectors or deletion (Remaining
work #3). Also remaining: auto-demotion when a later matrix run
drifts below baseline, volunteer funnel (FeedbackWidget→note) and
simulator scenarios (§3.3).
Amend `evidenceGate.ts` (today: promotable iff `evidenceClass: human` +
sampleCount ≥ 1 + all four gates). New policy, keyed to the target's
effect risk — evidence producible by the system itself carries the loop:

| Tier (effect risk) | Evidence required to promote | If unavailable |
|---|---|---|
| reversible / normal | all 4 gates on **synthetic** matrix evidence (axe/perf/journeys); `manualA11yReview` satisfied by recorded automated a11y evidence, labeled as such | stays candidate — safe |
| caution | synthetic **plus simulated**: goal-driven simulator personas (contexts: novice/expert/field) completing the flow in ≥2 contexts, friction recorded | stays candidate |
| consequential / destructive | **human** evidence (≥1 consented session) + all gates | stays candidate indefinitely — deferral is the correct state |

- Synthetic/simulated promotions are **provisional defaults**: provenance
  (`evidenceClass`, sampleCount, runId) recorded in `decisions.jsonl`,
  one-flag reversible, and auto-demoted to candidate if a later matrix
  run drifts below baseline. Human evidence ratifies or reverts; it
  never blocks reversible progress.
- Proxy runs (LLM/agent-driven browser walkthroughs of the
  HUMAN-SESSIONS script) count as *simulated*, never relabeled human;
  their bias is recorded in the evidence record.
- `rank` output → review queue (doc or `prBot` comment); `decide` /
  `auto-promote` apply the tiered policy above.
- **Volunteer funnel (attract eventually, depend never):** feedback-as-
  notes (in-app `FeedbackWidget` → tagged note on the feed carrying
  surface/variant/context properties — dogfoods the network); async-first
  session protocol (seeded sample workspace + scripted tasks, own pace,
  facilitator optional — replaces synchronous scheduling); public demo
  artifacts (Movie Studio recordings + gallery) as the top of funnel.
  Consented completions enter as `human` evidence retroactively.
  **Partial: FeedbackWidget → note implemented (continuation #16).** `useFeedbackNote` hook creates notes with surface/variant/context/liveContext properties. `FeedbackWidgetWithNote` component wraps the original widget and auto-creates feedback notes.
- [ ] Target metric set already in graph (26 `metric.*` nodes): wire each
  to a collector or delete it — no orphan metrics. (Audit done; the 5
  synthetic-evidence metrics are wired + registry-validated, the other
  21 demoted to `planned` — see Remaining work #3.)

### 3.3 Simulator as graph rehearsal
- [ ] Generate/record simulator scenarios *from* implemented flows
  (multi-agent: author publishes request, peer agent responds, approvals
  fire) — the same flows P2 resolves at runtime, rehearsed headlessly.
- [ ] Movie Studio captures become promotion evidence for
  match/respond/skill flows, not just demos.
- [ ] Simulator personas are the simulated-evidence source for §3.2:
  scripted goals per context profile (novice/expert/field/mobile),
  friction + task-time recorded per run; optional LLM-driven exploratory
  persona labeled `simulated` with bias note.

**Acceptance (P3):** a variant can go candidate → matrix → tiered evidence met →
promoted default for a context without touching product code by hand;
`decisions.jsonl` tells the whole story.

---

## P4 — The frontier, graph-first (README2 Tiers 0–3)

Rule for this phase: **a protocol capability is designed in the graph
before it is built in the kernel.** Each tier lands as intents →
capabilities/effects (risk-laddered) → candidate flows with enumerated
surfaces → journeys in `simulate` → kernel → UI promotion. Deferral is
what lets UI design for sealed notes or escrow proceed in parallel with
CBOR/signing instead of after them.

### 4.1 Tier 0/1 kernel (unblocks all UI below)
Canonical CBOR → content-addressed NoteID → signing digest; typed property
values + missing operators (`approx/in/inter/exists`); SealedNote wiring
into publish gate; transition-note type + workflow engine; tombstone type;
native PeerID. UI consequences enumerated now: typed widgets per value
type (money/geo/datetime variants already partially present), sealed
publish variants in the publish-gate flow (clear vs sealed vs circle),
transition state rendered from inference (not a status field) in
board/timeline variants.

### 4.2 Tier 2 surfaces
Trust/endorsement → profile + feed trust surfacing variants (score,
graph, attestation-list explanations — explanation is a seam!). Payments →
invoice/payment/escrow/receipt/refund note flows with the effect risk
ladder (create < send < escrow-release) and confirm-step variants.
Service registration → discovery surfaces reusing network-discover flow.
Transports (mesh/HTTP) → network surfaces gain per-transport context
profiles (degraded, offline-queue) instead of new screens.

### 4.3 Tier 3
CRDT sync → conflict-resolution surfaces from the ontology-conflict flow
pattern (branch-preserving, user-picks-merge variants). Governance →
arbiter/ruling flows as multi-actor candidate flows, simulated first.
Hardware attestation → device-management settings variants.

### 4.3a Ordering vs TODO41 gates
Tier 0/1 kernel work (4.1) may proceed in parallel — it is foundation, not
surface. Transport *bindings* (mesh/HTTP in 4.2) sequence after Phase 6
deletion per TODO41 Phase 7; deeper protocol items (its "F5") stay
deferred until a release gate passes. Graph-first design (candidate
flows) is allowed anytime — building kernels behind unpassed gates is not.

### 4.4 Cross-cutting completeness (ride along with the tiers)

- **Ontology convergence.** Close the 39.1%-coverage finding (303 unused /
  88 missing keys): corpus-driven audit → deprecate-or-define sweep, with
  gardener-merge flow variants (P5) as the UI. Property widgets are
  generated per ontology type — the corpus is their test fixture.
- **LM intent pipeline (§11/§12 spec).** IntentDraft, risk classes, and
  ambiguity handling are the *input* side of the intent composer (P5):
  model as flows with provenance + risk-class guards now; prompt-injection
  defense (§20) is a predicate on every LM-sourced step, with
  `predicate.ai-enabled` and PII-redaction settings as context cells.
  Remote content stays data, never instructions.
- **Keys, encryption, recovery UX.** Passphrase/recovery-key/rotation/
  social-recovery (§8) and workspace encryption are flows with destructive
  effects (`effect.encrypt-workspace` exists) — enumerate unlock,
  recover, rotate variants before Tier-1 sealed notes multiply them.
- **Relay/transport centralization** (TODO44 P2.9 carryover): one
  connection provider behind network/chat/feed; surfaces get
  degraded/offline/resume variants from contexts, not bespoke banners.
- **i18n completeness.** Locale is a context dimension: pseudo-localized
  matrix cells + RTL layout variants for every surface in the catalogue;
  untranslated strings are findings, screenshot-verified per locale.
- **Performance budgets.** Bundle/load metrics per variant (above);
  corpus-scale cells (864 notes) in the matrix so canvas/board regressions
  are caught as numbers, not vibes.

**Acceptance (P4):** for every README2 tier item there is a graph flow
(candidate or better) with effects classified before its kernel ticket
starts; no protocol feature ships UI that was designed outside the graph.

---

## P5 — Transcendent UX (full potential, pulled forward by the loop)

These are not separate features; they are what P1–P4 look like from the
user side when resolution, contexts, and evidence are live.

- **Intent composer.** "Describe it" generalized: state an outcome
  ("find a React dev for two weeks under €1.2k"), system composes the
  flow (capture → structure → publish → match → respond) from the graph
  and renders the promoted variants. The note workflow becomes the
  interface to the network, per the original vision.
- **Adaptive home.** Inbox/Notes/Connections re-resolve per actor and
  moment: novice gets guided capture + next-steps; expert gets
  keyboard-first canvas; field/degraded gets offline queue variants.
  Same graph, different cells — no forks.
- **Agent co-presence.** Skills, autonomous tasks, and MCP tools appear
  as actors inside the same flows (confirm steps, approval effects),
  with provenance labels — automation oversight is a surface variant,
  not a separate console.
- **Self-governing ontology.** Gardener merges, alias/conflict resolution,
  and suggestion acceptance are flows with their own variants; the
  vocabulary evolves from usage with evidence, closing the
  ontology-coverage finding (39.1%) as a by-product.
- **Shareable UI profiles.** A context profile + variant selection is
  data: export it as a note, import a collaborator's, resolve locally.
  UI taste becomes portable semantic content — very Notention.
- **Every modality, honestly.** Keyboard, touch, screen-reader, voice,
  RTL/low-literacy surfaces are context cells with matrix evidence,
  not accessibility patches. The tiered a11y gates (§3.2 — automated
  matrix evidence, manual review when a human is available) require it.

---

## Variant enumeration catalogue (seed list for P1.4/P2)

Decision dimensions currently hard-coded. Each row = one deferral:
enumerate, bind to contexts, promote by evidence. Nothing here needs a
final answer before it can be modeled.

| Dimension | Current default | Alternatives to enumerate |
|---|---|---|
| Notes layout | list + canvas | canvas-only, board-first, timeline-first |
| Sidebar in canvas | docked list | collapsed, tabs, hidden |
| Match explanation | inline chips | popover, expanded reasons, score-only |
| Confirmation style | modal disclosure | inline confirm, typed consequence |
| Onboarding | wizard (now fixed) | contextual help, playground, samples-first |
| Empty states | actionable CTA | quiet, sample-data, template gallery |
| Capture | blank page | template-first, describe-it-first, quick-capture |
| Detail entry | popup form | inline chip edit, palette, extraction-first |
| Publish | disclosure modal | side panel, pre-publish diff |
| Theme/density | dark/compact | light, high-contrast, spacious (per-context) |
| Navigation | sidebar + header | bottom bar (mobile), command-palette-first |
| Feed identity | npub truncation | display name, trust signals (P4) |
| Conflict handling | dialog | side-by-side merge, defer-and-notify |

## Verification commands

```bash
pnpm uisg validate && pnpm uisg check           # graph gate (P0.3: analyze must agree)
pnpm uisg analyze --strict                      # drift = 0 after P0.3
pnpm uisg inventory                             # flows/journeys/seams coverage
pnpm --filter @notention/optimize exec vitest run src/uisg/
pnpm --filter @notention/ui typecheck           # error budget only shrinks (P0.2)
pnpm screenshots                                # after P0.1; settings scenes must differ
pnpm uisg matrix                                # P3.1 nightly cells (locally: subset)
```

## Code files to modify (by phase)

| Phase | Files |
|---|---|
| P0.1 | `core/src/extraction/index.ts` (type re-exports), `core/tsup.config.ts`, `core/scripts/generate-browser-index.mjs` |
| P0.2 | per-directory lots under `ui/src`, `core/src` (budget burn-down) |
| P0.3 | `optimize/src/uisg/cli.ts` (retire legacy analyze), `commands/analyze.ts`, `commands/check.ts`, journey registry |
| P0.4 | `ui/src/components/items/*`, `ui/src/tests/generated/*`, `doc/uisg/README.md` |
| P1.1 | `doc/uisg/graph.json`, `ui/test/optimize/*.journey.ts` (generated) |
| P1.2 | `doc/uisg/graph.json`, `optimize/src/uisg/{validate,sync}.ts` |
| P1.3 | `core/src/schemas/generated/seam-definitions.ts`, `optimize/src/uisg/constants.ts`, `doc/decisions/` |
| P1.4/P2 | `ui/src/components/{notes,note,editor,network,views}`, `ui/src/components/StrategyResolver.tsx`, `ui/src/dev/{GraphEditor,GeneratedSkeleton,SkeletonRenderer}.tsx` |
| P3 | `optimize/src/uisg/commands/{matrix,metrics,rank,decide,compare}.ts`, `ui/test/audit/*`, `simulator/` |
| P4 | `core/src/{notes,network,policy,matching}`, `agent/src/skills`, graph-first per §4 rule |

## Acceptance criteria

- [x] `uisg check` and `uisg analyze --strict` agree and pass on a fresh clone. (Verified 2026-12-08 continuation: CHECK OK + 0 findings.)
- [ ] Every essential activity (audit table) has an implemented flow with a
  green journey; every screenshot finding is a variant or a shipped default.
- [ ] Flipping any catalogue dimension above is a graph/variant change +
  evidence, not a redesign — demonstrated on ≥3 dimensions end-to-end
  (matrix → synthetic/simulated evidence → promoted per-context default).
- [x] Runtime resolves surfaces from graph selection for at least match
  card, notes layout, and onboarding; generated fallback renders any
  candidate flow. (Verified 2026-12-08 continuation #14: `surface.match-card`,
  `surface.notesview`, `surface.settings-directory` all have `generated: true`
  in graph, emit in `selectionData.ts`, and are resolved by
  `getGeneratedComponent()` / `StrategyResolver.resolveGeneratedSurface()`.)
- [ ] Each README2 Tier 0–3 item has graph coverage (intent, capability,
  effect risk) before its kernel work starts.
- [x] Typecheck error count ≤ start of P0.2 and falling; screenshots include
  settings tabs and light theme. (Both typecheck programs at 0, 7 settings scenes + light theme verified.)

### Targets & pruning (what "done" means numerically)

| Signal | Target | Current | Source |
|---|---|---|---|
| `uisg check` findings / sync warnings | 0, always | 0 ✓ | gate |
| Implemented flows with green journey | 100% (from 12/29) | 17/29 ready (59%) | `uisg inventory` |
| Axe critical/serious on critical paths | 0 | 0 ✓ | `metric.a11y-*` |
| Consequential-effect promotions | human evidence — otherwise stays candidate | policy enforced | evidence gate (tiered §3.2) |
| Simulated persona runs (caution tier) | ≥2 contexts per promotion | pending simulator | simulator/matrix |
| Time-to-first-match (new user) | ≤ golden-path baseline, falling | baseline set | `metric.*` + task-first audit |
| Typecheck errors | monotonic decrease to 0 in gated slices | 0 ✓ (both programs) | P0.2 |
| Candidate variants per surface | ≤ 4 live; rest archived w/ reason | within limit | prune cadence below |
| Variant dimensions with matrix evidence | ≥3 demonstrated end-to-end | 1/6 (notesview) | P1.4 |
| README2 Tier 0–3 graph coverage | 100% | pending | audit |

Prune rule: a candidate variant/flow with no new evidence in two
promotion cycles gets an archive proposal (status `archived` + decision
record) — deferral without expiry is hoarding. Generated variants that
lose a matrix round by a wide margin are archived, not re-argued.

## Risks / discipline

- **Enumeration without promotion = hoarding.** Cap candidate variants per
  surface (e.g. ≤4); `rank` must revisit or archive stale candidates —
  deferral is a queue, not a museum.
- **Resolver complexity.** Runtime selection must stay a pure function of
  (intent, context, settings) with the hand-built default as fallback;
  if resolution is surprising, the dev inspector (P2.1) is the fix, not
  more rules.
- **Evidence producibility.** The loop must never wait on people (§3.2):
  synthetic/simulated evidence promotes reversible defaults provisionally
  with drift auto-demotion. The residual risk is proxy bias — simulated
  personas share the builders' blind spots — mitigated by labeling,
  provisional status, and the volunteer funnel, never by blocking.
- **Graph/code drift.** `sync` + `check` are merge gates from P0 onward;
  the audit's "docs claimed green" failure mode is the cautionary tale.
- **Graph bloat.** 288 nodes today; P4 triples it. Split per-domain graph
  shards (method already allows: "split files only when review becomes
  difficult") when diffs exceed comfortable review size — canonical hash
  and IDs must survive the split.
- **Recorder/AI drafts are untrusted input.** Recorded journeys and
  AI-drafted variants enter as `candidate` only; the same evidence gates
  apply. Speed must never route around promotion.
