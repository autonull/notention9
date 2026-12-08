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

Progress in the 2026-12-08 continuation pass (on top of the earlier
2026-12-08 graph-completion pass: 288 nodes then, now 264 after P1.2):

**Done and gated (`pnpm uisg check` + `uisg:check` both CHECK OK,
`uisg analyze --strict` 0 findings, optimize tests 275 passed):**

- **P0.1 ✓** Core ESM barrel type-only re-export fixed (audit found
  exactly 2 suspects; `WidgetType` is a real const). Browser build
  unblocked: `config.browser.ts` repointed to `config/index.js` (was
  stale `./config.js`), browser twins added for `config/canonical`
  (bundled JSON), `config/loopSchema`, and `utils/common` (the missing
  twin that broke UI dev dep-scan); stale `src/config.ts` tsup entry
  removed; `utils/candidateValidation` + `suggestions/note/signature`
  browser entries added (Vite dev was failing import-analysis on them).
  `pnpm --filter @notention/core build` green end-to-end (tsup + types
  + browser index); built ESM entries smoke-imported.
- **P0.3 ✓** One findings pipeline: `collectFindings()` in
  `optimize/src/uisg/analyze.ts` is now the single implementation used
  by legacy `cli.ts` analyze/check, `commands/analyze`, `commands/check`,
  and metrics — the legacy check that hid journey drift is gone. One
  testId scanner (`uiTestIds` in `cliUtils.ts`, upgraded for ternary
  literals and template-prefix families `prefix*`); the cli.ts and
  commandHelpers copies deleted/delegated. 31 journey drifts resolved:
  journeys retargeted to real UI testIds/roles, missing testIds added
  to real components (HelpSidebar, HelpProgressBar, ArrangeMenu,
  empty-state preset CTAs), and `help-contextual` +
  `mobile-property-editor` retired to draft (features absent; draft
  journeys no longer drift-flagged). `flow.mobile-property-editor`
  downgraded implemented→planned to match.
- **P0.4 ✓** Generated surfaces committed (`ui/src/components/items/`,
  `ui/src/tests/generated/`, skeleton journey files). README status
  block is generated: `findings:` count computed by the same
  `collectFindings` pipeline (`readmeFindingsCount` in `sync.ts`);
  hand-asserted prose numbers removed.
- **P1.2 ✓** All 25 `variant.*` surface nodes collapsed into parent
  `surface.variants` records (21 migrated; 4 duplicates where the
  parent record was already promoted kept the record, nodes deleted).
  Created missing parent `surface.help-system`. `graphCounts` prefix
  hack removed (45 real surfaces). Validate rule `variant-as-surface`
  + regression seed `reg-integrity-variant-as-surface` (7/7 seeds pass).
- **P1.3 ✓** All nine seam roles defined in `BUILTIN_SEAM_SPECS`
  grounded in real components (display→NotesView/ArrangeMenu,
  explain→MatchItem, ontology→OntologyView, intent→NextStepCard,
  render→MetaphorRenderer; core `Seam.role` union gained `render`).
  Seven graph capabilities bound to their seams. Coverage now runs
  over the full enum (`requireSeamCoverage: true`). Generator emits
  definitions for all specs (12 seams), so scan/graph agree 9=9.
  Decision record: `doc/decisions/020-seam-roles.md`.
- **P1.4 (graph) ✓** Six audit defects modeled as variants: notesview
  sidebar-{docked,collapsed,tabs} + board-{scroll,fit-columns},
  mapview map-{pin-first,list-first}, timelineview
  timeline-{dated-only,undated-lane}, match-card
  {compact,expanded-reason,popover-reason}, propertyeditor
  value-{raw,humanized}. Current behavior promoted/default, fix is
  candidate. Matrix runs per variant still pending (P3.1).
- **P1.1 (partial)** `flow.next-steps` and `flow.match-and-respond`
  promoted candidate→implemented with registered ready JourneySpecs
  mirroring the green Playwright evidence (next-steps.spec.ts 8/8;
  golden-path 15 passed + parity test fixed and green). Remaining
  four candidate flows below.
