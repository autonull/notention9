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

Done in the 2026-12-08 pass (see audit doc for detail):

- `metric` node type added; 26 mis-typed predicates retyped; 12 intents,
  seam/activity capabilities, 6 guard predicates, 7 effects (with runtime
  `EFFECT_ACTIONS` definitions), 6 candidate flows, 3 hyperedges modeled.
  Graph: 288 nodes / 281 edges / 29 flows. `pnpm uisg check` → **CHECK OK**,
  135 UISG tests pass.
- Settings-wizard trap fixed (deep links reach their tab; Skip always
  visible; labelled progress); 2 journeys added (unexecuted — see P0.1).

Still open / carried over:

- Dev server + screenshot regeneration blocked by pre-existing core breakage
  (extraction barrel ESM error; incomplete `core/dist/browser` build).
- UI `typecheck` baseline red: 947 errors (mostly
  `exactOptionalPropertyTypes` + cascading core types).
- `pnpm uisg analyze` reports 31 high `journey-target-drift` findings that
  `uisg check` does not — two journey/testId universes.
- 25 `variant.*` nodes still typed as `surface`; 6 `SeamRole` values have
  no seam definitions; generated `MatchCard`/`MatchItem` artifacts untracked.
- TODO44 leftovers: browser-export modernization (P2.8, deferred),
  relay-connection centralization (P2.9, partial), core unit-test gaps (P2.11).
- README2 Tiers 0–3 unbuilt: canonical CBOR, content-addressed NoteID,
  signing, typed property values, SealedNote, transition notes, trust,
  payments/escrow, mesh/HTTP/libp2p bindings, CRDT sync.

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
- [ ] Mark type-only re-exports (`export type`) in extraction barrel; audit
  other barrels for the same pattern.
- [ ] Fix `config.browser.ts` resolution in `core/tsup.config.ts`; verify
  `pnpm --filter @notention/core build` green end-to-end (tsup + types +
  browser index).
- [ ] Run new settings journeys (`ui/test/journeys/settings.spec.ts`):
  deep-link not hijacked; wizard Skip/labels.
- [ ] Regenerate gallery incl. settings scenes; add light-theme scenes
  (appearance matrix claimed but never photographed).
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
- [ ] Delete or delegate the legacy analyze path so one implementation and
  one journey registry (`getAllJourneys`) serve both commands.
- [ ] For each drifted testId: add it to the product UI where the flow is
  real (help system, mobile surfaces already exist as components) or retire
  the planned journey to `candidate` with the missing surface noted.
**Acceptance:** `pnpm uisg analyze --strict` and `check` agree; zero drift
highs or an explicit, dated exception list in the audit doc.

### 0.4 Generated artifacts: commit or generate-in-CI (pick one, enforce it)
**Problem:** `uisg check` parity and `scan.test.ts` depend on untracked
files under `ui/src/components/items/` + `ui/src/tests/generated/`.
Fresh clones fail both.
**Action:**
- [ ] Recommended: commit generated surfaces (they are promotion
  candidates, like `GeneratedSkeleton`); add a `skeleton --check`-style
  parity step to CI either way.
- [ ] Generate `doc/uisg/README.md` status prose from `check` output
  instead of hand-asserted "check is green" (audit finding 9).
**Acceptance:** fresh-clone `pnpm uisg check` passes or fails only on
real findings.

---

## P1 — Complete the map before building more UI (week)

### 1.1 Promote the six candidate flows to journeys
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
