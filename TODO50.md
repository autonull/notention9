# Notention — TODO50: Remaining work, reorganized (successor to TODO49)

**Created:** 2026-12-14 (successor drafted at TODO49 #101).
**This file is the single current plan.** TODO49 is frozen as the
historical record at #101 (continuations #49–#101: gate baselines,
Met records, demo-video track, perf/preload chain #90–#101); do not
append to it. TODO48 remains the preserved Development Opportunity
Catalog (untouched). TODO47/TODO46/TODO45 remain frozen earlier
history.

**Status (#5, 2026-12-14):** all TODO49 engineering items are
executed or tabled as blocked below. The completable queue is
§2.0 slice 3 voice capture (next, now unblocked by the full
verify), then the §2.1 llama.cpp measurement step (anytime;
provider implementation decision follows the numbers);
everything else waits on a human verdict, real-user sessions,
or a Gate-3 decision (§3). The usability discussion (§1) is
open: concerns are recorded as raised and reprioritize §2
before further engineering beyond §2.0. Full `pnpm verify`
passed end-to-end at #5 (exit 0, 411 s) after three latent
lane defects were fixed in-stream (see #5).

## 1. Usability concerns (queued discussion)

Raised by the user 2026-12-14 ("fundamental usability
concerns"), deferred until this successor was drafted so
decisions land in a lean file. **Discussion open:** the first
concern is recorded and confirmed below; further concerns are
expected. Record each as raised (date, concern, decision,
affected section) and reprioritize §2 from the outcomes before
starting engineering beyond the current §2.0 slice.

| Date | Concern | Decision | Affects |
|---|---|---|---|
| 2026-12-14 | System must feel like a regular free-form notebook/notepad/TODO app: at minimum just typing/speaking into it; everything else via careful progressive disclosure. User doubts current UI meets this (screenshots show complexity/noise beyond a simple notebook). | **Confirmed 2026-12-14: UI paradigm is priority 1.** Target: nearly notebook-app parity, especially new-user/empty notebook; just type (and speak, where supported) into it; all other functionality preserved and reorganized behind progressive disclosure — nothing removed. Assessment basis: skeleton already notebook-like (list+editor, empty state, keyboard capture); chrome density (dual search, arrange control, filter tabs/counts, status line, row metadata, permanent context rail) and missing voice input are the gaps. | New §2.0 candidate ahead of §2.1 (llama.cpp provider demoted); §3 rows unchanged; slice 1 executed as TODO50 #1 |

Standing context the discussion inherits (from TODO49, not
prejudged): no real-user latency distribution exists yet (§3,
§1.6 of TODO49); T5 demo-video verdicts are still owed (§3);
provider preference was settled at TODO49 #101 (smallest model
first, Gemini opt-in only); the 0.8B local-model candidate is
§2.1 below.

## 2. Engineering candidates (priority order)

§2.0 slice 3 voice / §2.1 provider measurement (anytime)
(the §2.1 measurement step may run anytime; its provider
implementation stays last).

### 2.0 Notebook-parity default surface (priority 1, from §1)

Target: nearly notebook-app parity, especially new-user/empty
notebook — just type (and speak, §2.0 slice 3) into it; every
other capability preserved behind progressive disclosure.
Nothing is removed; presentation is reorganized.

- **Slice 1 (done, TODO50 #1): empty-notebook parity.** The
  first-note screen (already rail-free) is now capture-first:
  an autofocus field ("Type here — it becomes your first note")
  creates the first note from typed text and opens it in the
  editor; preset copy reframed from knowledge-graph to
  notebook; "Load sample workspace" wired to the real
  `useDemoWorkspace` loader (was a toast-only stub that loaded
  nothing); keyboard-shortcuts card removed from the first
  screen. Optimize journey `empty-state-network` retargeted
  from the removed shortcuts card to `first-note-capture`
  (uisg journey-target-drift finding cleared). Perf harness
  INP setup now clicks the shipped CTA testid instead of blind
  coordinates (the capture field moved into its old spot).
  Proof: `empty-notebook` journey 2/2, `two-client-relay`
  (empty-state CTA consumer) 2/2, optimize journey 1/1,
  `uisg check` CHECK OK after sync.
- **Slice 2a (done, TODO50 #3): slim sidebar chrome.** One View
  disclosure (`sidebar-view-toggle`, session state, no settings
  key) in the history-rail header now carries the Arrange
  control and the filter tabs with counts; the default
  non-empty surface shows search + list only (header
  omni-search and New note unchanged). The counts status line
  is sr-only (`role="status"` live region) and deliberately
  stays mounted outside the disclosure so screen readers keep
  result counts while collapsed. A non-All section starts
  expanded (toggle reads `View · <section>`) so the active
  filter is never hidden. Row metadata de-emphasized: type
  chip is quiet faint text (no box), and chip + relative date
  are hover/focus-revealed on desktop rows (always quiet-
  visible on touch and in Trash); the trash action was already
  hover-revealed on desktop. Board/map/timeline bars
  (`notesview-collapsed-bar` / `notesview-tabs-bar`) unchanged.
  Guided tours keep working: the help executor's `findElement`
  opens the disclosure when a step targets a missing
  `arrange-*` control (poll finds it next pass, #99 pattern).
  Journeys use the idempotent `openSidebarView` support helper
  where the rail is mounted. Proof: organize + mobile-arrange
  4/4 desktop/390px (baseline 4/4 pre-change), new rail unit
  tests 2/2 (+ row tests 4/4), guided file incl. chat topics +
  completion + capture-and-edit + axe-audit all pass in the
  exit batch (65 passed); the 6 golden-path context-rail
  failures in that batch are pre-existing — identical on a
  clean tree (stash baseline) — and move to slice 2b below.
  `uisg check` CHECK OK; tsc/typecheck:test and lint lanes
  clean.
- **Slice 2b (done, TODO50 #4): context rail on invocation.**
  The auto-open effect is removed (root cause of the carried
  golden-path defect: auto-open flipped the rail open after
  the journey's `isVisible()` check, so its toggle click shut
  it again). The rail now opens only via the labelled Context
  toggle (`context-toggle`, functional setter, persisted
  open-preference honored — fresh sessions default closed);
  the toggle's attention badge counts waiting items only
  (matches + replies), no longer next-step/contact noise. Rail
  contents unchanged (Next/Chat/Matches/Replies). Guided tours
  keep working via executor reveal: steps targeting
  rail-internal testids/selectors/tabs open the rail in-page
  (the help overlay covers the toggle for pointer clicks, so
  journeys must not click it mid-tour — semantic-matching and
  match-explanations now assert the closed pane at Step 1 and
  let the tab-matches step reveal it). Journeys invoke via the
  idempotent `openContextRail` helper (reads `aria-pressed`,
  never blind-toggles). Showcase/audit scenes invoke the
  toggle explicitly instead of seeding the persisted key, so
  recaptures show the shipped default surface first.
  Carried defect fixed with invocation + opener together.
  Proof: golden-path 17/17 (was 11/17 with the six context
  tests red on a clean tree), guided full file + completion +
  axe + two-client-relay pass (semantic/match-explanations
  re-run green after the overlay fix), next-steps desktop +
  a11y + mobile and match-and-respond mobile suites 20/20,
  new EditorHeader badge tests 3/3, tsc/typecheck:test clean,
  `uisg check` CHECK OK, lint lanes clean. Demo/showcase cuts
  are still recaptured after 2b before any T5 verdict is
  requested (§3) — scenes updated here, capture run owed.
- **Slice 3 (candidate, after full verify): voice capture.**
  SpeechRecognition dictation into the capture field/editor
  where supported (Chromium), control hidden where
  unsupported. A `MicrophoneIcon` asset exists; no
  implementation today. **Exit:** supported-path unit proof
  (fake recognizer) + headless journey asserting the control
  is absent where unsupported; no fake/stub affordances —
  every visible action on first-run paths must really work
  (sample-loader stub precedent, slice 1).

### 2.1 Localhost llama.cpp provider — measure first (S, then S/M)

Carried from TODO49 #101. The shipped UI offers heuristic
(`LocalProvider`), in-browser WebLLM (default Llama-3.2-1B since
#101), and remote Gemini (explicit selection only). Optimize
tooling already defaults to an on-disk 0.8B GGUF
(`models/Qwen_Qwen3.5-0.8B-Q4_K_M.gguf`, 580 MB) via
`optimize/src/prompts/providers/llamaCppProvider.ts` —
OpenAI-compatible `http://localhost:8080/v1`.

1. **Measure (zero code):** run the existing canary/perf lanes
   with `LLAMA_MODEL_PATH` pointing at the 0.8B GGUF; record
   extraction accuracy on eval cases and p50/p95 against the
   perf budgets (LLM p50 ≤ 800 ms, p95 ≤ 1500 ms).
2. **If viable:** add a localhost-server provider to the shipped
   UI (`BaseProvider` interface; AI SDK `createOpenAI({baseURL})`
   transport mirroring `RemoteProvider`, TODO49 #97) behind an
   explicit settings opt-in (endpoint field). Rank by measured
   size/latency under the #101 smallest-first principle; Gemini
   remains last and opt-in only.
3. **Exit:** measured numbers recorded here, then either the
   provider lands with unit + journey proof, or a recorded
   rejection with the numbers that decided it.

### 2.2 Full `pnpm verify` (done, TODO50 #5)

**Exit met:** `pnpm verify` exit 0 in 411 s (2026-12-14,
attempt #4; counts below). Attempts #1–#3 each surfaced one
latent lane defect, fixed in-stream and committed separately:
(1) panel/status codegen templates emitted pre-consolidation
components that clobbered the committed Base wrappers and
invalidated pipeline types — templates now emit the wrappers
byte-identically and types emit after generation
(`d8658622`); (2) the optimize runner defaulted to the
`journeys` Playwright project, so every `uisg run` lane found
no tests — defaults to `optimize`, and the golden-path/next-steps
registry journeys invoke the context toggle explicitly with
the match-facet wait retargeted to current matcher output
(`f58d52a9`); (3) `componentMap` scan resolved generator
shadow files in `items/` over real components, and the
pipeline types stage omitted `selectionData` — real dirs now
scan first, types stage writes all three artifacts, and the
golden-path graph flow/skeleton/manifest were synced
(`2bdcc054`). Passing counts (attempt #4): core 1253, agent
29, cli 6, optimize 319 (+4 skipped), UI batched 67 files
(7 batches), match canary pass, uisg check + optimize pass,
L2/L3 flows 6/6 (capture-and-edit, golden-path, publish-gate,
ontology-conflict, capture-and-edit-palette,
capture-and-edit-keyboard), matrix (affected ≤20 cells,
report-only) + decide + auto-promote pass (match-card
`expanded-reason` re-promoted provisional, sampleCount 1;
artifacts `b4169e0f`), perf budgets pass (heuristic 8 ms;
LLM p50/p95 4 ms on the heuristic fallback — no LLM
configured in verify; bundle 302.6 KB; TTI 541 ms; INP
30.1 ms). Generator exhaust (untracked items/editors/test
shadows, scan/summary timestamps) is cleaned/restored after
runs, not committed.

## 3. Blocked-on summary (owner matters; no row is startable now)

| Item | Blocked on | Next action | Exit |
|---|---|---|---|
| §1.6 latency baseline | human real-user sessions (probe path unblocked TODO49 #60) | per user/session: run shipped flows → Data tab export → `pnpm loop import-journal <artifact>` → `pnpm loop latency` | n>1 distribution before any baseline claim (currently seeded n=1, p50 0.7s) |
| §1.7 Gate-3 items | Gate-3 decision (none recorded at #101) | record the decision in §4 first | decided scope, then scoped work |
| §1.8 T5 re-verdict | user watching demo cuts of the shipped default surface (recapture after §2.0 slice 2b; current `demo-2026-12-13` cuts predate it) | recapture, then record dated verdict + pacing/caption notes (TODO49 §1.8 T5 track) | verdict recorded before motion polish |
| §1.8 live second-party coda | T5 verdict on the #81 second-browser coda | record dated verdict: keep / revise / retire the coda | verdict recorded before motion polish |
| Decision-5 layout-fixed residual | a layout change (accepted TODO49 #52/#55) | revisit only with layout work | control reachable in a 390px journey |
| Decision-1 resolver keep | a funded shipped consumer | grep obligation at context/profile continuations | named consumer + journey, or expiry decision |

## 4. Gate-3 carried items (do not start)

Unchanged from TODO49 §1.7 / TODO47 §1.8 / TODO46 §3.10–§3.11:
P2.3 skeleton-fallback production import (waits on Gate-3 input),
TODO41 waiver accelerants, 864-note corpus fixture, README2
Tier 0–3 kernel gaps (catalogue in TODO48; graph-only modelling
allowed, kernel work is not). Re-audited at every TODO49
continuation (#50–#101): no Gate-3 decision recorded in
TODO46/TODO47/TODO49/TODO50 (grep). Revisit only when Gate 3 is
decided and the decision is recorded in §3.

## 5. Carried acceptance (not reopened)

Met criteria live in the frozen TODO49 record and are not
reopened here: §1.1–§1.5 executed (#49); grilling decisions 1–9
executed (#52); topics disabled by default (#57); §1.8
engineering exits — simulator movie, prod boot, capture scenes,
video delivery local-only (#60), sim stitch T4 (#61), T5 rebuilds
(#62/#63); extraction/matching fixes — free-text chips (#64),
LM/Editor methods (#65), bidirectional contains (#67),
same-intent exclusion (#69), budget ranges/comparatives
(#72/#73), fragment-chip replacement (#77), explanation layout
(#78), fork titles (#80), feed kinds + matcher priority
(#81/#82); lint lanes restored (#83–#87); manifest idempotence
(#89); perf honesty + lane lifecycle + real TTI (#90–#94); lazy
surfaces — editor/leaflet/calendar/AI-SDK Gemini (#95–#97), mesh
SDK (#98), SettingsView + executor target wait (#99), HelpView
(#100); smallest-model preference (#101). Earlier met criteria
remain in TODO47 §4 / TODO49.

Continuation log (this file):
- #1 (2026-12-14): §1 concern recorded + confirmed; §2.0 slice 1
  empty-notebook parity executed (capture field, real sample
  loader, shortcuts card off first screen, journey retarget,
  perf-harness testid click). Preceded by TODO49 #100/#101 and
  the TODO50 draft (`bab76d07`).
- #2 (2026-12-14, plan audit; no code): completeness audit vs
  TODO49 remaining items (all carried: §3 rows, §4 Gate-3, §5
  acceptance, §6 commands); reconsolidated §2 — slice 2 split
  into 2a (sidebar chrome) / 2b (rail invocation) with separate
  desktop+390px exits, voice slice 3 sharpened (unsupported =
  hidden, no stub actions), full verify sequenced after slice
  2, T5 recapture-before-verdict sequencing, perf/optimize
  journey commands added to §6, §1 discussion marked open.
- #3 (2026-12-14): §2.0 slice 2a slim sidebar chrome executed
  (View disclosure over Arrange + filter tabs; sr-only status
  line stays mounted; non-All section starts expanded; quiet
  hover-revealed row metadata; executor auto-reveal for
  `arrange-*` steps; `openSidebarView` journey helper; demo
  scene clicks the toggle). Proof: unit 6/6 (2 new rail
  tests), tsc + typecheck:test clean, organize/mobile-arrange
  4/4, guided use-map/use-timeline 2/2, exit batch (guided
  incl. chat, completion, capture-and-edit desktop+mobile,
  axe-audit, golden-path) 65 passed / 6 failed — all 6 are
  golden-path context-rail openers, reproduced identically on
  a clean tree via stash baseline (pre-existing, not 2a);
  carried into slice 2b next. `uisg check` CHECK OK; lint
  lanes (tone, fabricated, schemas, optimize:check,
  param-visibility, ui-layers) clean. §2.2 full verify still
  sequenced after 2b.
- #4 (2026-12-14): §2.0 slice 2b context rail on invocation
  executed (auto-open removed, waiting-only badge, functional
  toggle, executor rail reveal, `openContextRail` journey
  helper, showcase/audit scenes invoke explicitly). Carried
  golden-path defect (#3) root-caused to the auto-open race
  and fixed: golden-path 17/17, next-steps/a11y/mobile +
  match-and-respond mobile 20/20, guided + completion + axe +
  two-client-relay green (2 overlay-click timeouts found and
  fixed by relying on executor reveal; re-run 2/2), EditorHeader
  unit tests 3/3, tsc/typecheck:test clean, `uisg check`
  CHECK OK, lint lanes clean. Next: §2.2 full `pnpm verify`,
  then slice 3 voice / §2.1 provider measurement; demo
  recapture still owed before T5 verdict (§3).
- #5 (2026-12-14): §2.2 full `pnpm verify` executed — exit 0,
  411 s (attempt #4), first end-to-end pass since TODO49 #91.
  Attempts: #1 (262 s) died at L1 optimize on template drift;
  #2 (366 s) passed L1, died at L2 on the runner project
  default; #3 (274 s) died at the L1 gate on componentMap
  shadow resolution; #4 passed every lane (counts in §2.2).
  Fixes committed in-stream: `d8658622` (Base-wrapper
  templates + types-after-generate), `f58d52a9` (runner
  project default + registry journey retargets), `2bdcc054`
  (componentMap real-dir resolution + selectionData in
  pipeline + golden-path graph/skeleton/manifest sync);
  gate artifacts recorded in `b4169e0f`. Known remaining
  verify-adjacent defect, not in verify lanes: `uisg run
  flow.next-steps` fails flow compilation (pre-existing;
  the registry journey itself passes via the optimize
  project). Next: §2.0 slice 3 voice capture; §2.1
  measurement (eval:canary llamacpp + perf:budget with
  LLAMA_MODEL_PATH — commands prep'd, GGUF + llama-server
  present); demo recapture still owed before T5 (§3).

## 6. Verification commands (current at #101; counts in TODO49 gate baseline)

```sh
pnpm uisg check                                # the gate (0 findings)
pnpm uisg analyze --strict                     # must agree with check
pnpm --filter @notention/optimize test         # 319 tests (+4 skipped)
pnpm --filter @notention/core test             # 1253 tests
pnpm --filter @notention/ui test               # batched UI suites
pnpm --filter @notention/ui exec tsc --noEmit  # UI typecheck 0
pnpm --filter @notention/ui typecheck:test     # exit 0
pnpm lint:fabricated                           # exit 0
pnpm lint:schemas                              # exit 0
pnpm optimize:check                            # exit 0
pnpm lint:tone                                 # exit 0
pnpm exec tsx scripts/verify-param-visibility.ts  # exit 0

# Guided help topics (shipped-effect assertions):
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts \
  test/journeys/help-guided-actions.spec.ts \
  test/journeys/help-system-completion.spec.ts --reporter=list

# Optimize journeys (registry-driven; rebuild optimize first when
# journeys.ts changes — the runner reads dist):
pnpm --filter @notention/optimize build
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts \
  test/optimize/empty-state-network.journey.ts --reporter=list

# Perf lane (preview on :4173 first; TTI/INP report SKIPPED — not
# failed — when no preview/browser runs, TODO49 #90):
pnpm perf:budget

# Combined journeys+mobile in one invocation (--retries=0 for flakes;
# add --workers=1 serial when the box is loaded — parallel runs
# collapse under external load, TODO49 #100):
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts \
  --project=journeys --project=mobile --retries=0 --reporter=list
```

Journey tests need `--config test/playwright.config.ts` (owns the
dev-server webServer on :4199); running a spec without it fails
with connection-refused. Check/kill :4199 listeners before a run
whenever results look like a dead server (`reuseExistingServer`
serves stale code forever — TODO49 #56 gotcha). Assert shipped
effects (testids/aria/formats) by regex step numbers, not exact
totals; `pnpm uisg check` green after every batch; an item is
done only at its gate command/artifact. Reuse existing
journeys/commands — no new harness before Gate 3 without waiver.
Timing values on this shared, loaded box are directional only
(TODO49 #95).