- **P3.2 (policy) ✓** `evidenceGate.ts` tiered by effect risk:
  normal→reversible (synthetic + automated-a11y label suffices),
  caution→synthetic + simulated in ≥2 contexts, destructive/
  consequential→human only. Synthetic/simulated verdicts carry
  `provisional: true` with tier provenance; wired through
  `decide` (`hardGates.effectRisk`) and `promoteVariant`, recorded in
  `decisions.jsonl`. Tests cover every tier.
- **P0.2 (slice)** UI typecheck 944 → 848. Plan-touched lots
  (help/settings/patterns/layout + useTouchGestures) cleaned to zero
  via systemic `| undefined` widenings (touch-gesture options,
  HelpAnalyticsEvent.topicId, Action.shortcut) plus guards. Remaining
  ~849 are core-src (504) and generated/editor/hooks lots.

**Visual loop restored:** settings journeys 4/4 green; settings
screenshots regenerated (7 scenes, six distinct tabs) plus a new
light-theme scene (`settings/appearance-light`).

**Known defects found this pass (not yet fixed):**

- Settings desktop nav is the generated scaffold
  (`components/settings/SettingsDirectory.tsx`): rows are non-clickable
  divs and search does not filter; the real nav
  (`components/patterns/SettingsDirectory.tsx`) is unused by
  SettingsView. Wire one, delete the other.
- `core/package.json` exports map lists 39 browser targets that are
  never built (only `candidateValidation`/`signature`/`config` fixed —
  the ones the UI imports). Audit/regenerate the map.
- `ui/src/generated/items/*` (old flat codegen tree the dev gallery
  imports) vs canonical per-shape trees (`components/items|status|…`):
  import paths in the old tree fixed this pass, but the duplicate
  tree should be deleted (P2.4).
- Pre-existing core test failures (untouched code): `survivalDomains`
  tests import a module deleted in d6248738; `generateDeterministicId`
  test is timestamp-flaky (`seeded` still uses `Date.now()`).
- `pnpm uisg run` (optimizer journey execution) is blocked by
  pre-existing optimize typecheck debt (`src/uiuxEvaluator.ts`
  exactOptional errors fail the optimize build it triggers).
- golden-path "chat and public notes stay reachable" flaked once.

Still open: P0.2 remaining lots, P1.1 four candidate flows, P2.1
runtime resolution generalization, P2.2–2.4, P3.1 scheduled matrix,
P3.2 metric-collector wiring + volunteer funnel + simulator
scenarios, P4/P5.

---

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
**Status 2026-12-08:** 2/6 promoted — `flow.next-steps` and
`flow.match-and-respond` are implemented with ready JourneySpecs
(evidence: next-steps.spec.ts 8/8, golden-path green incl. match-card
parity). Remaining: organize-notes (NotesView arrange/trash specs?),
network-discover (network-feed.scene + two-client-relay.spec.ts),
backup-and-restore (export-import.spec.ts), skill-approval
(publish.spec.ts). Each needs: JourneySpec mirroring the Playwright
spec, flow+steps promotion, skeleton regen. Blocker for optimizer-side
execution evidence: `uisg run` triggers the optimize build, which
fails on pre-existing exactOptional debt in `optimize/src/uiuxEvaluator.ts`
— fix that lot first (P0.2-style) to unblock.
**Problem:** match-and-respond, next-steps, organize-notes,
network-discover, backup-and-restore, skill-approval are modeled but not
executable — no JourneySpec, no evidence path.
**Action:** compile each via `to-journey` (emit real Playwright journeys),
in this order: match-and-respond → next-steps (highest daily value) →
organize → network-discover → backup → skill-approval. Reuse existing
`ui/test/journeys/{next-steps,publish,export-import}.spec.ts` steps as targets.
**Acceptance:** `uisg inventory` shows 18 implemented flows; each new flow
has a green journey on desktop + mobile-390.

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
**Status 2026-12-08: not yet generalized.** What exists today:
single-surface generated flag (`ui/src/dev/generatedMatchCard.ts`:
`?generated=match-card` / `VITE_UISG_GENERATED_SURFACE=1`),
`useStrategyResolver` hook + tests, offline `pnpm uisg select` writing
`doc/uisg/selection.json`, dev FlagsPanel/GraphEditor. Next chunk, in
order: (1) emit selection data from the graph at build (extend
`emitSeamProps`/`emitComponentMap`-style generator; gate its freshness
in `uisg check` like `types:`), (2) generalize the generated-surface
flag to per-surface variant selection read by the existing
StrategyResolver (match card first — parity test is green), then
notes layout/rail placement, (3) feed context profiles from live
signals (P2.2), (4) `VariantMetrics.bundleKb` budget in `check`.
**Problem:** `pnpm uisg select <intent> --context <profile>` computes the
right flow/surface/variant offline; the app never calls it.
**Action:**
- [ ] Ship graph-derived selection data to the client (generated JSON at
  build, like seam-props/component-map already are) and extend the
  **existing** `StrategyResolver` + `strategyResolutionTrace` (TODO41
  Phase 3, done) — one resolver order, no parallel resolver (§12.3): intent + active context
  profile → surface variant + strategy overrides.
- [ ] Wire the cells that matter first: match card (generated variant
  already exists behind `?generated=match-card` — generalize the flag to
  per-surface variant selection), notes layout modes, context rail
  placement, onboarding path (wizard vs contextual help vs playground).
- [ ] Expose the active resolution in `uisg-dev` (FlagsPanel/GraphEditor)
  so any screen shows *why* it rendered this way and how to override.
- [ ] Variants load lazily per surface; `VariantMetrics.bundleKb` budgets
  enforced in `uisg check` (a variant that bloats the shell fails the gate,
  however pretty). Generated-vs-handbuilt parity includes a step-count
  budget — TODO40 measured 25 generated steps vs 8 hand-built; that gap is
  a metric (`metric.load-time` family), not an anecdote.
**Acceptance:** flipping a variant in GraphEditor (or via
`VITE_UISG_GENERATED_SURFACE`/context profile) re-renders the real surface
in the running app; hand-built remains default until evidence promotes.

### 2.2 Contexts become first-class runtime profiles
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
reads `hardGates.effectRisk`. Remaining: wire the 26 `metric.*` graph
nodes to collectors or delete them (audit `metrics.ts` collectors vs
nodes), auto-demotion when a later matrix run drifts below baseline,
volunteer funnel (FeedbackWidget→note) and simulator scenarios (§3.3).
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
- [ ] Target metric set already in graph (26 `metric.*` nodes): wire each
  to a collector or delete it — no orphan metrics.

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

- [ ] `uisg check` and `uisg analyze --strict` agree and pass on a fresh clone.
- [ ] Every essential activity (audit table) has an implemented flow with a
  green journey; every screenshot finding is a variant or a shipped default.
- [ ] Flipping any catalogue dimension above is a graph/variant change +
  evidence, not a redesign — demonstrated on ≥3 dimensions end-to-end
  (matrix → synthetic/simulated evidence → promoted per-context default).
- [ ] Runtime resolves surfaces from graph selection for at least match
  card, notes layout, and onboarding; generated fallback renders any
  candidate flow.
- [ ] Each README2 Tier 0–3 item has graph coverage (intent, capability,
  effect risk) before its kernel work starts.
- [ ] Typecheck error count ≤ start of P0.2 and falling; screenshots include
  settings tabs and light theme.

### Targets & pruning (what "done" means numerically)

| Signal | Target | Source |
|---|---|---|
| `uisg check` findings / sync warnings | 0, always | gate |
| Implemented flows with green journey | 100% (from 12/29) | `uisg inventory` |
| Axe critical/serious on critical paths | 0 | `metric.a11y-*` |
| Consequential-effect promotions | human evidence — otherwise stays candidate | evidence gate (tiered §3.2) |
| Simulated persona runs (caution tier) | ≥2 contexts per promotion | simulator/matrix |
| Time-to-first-match (new user) | ≤ golden-path baseline, falling | `metric.*` + task-first audit |
| Typecheck errors | monotonic decrease to 0 in gated slices | P0.2 |
| Candidate variants per surface | ≤ 4 live; rest archived w/ reason | prune cadence below |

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
