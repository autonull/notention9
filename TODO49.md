# Notention — TODO49: Remaining work, reprioritized by usability (successor to TODO47)

**Created:** 2026-12-11 (continuation #48).
**This file was the single current plan until #101; frozen
2026-12-14 as the historical record — successor: TODO50.md.
Do not append.** TODO47 is frozen as the
historical record (continuations #38–#47, §1–§6); do not append to
it. TODO48 remains the preserved Development Opportunity Catalog
(untouched). TODO46/TODO45 remain frozen earlier history.

**Status (#49–#101, 2026-12-14):** §1.1–§1.5 executed (#49,
records below). §1.6 instrument join executed (#50); its exit still
needs real-user sessions, which no engineering here can manufacture
(re-checked #53: still seeded n=1). §1.7 re-audited (#50, #53):
still Gate-3-blocked, nothing started. #51 recorded nine grilling
design decisions (below); #52 executed decisions 2–9 (decision 1
is a keep/no-op by its own text) — execution record after the
decisions. #53 closed the #52 verification gaps (gate baseline
below); #54 added the §1.6 operator checklist and closed the
storybook-dev / vite-preview static-topics checks (full CI-mode
journeys remain blocked by the pre-existing I6 production boot
failure, TODO.17 — not a #52 regression). #56 added §1.8
demo-video readiness (draft videos produced for viewing, not
committed; gaps incl. simulator movie-mode hang and the
loop-clip failure). #57: Topic system disabled by default per
user direction (UI must be intuitive without help; topics may
return AI-guided later), system-itself tour draft produced, and
the loop-clip/simulator-match root causes recorded in §1.8.
User (#58): `system-tour.mp4` is better — keep working on it;
its iteration track is in §1.8 (T1–T5). #60 executed the §1.8
engineering exits: simulator movie mode completes golden-path and
forms a match (hang + alignment + encode root causes below);
production boot crash root-caused (stale core dist, not I6) and
fixed at the build script; loop capture repaired, frames
untracked, permanent system-tour scene added (T1–T3). #61
executed T4 as an additive extended cut (`04-system-tour-with-sim.mp4`,
59.0s; the standalone `03-` primary cut is unchanged, so T5 notes can
still revise it): the `@stitch` scene now re-encodes system tour +
title card + simulator movie to 1440×900/30fps. Still open: §1.6
(external sessions — probe path unblocked by the prod fix, human data
still owed; re-checked #61), §1.7 (Gate 3; re-audited #61), and §1.8
T5 (verdicts #62/#63 recorded; #63 rebuild executed, user
re-verdict on the #63 cuts still owed; free-text extraction
defect fixed #64; LM + Editor extraction methods improved #65,
no video created per user direction). #66 re-audit
(2026-12-12) re-verified the gate, re-checked §1.6 latency (still
seeded n=1) and §1.7 Gate 3 (still undecided), confirmed the #63
cuts on disk, and consolidated the remaining items into the
blocked-on summary under Acceptance criteria — no engineering item
remains completable except on a human verdict/session, a Gate-3
decision, or the next video request (none created here). #67
executed the matcher half of the live-typed-request defect
(observed #63): `contains` matching is now bidirectional, so a
typed plain-English need scores 0.714 against the seeded React
offer (was 0.143, below the 0.6 rail filter); core 1227 tests.
No video created — the tour scene retrim remains gated on the
next video request. #68 adds the shipped-UI proof: a typed
plain-English need in the editor (offer-only seed) surfaces the
React offer in Matches and Responds to matched — journey 1/1.
No video created. #69 excludes same-explicit-intent pairs from
match listings (request/request no longer outranks the offer
for a typed need); core 1231 tests. No video created. #70
executed the tour-scene live-typed retrim enabled by #67–#69:
the system tour now types the plain-English need and matches
the seeded offer (capture + stitch pass; new local cuts). #71
re-verified the full journeys+mobile gate post-#67/#69 (127
passed retries=0, batched by spec group after harness SIGTERM
on single-invocation runs); latency unchanged. #72 makes
budget-range extraction range-aware ('Budget between/to X–Y'
now emits budget between, was is-upper-bound shown Missing);
typed-vs-offer 0.714 → 0.857; core 1234 tests. #73 completes
the budget family: comparative phrasings now emit budget
less/greater than (was budget is amount); core 1236 tests. #74
retrims the loop capture scene live-typed (tour parity from
#70): typed need → explanation → Respond → response, parity
segment unchanged; capture 1/1, new local 01-loop cut 41.1s. #75
completes one coherent dated evidence set for T5 viewing:
check + tour recaptured into demo-2026-12-13 and stitched
(01/02/03/04 + demo-2026-12-13.mp4, all local). #76 fixes the
raw-HTML match-card excerpt found by frame verification (uisg
template strip + regeneration-salvaged copies; tour/loop
recaptured, strip frame-verified); journeys re-verified
post-#72/#73 (38 passed). Fragment property chips from
mid-typing extraction recorded as a deferred defect there.
#77 executes that deferred defect: `mergeProperties` now
replaces previously derived (provenance-tagged) properties
with fresh extraction instead of freezing first-seen
fragments — sequential per-keystroke typing of the tour
sentence (`role=a`, `need=Re`, `location=Be`, `budget=900,1`
reproduced) now ends identical to single-shot extraction,
while stated/carried properties still win over implicit;
core 1240 tests. Loop+tour+check recaptured + stitch into
demo-2026-12-13, chips/explanation frames verified clean.
#78 fixes the explanation popover clipping found in those
frames: the generated MatchCard/MatchItem details panel
lived inside the narrow toggle column and shrink-wrapped
past the card edge (mid-word clipping at the rail); it now
spans the card width below the header row (uisg template +
salvaged copies, regression assertion in generated suites),
and both capture scenes scroll it into view before holding.
Frames verified: full explanation readable in-card, budget
lines wrap with correct values (the #76 clip artifact is
gone). Decision-1 grep obligation re-run: archived
seam-strategy resolution still has zero shipped consumers.
#79 adds the live second-party coda to the tour scene
(after the matched-receipt climax, spine unchanged before
it): publish the typed request through the shipped
disclosure flow, a second party's offer arrives in the live
network feed, Save forks it locally, and it matches the
request in Matches (86% frame-verified). Tour 35s → 53s,
extended cut 70s; first capture attempt failed on the
network sheet staying open over notes (Esc-close added).
Fork title wart observed: kind-1 forks are "Fork of
Untitled" (`convertEventToNote` carries no title).
**#80 FIXED:** `convertEventToNote` derives the title from
the content's first readable line, so forks read `Fork of
React developer available in Berlin.` instead (core 1246
tests; tour recaptured + stitched, frames verified — see
Met in #80). **#81** found and fixed the cross-client defect
that the #79 relay-side coda had masked: shipped publishes
of property-bearing notes emit kind 35000, but the UI feed
subscribed to `[1, 31990]` and the background matcher to
`[1]`, so two genuine clients could never discover each
other's offers. The feed/matcher now subscribe to
`[1, SEMANTIC_NOTE_KIND]` (new `two-browser-clients`
journey proves publish → feed → fork → derived title
across two browser contexts, failing pre-fix at the feed),
the tour coda now publishes from a real second browser
client through the shipped UI (58.0s; frame-verified), and
the share-review preview strips HTML like the wire does.
All other status items are unchanged:
§1.6/§1.7 remain blocked as tabled below and the T5
re-verdict on the current cuts is still owed.
**#82** enabled the background matcher in dev journeys
(`VITE_ENABLE_NETWORK=true`; it was env-gated off in every
dev test while prod defaults it on) and fixed the second
defect its new journey exposed: converted event notes
carried `priority: 0.5`, and `MatchingService` multiplies
scores by offer priority, so cross-client scores capped
at 0.5 — below the matcher's own 0.6 gate, meaning it
could never fire for any relay event. Converted notes now
carry neutral priority 1 (core 1247 tests); the full
journeys+mobile gate re-verified at 129 passed
retries=0 in batches, closing the #71 full-run debt.
**#83** fixes the permanently-red `pnpm lint:fabricated`
guard recorded at #82: its generic `runCompare`/`compare.ts`
patterns false-positived on the live registry compare
commands (`optimize/src/{uisg,prompts}/commands/`, recreated
57fb7204); they are replaced by one path-specific pattern
for the actually-deleted home (`subcommands/compare`,
deleted c747d2e3), positive-controlled (see Met in #83).
Script-only change: no shipped code touched, journeys not
re-run (the #82 129-passed gate stands), no video created.
§1.6/§1.7 remain blocked as tabled below and the T5
re-verdict on the current cuts is still owed.
**#84** restores the red `pnpm lint:schemas` gate: the seam
role enum in core lagged its sources (`render` added), and
the lint's manifest hash check used the misnamed 32-bit
`shortSha256` where the generator uses real SHA256 — it now
delegates to core `verifyManifest()`. Three further red
lanes found by the same audit are recorded as candidates
in Met in #84 (`optimize:check` glob import crash,
`lint:tone` generated `text-white`, param-visibility stale
vs the decision-1 archival). §1.6/§1.7 remain blocked and
the T5 re-verdict is still owed.
**#85** fixes the `pnpm optimize:check` crash recorded at
#84: its `glob` import was undeclared at the root (resolved
only via `$HOME/node_modules`) and CJS-incompatible as a
named ESM import — replaced by a `node:fs` recursive walk
(positive-controlled). Script-only; §1.6/§1.7 blocked and
T5 re-verdict still owed.
**#86** aligns `scripts/verify-param-visibility.ts` check 3
with the shipped reality recorded at #84: it asserted the
archived `resolveStrategyWithMeta` in the UI hook (decision-1
archival, #49 §1.3) and passed its first sub-check vacuously
via a header comment. Check 3 now asserts the shipped
`useSurfaceVariant` export, core `resolveStrategyWithMeta`,
and `resolvedParams` construction; check 4 adds the shipped
UI param-flow tests. §1.6/§1.7 blocked, T5 still owed.
**#87** fixes the `lint:tone` red lane recorded at #84:
the item-template avatar chip used literal `text-white`
in 31 files (29 generated + hand MatchItem/MatchCard);
it now uses the shipped `--app-text-on-accent` token at
template + copies, and the tone baseline shrinks by the
one hand-file line. §1.6/§1.7 blocked, T5 still owed.
**#88** executes the `shortSha256` misnomer candidate from
#84 in rename-only form: the 32-bit fingerprint loop (a
duplicate of `hashString`) is now honestly named
`shortContentHash`, all internal consumers migrated, old
names kept as deprecated aliases — every hash value is
byte-identical (golden-checked; seam-definitions hash
still validates in situ). No recorded engineering
candidates remain beyond the blocked table.
**#89** makes eval-manifest regeneration idempotent:
the manifest hash included `generatedAt`, so every
`pnpm verify` L1 (`eval:match`) rewrote
`data/eval/cases/manifest.json` with a fresh hash. Hash
input now excludes `generatedAt` and `writeManifest`
skips no-op rewrites (regenerated once to the stable
hash; both update paths byte-identical on rerun,
positive-controlled). One further candidate recorded
(perf:budget vacuous browser pass). Blocked table stands.
**#90** executes that candidate: `perf:budget` browser metrics
are now reported as skipped (null actual, SKIPPED row, JSON
`status`/`skipped` list) instead of a fabricated `0 ms ✅` pass
when `--skip-browser` is given or the browser run fails. The
`--skip-browser` flag itself never worked (the command read
`skipbrowser`; the CLI parser exposes `skipBrowser`) — fixed.
A missing UI build likewise reports bundle size as skipped,
not `0 KB`. Measured results keep gating (exit 1 on any
measured failure); the verify L3 lane now shows TTI/INP
SKIPPED honestly rather than passing them vacuously. §1.6/
§1.7 blocked, T5 still owed.
**#91** makes TTI/INP actually gate in `pnpm verify`: the L3
perf lane (`scripts/perfBudgetLane.ts`, called from
`scripts/verify.ts`) now owns a vite-preview lifecycle on
:4173 — reuse if already serving, else spawn, build the UI
if `ui/dist` is missing, and stop the server in `finally`
on pass and fail. The INP leg dispatches real trusted
interactions (two clicks + Tab, armed per interaction on
the `[data-ready]` app) and times input-to-next-paint;
headless Chrome intermittently generates no
PerformanceEventTiming entries for CDP input, so observer
INP was bimodal 0/~200 ms and unusable as a gate. Measured
INP is now stable (83–124 ms vs the 200 ms budget). §1.6/
§1.7 blocked, T5 still owed.
**#92** removes the stale-dist hole in that lane: it now
always rebuilds the UI before measuring (80 s wall for the
lane incl. build on this machine), so a source-only change
followed by `pnpm verify` can no longer gate on a stale
dist. Stamp/mtime schemes were rejected: they miss
deletions and add state for a ~1 min saving inside an
already hours-long verify. §1.6/§1.7 blocked, T5 owed.
**#93** stops verify dirtying the tree: the bundle
visualizer is now opt-in (`ANALYZE_BUNDLE=1`), and the
generated `ui/bundle-analysis.html` is untracked +
gitignored (it was a 1.38 MB tracked report rewritten on
every build; plain builds are also ~20 s faster without
it). §1.6/§1.7 blocked, T5 still owed.
**#94** makes the TTI leg measure readiness instead of a
load proxy: it now reports navigation-start to the shipped
`[data-ready]` shell painted (init-script poll, 418–652 ms
across runs) against a 1500 ms budget, replacing
`domInteractive − fetchStart` (27–76 ms vs a 2500 ms
budget — ungateable). §1.6/§1.7 blocked, T5 still owed.
**#95** (user-directed optimization): the tiptap editor
is now lazy-loaded on first note open (state-based import
in NotesView; `React.lazy`+Suspense threw a recovered
concurrent-render error on every first open), taking
`vendor-tiptap` out of the initial preload — initial JS
7.78 → 6.51 MB raw, main bundle 424.0 → 375.7 KB gz. The
perf INP leg's first click is now unmeasured setup, so it
gates steady-state responsiveness, not first-use mount.
Timing values on this busy system are directional only;
the byte counts are exact. §1.6/§1.7 blocked, T5 owed.
**#96** splits the remaining feature deps out of the
initial preload: Map/Timeline views lazy-load like the
editor (shared hook in NotesView), the Gemini SDK loads
on first provider use, and the feature manual chunks are
gone (Rollup kept parking shared CJS helpers in them,
dragging them into preloads). Initial JS now ~5.05 MB
raw (from 7.78 MB pre-#95, −35%). §1.6/§1.7 blocked.
**#97** (user direction): Gemini no longer needs its
vendor SDK — `RemoteProvider` now calls Gemini through
the AI SDK (`generateText` + `@ai-sdk/openai` against
Gemini's OpenAI-compatible endpoint, the same library
versions `agent` already uses), still lazy-loaded on
first use. `@google/genai` is removed from ui deps
(−24 packages); the lazy chunk shrinks 692 → 382 KB raw.
**#98** executes the `#98`-sized candidate carried from #96/#97:
`vendor-mesh` (386 KB) no longer preloads. Dropping the manual
chunk alone would not have deferred it — `SettingsView` is
statically imported (`MainView.tsx:10`), so the SDK would have
ridden the main graph. Its only use was the async WebSerial
connect handler in `NetworkManagementSection`, which now
dynamically imports `@meshtastic/core` +
`transport-web-serial` on first connect (failures surface via
the existing 'Connection failed' toast); the `vendor-mesh`
manual chunk is dropped. Initial JS 5.05 → 4.67 MB raw
(−385,496 B); preloads re-audited to exactly
vendor-utils/core/router/nostr + main (vendor-nostr
legitimately initial). **#99** executes the `#99`-sized
candidate carried from #98: the `SettingsView` graph
(~5.9k lines) no longer ships in main — `MainView`
lazy-loads it (shared Suspense fallback; chunk warmed on
help entry, since executor steps act on the embedded view
immediately). Initial JS 4.67 → 4.33 MB raw. The attempt
exposed a pre-existing executor race (chat-basics failed
at HEAD): arrival actions did a single target lookup and
silently no-oped when a lazy surface (editor #95, settings)
had not mounted yet. `StepExecutor` now polls for action/
validation targets (existence only, default 10 s budget);
chat walks pass, settings-topic walks pass (13/13 subset;
guided+completion+settings 46/46). **#100** executes the
`#100`-sized candidate carried from #99: `HelpView` no
longer ships in main — the disabled-by-default notice is
split into its own static module and `HelpView` is
lazy-loaded in `MainView`. Initial JS 4.33 → 4.23 MB raw.
Guided+completion gate passes 42/42 serially (the parallel
run collapsed under box load from other tenants; solo and
serial proofs recorded below). **#101** (user direction):
the smallest model that works wins — the WebLLM catalogue
is smallest-first (1B default, was 3B), the local model
ranks first (priority 0), Gemini ranks below it
(priority 1) and registers only on explicit remote
selection, heuristic stays last resort. `resolveAIProvider`
gates every shipped path (gardener init, auto-tagging,
settings display; legacy wizard values mapped). §1.6/§1.7
blocked, T5 still owed.

**Gate baseline (verified 2026-12-11, #49):**

**Gate baseline (verified 2026-12-11, #49):**
`pnpm uisg check` CHECK OK (0 findings); `analyze --strict` 0;
optimize 315 tests (+4 skipped); core 1217 tests (+4 TopicLoader
fallback); UI tsc 0; `typecheck:test` 0; UI batched suites pass;
help-guided-actions + completion direct 40/40 retries=0 (37 prior
+ ES desktop + ES mobile + fr-fallback); help-system-completion
matrix 1/1 (`matrix_00MXJIQPQJZTYTNBMKU9`); combined
journeys+mobile single invocation 125 tests: 124 pass / 1 skipped
(keyboard conditional) / 0 fail retries=0; `pnpm loop latency`
unchanged (seeded n=1 —
instrument proof, not a baseline; §1.6 below). #50 re-verified:
guided+completion 40/40 retries=0 with the §1.6 export-join
assertions, `typecheck:test` 0, latency unchanged. #52 re-verified:
`pnpm uisg check` CHECK OK, `analyze --strict` 0, core 1219,
optimize 315 (+4 skipped), UI tsc 0, `typecheck:test` 0, UI batched
suites pass, guided+completion 41/41 retries=0 (40 prior + mid-tour
language switch), completion matrix 1/1
(`matrix_00MXJTEJLO7H4QYMQ8KF`), latency unchanged (seeded n=1),
all from a tree with no committed ui topic copies (dev plugin
regenerates; build/storybook emit verified). #53 re-verified
(2026-12-12): `pnpm uisg check` CHECK OK on a topic-less tree
(ui topic copies absent); combined journeys+mobile single
invocation 126 tests: 125 pass / 1 skipped (keyboard conditional)
 / 0 fail retries=0; latency re-checked unchanged (§1.6). #54:
`vite preview` serves `dist/topics/**` (curl 200) and storybook
dev serves topics (200) — D4 open checks closed statically;
CI-mode (`CI=1`) journey boot still fails on the pre-existing I6
production-build error (TODO.17, present at #51) before any topic
fetch, so dev-mode runs remain the journey gate. #55 re-verified:
core 1220 tests (proportional-scroll unit test), UI tsc 0,
guided+completion 41/41 retries=0 with the Auto-advance checkbox
removed and proportional arrival scrolling. #57 re-verified:
core 1220, UI tsc/`typecheck:test` 0, guided+completion 42/42
retries=0 (41 prior + help-default-off notice/enable journey)
with the Topic system off by default. #60 re-verified
(2026-12-12): `pnpm uisg check` CHECK OK; UI `typecheck:test` 0;
simulator tests 82 passed / 38 skipped (incl. new golden-path
alignment 3/3); demo-video capture loop+tour+check pass
retries=0 (01-loop 37.1s, 03-system-tour 42.0s, 02-check 9s) and
stitch passes (46.1s); simulator movie golden-path completes,
Requester matched Score 1.00, `simulation.mp4` 14.0s; clean-tree
(`rm -rf core/dist ui/dist`) UI build + preview boots with
`[data-ready]` and 0 console errors, and a CI=1 parity journey
passes against the production preview server. #61 re-verified
(2026-12-12): `pnpm uisg check` CHECK OK; UI `typecheck:test` 0;
demo-video stitch 1/1 (produces `04-system-tour-with-sim.mp4` 59.0s,
1440×900, 0.65MB); latency unchanged (14 events / 1 sample / p50 0.7s).
#62 re-verified (2026-12-12): `pnpm uisg check` CHECK OK; UI
`typecheck:test` 0; restructured system-tour capture 1/1 (42.0s,
click-only navigation, ends on matched receipt) and stitch 1/1
(`04-` reissued 59.0s/0.75MB with cropped/frozen sim segment);
latency unchanged (14 events / 1 sample / p50 0.7s). #63
re-verified (2026-12-12): `pnpm uisg check` CHECK OK; UI
`typecheck:test` 0; rebuilt system-tour capture 1/1 (35.0s,
climax-first, ends on matched receipt, pointer parked on
Respond/matched) and stitch 1/1 (`04-` 52.0s); latency unchanged
(14 events / 1 sample / p50 0.7s). #64 (no video created, per
user direction): `pnpm uisg check` CHECK OK; core build OK; core
1223 tests (3 new extraction regression tests); UI LocalProvider
align tests 5/5. #65 re-verified (2026-12-12, no video created):
core 1224 tests; UI `tsc --noEmit` + `typecheck:test` 0; targeted
LM/editor tests pass; `pnpm uisg check` CHECK OK. #66 re-verified
(2026-12-12): `pnpm uisg check` CHECK OK; core 1224 tests; optimize
315 tests (+4 skipped); UI `tsc --noEmit` + `typecheck:test` 0;
latency unchanged (14 events / 1 sample / p50 0.7s); #63 cuts on
disk (`03-` 35.0s, `04-` 52.0s). #67 re-verified (2026-12-12,
code fix, no video): core 1227 tests (3 new contains-direction
tests); simulator 82 passed; UI `tsc --noEmit` + `typecheck:test`
0; `pnpm uisg check` CHECK OK; typed-vs-offerReact 0.714 (was
0.143), seeded pair unchanged 0.933. #68 re-verified
(2026-12-12, journey only, no video): `typed-need-match` journey
1/1 (typed React/Berlin need → offer card → Respond →
matched/respond); UI `typecheck:test` 0; `pnpm uisg check`
CHECK OK. #69 re-verified (2026-12-12, code fix, no video):
core 1231 tests (4 new same-intent tests); simulator 82 passed;
`pnpm uisg check` CHECK OK; typed-need journey 1/1 retries=0 +
golden-path suite 17 passed (typed-need retry-pass under
parallel load, clean on solo re-run); typed listing tops at
demo-offer-react 0.71 with demo-request-react absent. #70
re-verified (2026-12-12): system-tour capture 1/1 (live-typed
segment, in-scene shipped-effect assertions, console errors
[]), stitch 1/1; UI `typecheck:test` 0; `pnpm uisg check`
CHECK OK; cuts `03-` 35.0s/729KB, `04-` 52.0s/663KB (local).
#71 re-verified (2026-12-12, verification only): combined
journeys+mobile 127 passed / 0 failed retries=0 in spec-group
batches (single-invocation runs SIGTERMed by harness limits;
orphan test relays cleaned); latency unchanged (14/1/0.7s).
#72 re-verified (2026-12-12, code fix): core 1234 tests (3 new
budget-range tests; first full run 2 timing flakes in
progressiveExtraction/FaultInjection — both pass standalone,
full suite green on re-run); simulator 82 passed; typed-need
journey 1/1 retries=0; `pnpm uisg check` CHECK OK;
typed-vs-offerReact 0.857 (budget satisfied, location only
missing). #73 re-verified (2026-12-12, code fix): core 1236
tests (2 new budget-comparative tests); simulator 82 passed;
`pnpm uisg check` CHECK OK; 'budget under 1000' typed variant
vs offer 0.857 (budget less-than satisfied). #74 re-verified
(2026-12-13, scene only): loop capture 1/1 (live-typed spine,
rail axe clean, parity segment unchanged); new `01-loop.mp4`
41.1s/628KB under demo-2026-12-13 (local); `03-`/`04-` tour
cuts remain the #70 files under demo-2026-12-12. `pnpm uisg
check` CHECK OK; UI `typecheck:test` 0. #75 re-verified
(2026-12-13, capture only): check capture 1/1 + tour capture
1/1 + stitch 1/1 into demo-2026-12-13 (`01-` 41.1s, `02-` 9.0s,
`03-` 35.0s, `04-` 52.0s, stitched demo 50.1s; all local).
#76 re-verified (2026-12-13): journeys batches 21 + 17 passed
retries=0 (golden/typed/capture trio; ontology/labels/
next-steps/match-respond-mobile); optimize 315 passed; UI
MatchCard/MatchItem generated tests 20 passed; `uisg check`
CHECK OK; tour+loop recaptured 1/1 into demo-2026-12-13.
#77 re-verified (2026-12-13, code fix + capture): core 1240
tests (4 new merge tests; sequential/stale tests fail
pre-fix); simulator 82 passed; optimize 315 passed; UI
`tsc --noEmit` + `typecheck:test` 0; `pnpm uisg check`
CHECK OK; typed-need journey 1/1 retries=0; demo-video
capture loop+tour+check 3/3 + stitch 1/1 into
demo-2026-12-13 (`01-` 41.1s, `02-` 9.0s, `03-` 35.0s,
`04-` 52.0s, demo 50.1s; local), fragment-free chips and
explanation frame-verified; latency unchanged (14/1/0.7s).
#78 re-verified (2026-12-13, layout fix + capture): optimize
315 passed; UI `tsc --noEmit` + `typecheck:test` 0; `pnpm
uisg check` CHECK OK; generated MatchCard/MatchItem suites
20 passed (new ARTICLE-parent assertion fails pre-fix);
journeys desktop batch (typed-need + golden-path +
help-guided-actions) 54 passed + mobile match-and-respond
5 passed retries=0; demo-video capture loop+tour+check 3/3
+ stitch 1/1 into demo-2026-12-13 (same durations; local),
explanation frames verified full-width in-card;
latency unchanged (14/1/0.7s). #79 re-verified
(2026-12-13, scene + capture): UI `typecheck:test` 0;
publish-gate + network-discover + two-client-relay
journeys 4 passed retries=0; system-tour capture 1/1
(53.0s, second-party coda with in-scene shipped-effect
assertions, console errors []) + stitch 1/1 (`04-` 70.0s;
local); publish/feed/fork-match frames verified;
latency unchanged (14/1/0.7s). #80 re-verified
(2026-12-13, core fix + capture): core 1246 tests (6 new
`convertEventToNote` title tests, 5 failing pre-fix);
simulator 82 passed; optimize 315 passed; UI
`tsc --noEmit` + `typecheck:test` 0; `pnpm uisg check`
CHECK OK; network-discover desktop+mobile + typed-need
journeys 3/3 retries=0 (fork titles asserted derived, not
`Fork of Untitled`); system-tour capture 1/1 (53.0s; the
scene asserts `Fork of React developer available in
Berlin.`) + stitch 1/1 (`04-` 70.0s; local), fork-title
frames verified in editor, sidebar, and match card;
latency unchanged (14/1/0.7s). #81 re-verified
(2026-12-13, feed-kind fix + scene): UI `tsc --noEmit` +
`typecheck:test` 0; `pnpm uisg check` CHECK OK; new
`two-browser-clients` journey fails pre-fix at the feed
assert (kind-35000 event invisible under `[1, 31990]`),
passes post-fix; publish-gate 1/1 (dialog preview now
asserted tag-free); journey batches post-#80/#81:
desktop network/match group 22 passed + mobile/publish
group 7 passed retries=0 (batched by spec group);
system-tour capture 1/1 (58.0s ≤60s, second-browser coda,
console errors []) + stitch 1/1 (`04-` 75.0s; local),
second-client publish/fork/match frames verified;
latency unchanged (14/1/0.7s). #82 re-verified
(2026-12-13, matcher enablement + priority fix + full
gate): core 1247 tests (1 new neutral-priority test);
simulator 82 passed; UI `tsc --noEmit` +
`typecheck:test` 0; `pnpm uisg check` CHECK OK;
`background-semantic-match` journey fails with kinds
`[1]` (recorded pre-fix), passes post-fix (10.4s);
full journeys+mobile gate 129 passed / 0 failed
retries=0 in spec-group batches (25 desktop
network/match + 19 edit/org + 27 next/settings/skill/
axe + 42 help + 16 mobile), closing the #71 full-run
debt post-#77..#82; system-tour recaptured 1/1 (58.0s,
matcher live — feed frames show the Suggested matches
86% strip) + stitch 1/1 (`04-` 75.0s; local); latency
unchanged (14/1/0.7s). #83 re-verified (2026-12-13,
fabricated-path guard fix; script only): `pnpm lint:fabricated`
exit 0 (was permanently red at HEAD, 6 false-positive
`runCompare` hits in live registry commands); positive
controls pass (deleted-path reference and `FAKE_` still fail
the guard, bare live `runCompare` name passes); `pnpm uisg check`
CHECK OK; `analyze --strict` 0; core 1247; optimize 315
(+4 skipped); UI tsc + `typecheck:test` 0; latency unchanged
(14/1/0.7s). No shipped code changed, so the #82
journeys+mobile 129-passed gate stands unre-run. #84
re-verified (2026-12-13, lint:schemas restoration):
`pnpm lint:schemas` exit 0 (was red: seam role enum missing
`render`; manifest hash recomputed with the 32-bit Java
`shortSha256` against a real-SHA256 generator hash, could
never match); core 1249 tests (2 new seam-role tests);
`pnpm uisg check` CHECK OK; latency unchanged (14/1/0.7s).
Optimize/UI suites not re-run (no code in those packages
changed; the #83 counts stand). #85 re-verified
(2026-12-13, optimize:check import fix; script only):
`pnpm optimize:check` exit 0 (was crashing at import);
positive controls pass (planted CSS-class locator and
`page.accessibility.snapshot()` each fail the check,
removed after); `pnpm uisg check` CHECK OK;
`lint:schemas` + `lint:fabricated` exit 0 re-run; latency
unchanged (14/1/0.7s). Package suites not re-run (script
only; #84 counts stand). #86 re-verified (2026-12-13,
param-visibility alignment; script only):
`pnpm exec tsx scripts/verify-param-visibility.ts` exit 0
all 4 checks (was red at check 3 vs the decision-1
archival); positive control: renaming the shipped
`useSurfaceVariant` export fails check 3 exit 1 (restored);
core precedence + UI param-flow (7 tests) pass inside
check 4; `pnpm uisg check` CHECK OK; lint trio
(`lint:fabricated`, `lint:schemas`, `optimize:check`) exit
0 re-run; latency unchanged (14/1/0.7s). #87 re-verified
(2026-12-13, tone token fix): `pnpm lint:tone` exit 0
(151→120 literals; baseline refreshed, diff = hand
MatchCard line only); `pnpm check:ui` exit 0 (type/tone/
layers lints + UI tsc + typecheck:test + journeys subset
27 passed); `pnpm uisg check` CHECK OK + `analyze` 0;
optimize 315 (+4 skipped); generated+hand
MatchCard/MatchItem suites 25 passed; latency unchanged
(14/1/0.7s). Core not re-run (no core change; 1249 stands).
#88 re-verified (2026-12-13, shortContentHash rename;
behavior-preserving): core 1249 passed (hashing tests
renamed 1:1 + alias-equivalence); golden values identical
pre/post (`''`→`00000000`, `test`→`00364492`, unicode and
5000-char samples match); `lint:schemas` exit 0 (seam
hash `21539e64` still validates under the new name); core
build exit 0; UI tsc 0 against rebuilt dist; `pnpm uisg
check` CHECK OK; latency unchanged (14/1/0.7s). #89
re-verified (2026-12-13, manifest hash stability): core
1251 tests (2 new manifest-hash tests); optimize 315
(+4 skipped); committed manifest regenerated once (hash
`4844d8b53ad262c4`, cases unchanged) — second
`eval:update-manifest` and `eval:match` runs
byte-identical (idempotent); tampered-case control fails
verification, `generatedAt`-only change passes;
`eval:verify-manifest` + `lint:schemas` exit 0; `pnpm
uisg check` CHECK OK; latency unchanged (14/1/0.7s). #90
re-verified (2026-12-13, perf:budget skipped reporting):
optimize 319 tests (4 new perfBudget result tests; 315 prior
+4 skipped); optimize build (tsc) exit 0; `--skip-browser`
now actually skips (was read as `skipbrowser`, never matched
the parser's `skipBrowser`) and reports TTI/INP SKIPPED with
null actuals in text + JSON; default run with no preview on
:4173 likewise SKIPPED (was `0 ms ✅`); measured-failure
control (`--bundle-budget 1`) fails exit 1; genuine measured
path against a local vite preview reports numeric TTI/INP
with `skipped: []`; `pnpm uisg check` CHECK OK;
`lint:schemas` + `lint:fabricated` + `optimize:check` +
param-visibility exit 0; latency unchanged (14/1/0.7s).
Core/UI suites not re-run (no code in those packages changed;
the #89 counts stand). #91 re-verified (2026-12-13, verify
perf lane preview lifecycle + real INP interactions):
optimize 319 tests stands (no new unit tests — the browser
measurement path is controlled live, below); optimize build
(tsc) exit 0; lane controls: clean run spawns vite preview,
measures numeric TTI/INP, passes, port freed after; reuse
run against a manually started preview passes and leaves
that server running; missing-dist control (ui/dist moved
aside) builds the UI, measured, teardown clean; gating
control `--inp-budget 1` fails exit 1 at measured INP
~90 ms; repeated measured INP stable 83–124 ms (budget
200), TTI 27–76 ms; `pnpm uisg check` CHECK OK;
`lint:schemas` + `lint:fabricated` + `optimize:check` +
param-visibility exit 0; latency unchanged (14/1/0.7s).
Core/UI suites not re-run (no source in those packages
changed; UI dist rebuilt by the lane control only). #92
re-verified (2026-12-13, lane always builds; script only):
lane controls pass — planted stale sentinel in
`ui/dist/index.html` is gone after the lane (always-build)
with measured TTI/INP pass and port free; reuse control
against a manually started preview also rebuilds first,
passes, and leaves that server serving (sentinel gone);
lane wall 80 s incl. build+measure. `pnpm uisg check`
CHECK OK; `lint:schemas` + `lint:fabricated` +
`optimize:check` + param-visibility exit 0; esbuild parse
of the lane OK; `perf:budget --skip-browser` still reports
SKIPPED exit 0; latency unchanged (14/1/0.7s). Package
suites not re-run (script only; #91 counts stand). #93
re-verified (2026-12-13, visualizer opt-in + untracked
report): plain UI build (28 s) does not regenerate
`bundle-analysis.html`; `ANALYZE_BUNDLE=1` build (49 s)
regenerates it (1.38 MB) and `git check-ignore` confirms
the ignore rule; perf lane regression run passes
(TTI 75.7 ms / INP 103.6 ms) and does not recreate the
file — verify no longer dirties the tree via builds. UI
`tsc --noEmit` 0; `pnpm uisg check` CHECK OK;
`lint:schemas` + `lint:fabricated` + `optimize:check` +
param-visibility exit 0; latency unchanged (14/1/0.7s).
Package suites not re-run (config/gitignore only; counts
stand). #94 re-verified (2026-12-13, real TTI readiness):
optimize 319 tests stands (pure-helper tests unchanged;
browser path controlled live); optimize build exit 0;
direct `perf:budget` runs x3 against a preview report TTI
418/467/652 ms vs the new 1500 ms budget with INP
97–107 ms; `--tti-budget 100` control fails exit 1 at
434 ms; lane regression run passes (TTI 635 ms post-build
load) with port freed; `--skip-browser` still SKIPPED
exit 0. `pnpm uisg check` CHECK OK; `lint:schemas` +
`lint:fabricated` + `optimize:check` + param-visibility
exit 0; latency unchanged (14/1/0.7s). #95 re-verified
(2026-12-13, lazy editor + steady-state INP): UI
`tsc --noEmit` + `typecheck:test` 0; App.test 1 passed;
capture-and-edit journey solo 1 passed exit 0 (combined
capture+golden run reported 12 passed but wrapper exit 1,
unexplained teardown — solo rerun clean); optimize 319
stands; prod perf lane passes measured (TTI 530 ms, INP
30.8 ms steady-state, bundle 375.7 KB gz vs 424.0 KB
pre-change) with vendor-tiptap absent from index.html
preloads; dev + prod probes show the editor mounting with
no pageerror under the manual lazy load. `pnpm uisg check`
CHECK OK; lint trio + param-visibility exit 0; latency
unchanged (14/1/0.7s). /tmp tmpfs filled mid-verification
(ENOSPC poisoned one lane run); caches freed, rerun clean.
#96 re-verified (2026-12-13, feature chunk splits): UI
`tsc --noEmit` 0; capture-and-edit + mobile-map journeys
2 passed exit 0; prod chunk probe imports TimelineView/
leaflet/genai/EditorManager chunks clean, no pageerror;
useGardener test (RemoteProvider-adjacent) 2 passed;
optimize 319 stands; prod lane passes measured (TTI
570 ms, INP 30.3 ms, bundle 371.9 KB gz) with preloads
exactly vendor-utils/core/router/nostr/mesh + main.
`pnpm uisg check` CHECK OK; lint trio + param-visibility
exit 0; latency unchanged (14/1/0.7s). #97 re-verified
(2026-12-14, AI SDK Gemini transport): new
RemoteProvider transport tests 2 passed (fetch-stub:
OpenAI chat shape to the Gemini compat endpoint, bearer
key, trimmed reply; no-key rejects without network);
useGardener 2 passed; UI `tsc --noEmit` 0;
capture-and-edit journey 1 passed exit 0; prod build
clean with AI SDK chunk lazy (382 KB raw / ~92 KB gz,
not preloaded; `@google/genai` refs 0 in src, manifest,
and lockfile); lane passes measured (TTI 382 ms, INP
30.8 ms, bundle 372.1 KB gz). `pnpm uisg check` CHECK OK;
lint trio + param-visibility exit 0; latency unchanged
(14/1/0.7s). Optimize/core/agent suites not re-run (ui
only; counts stand). #98 re-verified (2026-12-14, mesh SDK
deferred + vendor-mesh chunk dropped): UI `tsc --noEmit` 0;
`typecheck:test` 0; plain prod build clean (23 s) — preloads
exactly vendor-utils/core/router/nostr + main, initial raw
JS 4,669,445 B (was 5,054,941 pre-#98, −385,496 B; main
+206 B dynamic-import glue only); mesh code in lazy chunks
(380,533 B + 5,658 B) exporting `MeshDevice`/
`TransportWebSerial`, both importing clean in a prod-preview
Chromium probe (0 pageerrors, `[data-ready]` reached);
capture-and-edit journey 1 passed exit 0; direct
`perf:budget` against a preview passes measured (TTI
326 ms, INP 29.8 ms steady-state — directional on this
busy system, bundle 372.2 KB gz). `pnpm uisg check` CHECK
OK; lint trio (schemas/fabricated/optimize:check) + tone +
param-visibility exit 0; latency unchanged (14/1/0.7s).
Optimize/core/agent suites not re-run (ui only; counts
stand). Full `pnpm verify` still not run since #91 (owed).
#99 re-verified (2026-12-14, SettingsView lazy + executor
target wait): core 1253 tests (2 new late-target tests;
absent-target tests pin `actionTargetTimeoutMs: 0`); UI
`tsc --noEmit` 0; `typecheck:test` 0; guided+completion +
settings-task + settings-wizard journeys 46 passed / 0
failed retries=0 in one invocation (settings-topic subset
13/13; chat-basics + encrypted-chat pass solo — both failed
at HEAD pre-#99, ablation below); plain prod build clean —
initial raw JS 4,327,181 B (was 4,669,445 pre-#99, −342,264 B),
preloads unchanged set (utils/core/router/nostr + main),
settings code in lazy chunks (329,973 B + 13,305 B) with no
settings strings left in main; prod-preview probe mounts
`#/settings/network` lazy panel (`Network providers`
visible, 0 pageerrors); direct `perf:budget` passes measured
(bundle 315.7 KB gz, was 372.2; TTI 447 ms / INP 30.4 ms
directional). `pnpm uisg check` CHECK OK; lint trio + tone +
param-visibility exit 0; latency unchanged (14/1/0.7s).
Optimize/agent suites not re-run (core+ui change; counts
stand). Full `pnpm verify` still not run since #91 (owed).
#100 re-verified (2026-12-14, HelpView lazy + notice split):
UI `tsc --noEmit` 0; `typecheck:test` 0; guided+completion
journeys 42 passed / 0 failed retries=0 serially
(`--workers=1`, 5.0m) — the preceding default-parallel run
collapsed to 3 passed under box load ~4.6 from other
tenants (empty topic sidebar = TopicLoader fetch starved
past expect timeouts; environmental, see Met in #100; solo
`chat-basics` passed 9.7s with the lazy split before the
serial rerun); plain prod build clean — initial raw JS
4,234,380 B (was 4,327,181 pre-#100, −92,801 B), preloads
unchanged set, help graph in lazy `HelpView` chunk
(94,111 B, not preloaded; main retains only the overlay
div testid + static notice), prod probe imports the chunk
clean with `#/help` disabled notice visible and 0
pageerrors; direct `perf:budget` passes measured (bundle
301.6 KB gz; TTI 355 ms / INP 31.7 ms directional). `pnpm
uisg check` CHECK OK; lint trio + tone + param-visibility
exit 0; latency unchanged (14/1/0.7s). Core/optimize/agent
suites not re-run (ui only; counts stand). Full
`pnpm verify` still not run since #91 (owed). #101
re-verified (2026-12-14, smallest-model preference; Gemini
opt-in only): UI `tsc --noEmit` 0; `typecheck:test` 0;
targeted vitest files — models (new), init (new), AITab (+1
unset-default test), RemoteProvider, useGardener — 13 passed
(EditorManager file skipped as before); capture-and-edit
journey 1 passed exit 0 (boot `initializeAI` path); plain
prod build clean (initial raw JS 4,234,706 B, +326 B vs #100
for the selection helper; bundle leg 301.7 KB gz; TTI
302 ms / INP 30.2 ms directional — box load had fallen to
~1.2). `pnpm uisg check` CHECK OK; lint trio + tone +
param-visibility exit 0; latency unchanged (14/1/0.7s).
Core/optimize/agent suites not re-run (ui only; counts
stand). Full `pnpm verify` still not run since #91 (owed).

## Design decisions from grilling (recorded #51; executed #52)

Interactive design review after #50. Decisions below were recorded
in #51 (no code changed then); #52 executed them — per-decision
outcomes are in the execution record at the end of this section,
including decision 6, whose own keep-condition failed and reverted.

1. **Core resolution machinery (§1.3): kept, no expiry.** The
   resolver subsystem (`ProfileRegistry.resolve*`,
   `resolutionStrategy`, `StrategySystem`) stays despite zero
   shipped consumers (only self-imports, observability types,
   barrel exports, schema re-exports, its own tests). Accepted
   inconsistency with the #49 UI-path archive; revisit only if a
   consumer is funded. Consequence accepted: grep obligation at
   continuations touching contexts/profiles remains.
2. **ProfileSettings overrides labelled inert.** The shipped
   form writes overrides nothing reads (registry holds one
   strategy per slot, so wiring a consumer today would resolve
   identity→identity). Label/disable the override controls until
   a real consumer exists; do not build a variant component
   merely to justify the registry.
3. **Language: i18n-only source.** `settings.language` has no
   shipped writer (voice/TTS locale in `LiveContextContext`, a
   different concept). Remove the #49 `SettingsContext`
   `syncHelpLocale` call so the shipped selector (localStorage
   `notention-language`) is the sole UI-language source; ES
   journeys must seed that shipped path (localStorage set before
   app load — `seed()` does not do this yet).
4. **Topics unified at build.** Core stays the single source;
   a Vite plugin copies core topics into `ui/public/topics` on
   dev (with watch) and emits on build; ui copies gitignored.
   Open checks for the implementer: CI preview path (build
   output) and storybook's separate Vite pipeline.
5. **Mobile tours scroll targets into view.** Executor scrolls
   the acted-on control above the sheet edge on step arrival so
   deep controls' effects are visible during their step
   (completes §1.2 beyond the top-of-page select).
6. **Modal sheet shrinks in place.** Bottom-anchored cap 30dvh
   while a modal is open (no bottom→top teleport); keep only if
   a 390px journey hit-tests dialog action + tour Continue
   simultaneously reachable, else revert to the #47 top bar.
7. **`nostrService` folded.** Replace the stateful singleton
   with an explicit-arg function (hooks already derive
   privkey/pubkey); delete the `SettingsContext` sync effect.
8. **`autoAdvance` marked reserved.** Schema field + executor
   guard stay (consistent with decision 1) with a
   reserved-with-reason comment at the code site.
9. **Mid-tour language switch reloads the topic.** On catalogue
   change, reload the open topic in the new language (EN
   fallback where untranslated) and continue at the same step;
   today the steps-less index entry crashes the renderer
   (`HelpStepRenderer` reads `currentTopic.steps.length`
   unguarded).

### #52 execution record (decisions 1–9)

1. **Kept, no code change** (by decision text). Grep obligation at
   continuations touching contexts/profiles stands.
2. **Done.** `ProfileSettings` override controls are disabled with
   an inert note (`strategy-overrides-inert-note`): no shipped
   surface reads overrides, so the form no longer pretends to apply
   them. Unit test asserts the note + a disabled control.
3. **Done.** `SettingsContext` `syncHelpLocale` effect deleted;
   help locale now derives solely from boot localStorage
   `notention-language` + `useI18n.handleSetLanguage`. Journeys seed
   the shipped path via `seed({language})` (`addInitScript` before
   load); ES desktop/mobile + fr-fallback journeys migrated off
   `settings.language`.
4. **Done.** `scripts/help-topics.mjs` is the shared generator
   (core = single source); `ui/vite.config.ts` `helpTopicsPlugin`
   writes `ui/public/topics` on dev (+watch) and emits `topics/*`
   assets on build. Tracked ui copies removed, `ui/public/topics/`
   gitignored; `pnpm help:topics` remains as a manual CLI over the
   same module. Open checks closed: clean-tree `vite build` emits
   `dist/topics/**` (preview serves it, curl-verified) and the
   storybook pipeline (merged vite config) builds
   `storybook-static/topics/**`. Build-time cleanup of stale dev
   copies is build-command-gated (`buildStart` also fires in dev).
5. **Done, one layout-fixed residual.** `StepExecutor` scrolls the
   acted-on control to its scroll container's top on arrival
   (explicit ancestor delta, `scrollIntoView` fallback; unit-tested).
   Journey proof: mobile connect-network flows assert the generated
   npub field sits outside the panel after the step-4 arrival scroll.
   Residual: controls in a container with no scroll room cannot be
   lifted by any scrolling — probed case: mobile agent-capabilities
   `ai-enable-toggle` (AI tab content exactly fits its panel at
   390px, toggle layout-fixed at y≈628 under the sheet). Recorded
   here rather than forced; revisit only with a layout change.
   **#55 proportional rework:** arrival scrolling is now sheet-edge
   proportional, not pixel-aligned — the renderer supplies a
   visible-bottom limit (bottom-anchored sheet's top edge as a
   viewport fraction; full height otherwise) via
   `StepExecutionContext.getVisibleBottom`, and the executor scrolls
   ancestors by the clamped excess, accumulating up the chain
   (unit-tested chain clamp). Residual restated proportionally:
   where no ancestor can scroll at a given viewport size, control
   position is layout-determined; accepted per user direction
   (no pixel-measurement-driven layout forcing).
6. **Attempted, reverted per its own condition.** Bottom-anchored
   30dvh shrink-in-place failed the 390px hit-test (dialog Reject
   centre landed under the sheet, hitting `step-prev`); the #47
   30dvh top bar is restored. The journey now hit-tests dialog
   action + tour Continue simultaneously reachable under the top
   bar, so the condition stays guarded either way.
7. **Done.** `nostrService` singleton deleted;
   `services/NostrService.ts` exports explicit-arg
   `addContact({privkey, pubkey, relays}, newPubkey)` over the core
   pool; `useChat`/`useContacts` pass the identity they already
   derive; `SettingsContext` sync effect deleted. The unit test
   moved to `ui/src/tests/services/` — its old location sat outside
   the vitest include and never ran in the batched gate.
8. **Done.** Reserved-with-reason comments at the schema field
   (`core/src/types/help.ts`) and the executor guard. **#55:** the
   renderer's unwired "Auto-advance" checkbox (noted here at #52 as
   an inert reserved surface) was removed outright per user
   direction (no-preference; stop spending time on help chrome) —
   a dead control deleted rather than labelled. Schema field +
   executor guard remain reserved; do not wire either without a
   decision.
9. **Done.** Three-part fix: `TopicLoader` normalizes steps-less
   index entries to `steps: []` (root cause — every consumer then
   sees the `HelpTopic` shape); `useHelp` reloads the open topic on
   catalogue change; `HelpStepRenderer` guards the missing-steps
   window with a loading state and `StepExecutor.reloadTopic` swaps
   the executor's copy at the same step without re-executing.
   Journey proof: mobile mid-tour switch via the shipped selector
   reloads connect-network step 2 in ES and completes the walk.
   (`HelpTopicCard`'s unguarded `steps.map` was the actual crash
   site the boundary caught first in testing; the loader
   normalization covers it.)

## Usability assessment (#48 audit — are we progressing towards it?)

Partly. #46/#47 fixed real defects (test-seed settings race;
mobile modal stacking — Reject is now a real tap). But the bulk
of TODO47 §6 remaining work was non-usability: governance
(Gate-3), measurement (latency), and dead paths with zero shipped
consumers (profile-resolver, `nostrService` unwired methods).
Audited usability gaps, in impact order:

1. **ES guided help is unreachable.** The shipped UI chrome is
   localized in 6 languages (`ui/src/i18n/index.ts:23`
   en/es/fr/de/zh/ar, `settings.language` string), but help
   hardcodes `defaultLocale: 'en'`, `supportedLocales: ['en']`
   (`ui/src/lib/helpConfig.ts:26`), `TopicLoader` fixes locale
   from config at construction (`core/src/help/TopicLoader.ts:24`)
   and fetches `/topics/<locale>/index.json`, and
   `ui/public/topics/` ships only `en/` — the 5 ES topics in
   `core/src/help/topics/es/` never reach the browser. An
   Español-selected user gets Spanish chrome with English help.
2. **Mobile tours hide their own effects.** At 390px the help
   panel is full-height 94vw (except the #47 modal-open
   compaction). Executor arrival actions click underlay
   controls programmatically (`StepExecutor` `acted.click()`),
   so tours complete in tests while a finger user sees step
   text describing actions that already happened invisibly
   behind the panel. Desktop (640px panel, underlay visible
   left) does not have this problem.
3. **`autoAdvance` topic flags are inert.** Topics declare
   `autoAdvance: true`; the shipped renderer wires no
   `onAutoAdvance` (manual-advance by design, #47), so the
   flags misdescribe every tour to maintainers. Low user
   impact; consolidation debt.
4. **Dead resolution/service paths** (profile-resolver,
   `nostrService` unwired methods): zero user impact until a
   consumer is picked. Their value is decide-or-delete hygiene,
   not features.

Conclusion: progress towards actual usability now depends on
items 1.1–1.2 below. Items 1.3–1.7 are decisions, hygiene,
measurement, and governance — schedule them as such, not as
feature work.

## Remaining work (priority order; size + exit gate per item)

### 1.1 ES guided-help wiring — DONE #49

Decision: help locales are `en` + `es` only (the shipped topic
catalogues). Locale derives from `settings.language` when set
(`SettingsContext` → `syncHelpLocale`), from the shipped i18n
selector (`useI18n.handleSetLanguage`), and from the stored
`notention-language` at boot (`helpConfig`); base-language
normalized (`es-*` → `es`, everything else → `en`), so
fr/de/zh/ar chrome gets English help. Fallback is per-topic
(HelpEngine parity): `TopicLoader` browser path now merges the
EN index as base with the localized index overriding by id, and
fetches the EN topic file on a localized 404. Sidebar therefore
shows the full merged catalogue (22 topics: 5 ES + 17 EN).
Shipping: `pnpm help:topics` (`scripts/generate-help-topics.mjs`)
copies core topics to `ui/public/topics/<locale>/` and generates
each `index.json` from topic metadata — no hand-written index
(this also repaired the divergent EN index: `estimatedTime: 0`
and two stale titles). The ES files previously nested at
`en/es/` (unreachable) moved to `topics/es/`. `useHelp` refreshes
topics/categories on catalogue (re)load (`TopicLoader.onIndexChange`)
and `initializeHelp` awaits the current catalogue, so a seeded
`settings.language='es'` never paints a stale EN snapshot.
**Exit met:** journeys `es connect-network` (desktop + 390px)
load the ES catalogue (`Conectar a la red`, ES step 1) and
complete the walk with the shipped npub effect; EN tours
unchanged; `fr` journey proves English-help fallback.

### 1.2 Mobile guided-tour visibility — DONE #49

Decision: bottom sheet on <640px — the overlay is capped at
45dvh, flush to the viewport bottom (`ui/src/index.css`),
leaving the upper underlay visible and tappable. The #47
modal-open rule is subsumed: with a modal dialog open the sheet
compacts to a 30dvh top bar instead, preserving simultaneous
reachability of dialog actions and tour Continue. Desktop
(≥640px) geometry unchanged.
**Exit met:** mobile connect-network asserts during its step
that the panel is a ≤45dvh bottom sheet, the acted-on
`settings-section-select` lies outside the panel box, and
`elementFromPoint` at its centre hits the control itself
(`expectOutsidePanel`); all advances are real taps on
`step-next`; the #47 skill-management Reject case stays green
in the 40/40 guided+completion run; desktop guided unchanged
within the same run.

### 1.3 Profile-resolver path — DONE #49 (archived, UI path)

Decision: archive. No shipped component consumed the resolved
strategy (`useFeedbackNote` destructured `resolveStrategyOnly`
and never called it; the variant-selection path shipped via
`useSurfaceVariant`/generatedMatchCard in #42 is the live one).
Deleted: `useSeamStrategy`/`useResolvedStrategy`,
`resolveStrategy`/`resolveStrategyOnly` context members and
their provider implementations, `strategyResolutionTrace` and
its tests, the dead destructure in `useFeedbackNote`, and stale
mock fields. Kept deliberately: profile config (active profile,
overrides, manual mode) — `ProfileSettings` is shipped UI that
reads/writes it — and the core resolution subsystem
(`ProfileRegistry.resolve*`, `resolutionStrategy`, precedence
tests) as tested library API with no shipped UI consumer;
deleting that subsystem is out of this item's S scope.
**Exit met:** shipped `ui/src` (non-test) references to
`resolveStrategy*`/`useSeamStrategy`/`useResolvedStrategy` = 0
(archive comment only); core 1217 tests green; UI tsc 0.
Reopen only with a named shipped consumer + journey.

### 1.4 `nostrService` unwired methods — DONE #49 (deleted)

Disposition per method (all 0 shipped callers, re-grepped #49):
`saveNote` deleted (publish ships via core
`NostrNetworkProvider.publish` → `publishNoteToNostr`; the
wrapper's ontology loop was dead code); `findMatches` deleted
(discovery ships via `useNetworkDiscovery` providers);
`subscribe`/`setUpsertCallback` deleted with their fields
(relay-notes ingestion has no shipped consumer design to
implement against; re-adding ingestion is future feature work,
not hygiene). `setIdentity`/`setRelays`/`addContact` stay
(shipped callers in `SettingsContext`, `useChat`, `useContacts`);
`NostrService.test.ts` rewritten to cover the kept identity
guard. **Exit met:** `grep nostrService.(saveNote|findMatches|
subscribe|setUpsertCallback)` over `ui/src`+`core/src` = 0
(unrelated same-name methods on other services untouched).

### 1.5 Inert `autoAdvance` flags — DONE #49 (stripped)

Decision: strip all 123 flags from core en/es topic copies
(schema field `core/src/types/help.ts` and the `StepExecutor`
guard stay, reserved for a future wired behaviour change);
UI copies regenerated byte-identically by `pnpm help:topics`.
**Exit met:** `grep autoAdvance` over `core/src/help/topics` +
`ui/public/topics` = 0; guided+completion 40/40; core help tests
green within core 1217.

### 1.6 Time-to-first-match baseline (external data; instrument done #50)

Pairing proven #39, guarded by guided assertion; seeded n=1
p50 0.7s is instrument proof, not a baseline (re-checked #47,
#50, #53, #61, #62, #63, #66, #71, #77, #78, #79, #80, #81,
#82, #83, #84, #85, #86, #87, #88, #89, #90, #91, #92, #93, #94, #95, #96, #97, #98, #99, #100, #101: `pnpm loop latency` still 14 events / 1 sample / p50 0.7s
on 2026-12-13 — no real-user journal has been merged since; #61
confirmed the probe stays a human-session tool (verbatim participant
questions over the production preview), so no session was manufactured).
**#50 instrument join executed:** the match-explanations journey
now continues past the in-browser pairing assertion — it exports
via the shipped DataTab button, parses the downloaded artifact,
asserts a computable paired sample (same-session earliest
`need_expressed` → earliest `match_explained`, delta ≥ 0), and
feeds the real export bytes to `pnpm loop import-journal --dry`
(malformed 0, pending > 0). So shipped flow → browser journal →
DataTab export → node CLI is proven end-to-end on one artifact;
the node-side import/pairing math retains its core + optimize
unit coverage. **Exit still open:** real-user sessions forming a
distribution before any ≤ golden-path-baseline claim. No
baseline is claimed; synthetic runs must never be reported as one.
**Next action (human/external), operator checklist (#54):**
1. Real user runs shipped flows in the UI (express a need, open a
   match explanation — the `match-explanations` guided topic walk
   is the shortest scripted version, in the shipped app).
2. Settings → Data tab → export journal (downloaded artifact).
3. Merge: `pnpm loop import-journal <artifact>` (drop `--dry`).
4. Verify: `pnpm loop latency` reports n > 1 across sessions.
Repeat per user/session until a distribution exists; only then
may a ≤ golden-path-baseline claim be made, from those numbers.

### 1.7 Gate-3-blocked carried items — do not start (re-audited #50, #53, #61, #66, #71, #77, #78, #79, #80, #81, #82, #83, #84, #85, #86, #87, #88, #89, #90, #91, #92, #93, #94, #95, #96, #97, #98, #99, #100, #101)

Unchanged from TODO47 §1.8 / TODO46 §3.10–§3.11: P2.3
skeleton-fallback production import, TODO41 waiver accelerants,
864-note corpus fixture, README2 Tier 0–3 kernel gaps (catalogue
in TODO48; graph-only modelling allowed, kernel work is not).
**#50 re-audit:** the §3.11 Tier audit (#24) already recorded
every gap with an owner section and deliberately did not fill
graph nodes blind — re-checked, that disposition still holds:
P2.3 waits on Gate-3 input (§3.1), waivers/corpus are human
Gate-3 decisions, and modelling nodes without a consumer would
recreate the dead-path problem archived in §1.3. **#53 re-audit:**
no Gate-3 decision is recorded in TODO46/TODO47/TODO49 (grep) —
disposition unchanged. Nothing started; revisit only when Gate 3
is decided. **#61 re-audit:** grep re-run over TODO46/TODO47/TODO49 —
still no Gate-3 decision recorded; disposition unchanged, nothing
started. **#66 re-audit:** grep re-run over TODO46/TODO47/TODO49 —
still no Gate-3 decision recorded; disposition unchanged, nothing
started. **#71 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started. **#77
re-audit:** grep re-run — still no Gate-3 decision recorded;
disposition unchanged, nothing started. **#78 re-audit:**
grep re-run — still no Gate-3 decision recorded; disposition
unchanged, nothing started. **#79 re-audit:** grep re-run —
still no Gate-3 decision recorded; disposition unchanged,
nothing started. **#80 re-audit:** grep re-run — still no
Gate-3 decision recorded; disposition unchanged, nothing
started. **#81 re-audit:** grep re-run — still no Gate-3
decision recorded; disposition unchanged, nothing started.
**#82 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#83 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#84 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#85 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#86 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#87 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#88 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#89 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#90 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#91 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#92 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#93 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#94 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#95 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#96 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#97 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#98 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#99 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#100 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.
**#101 re-audit:** grep re-run — still no Gate-3 decision
recorded; disposition unchanged, nothing started.

### 1.8 Demo-video readiness: guided tour + community simulation (added #56)

User (#56): wants to *see* a guided-tour video of the system and
the community simulation before running it; refuses to run it
until convincingly working; draft quality acceptable; videos are
for viewing only — **do not commit videos**. User (#57) clarified:
the tour must be of the *system itself*, not the Topic sidebar;
the Topic system "totally sucks" and is **disabled by default**
until it works better — the UI should be intuitive enough to need
no help system, and Topic guidance may return later only if
AI-guided. #57 executed the disable: new `helpEnabled` setting
(shipped default false in core schema/defaults), MainView renders
an enable notice instead of the overlay/topics, Header help menu
collapses to Enable, journeys opt in via the test fixture. Drafts
(local, gitignored, on disk only): `system-tour.mp4` (29s,
1440×900, captioned system walkthrough: notes → request → match
→ explanation → respond → response note → network/data settings;
temporary capture scene, since deleted) is the tour draft
(user verdict #58: "better" — kept and iterated per the track
below);
`guided-tour.mp4` (27s Topic-sidebar tour, #56) is superseded by
user direction; `community-sim.mp4` (37s simulator dashboard
during golden-path, official movie mode hangs — item 1).
#60 latest cuts (local only): `doc/evidence/demo-2026-12-12/clips/03-system-tour.mp4`
(42s, permanent scene below) and `simulator/movies/simulation.mp4`
(14s captioned movie-mode golden-path, match formed — item 1).
#61 latest cut (local only): `doc/evidence/demo-2026-12-12/clips/04-system-tour-with-sim.mp4`
(59.0s extended tour — T4 below).
#62 reissued both tour cuts after the T5 verdict (below): `03-`
restructured (42s, click-only, ends on the matched receipt) and
`04-` with the cropped sim segment (59s). #63 reissued both
after the next user verdict (below): `03-` rebuilt climax-first
(35s) and `04-` 52s. #70 reissued both after the live-typed
retrim: `03-` typed-need spine (35.0s) and `04-` 52.0s.
#79 extended the tour with a second-party coda (publish →
network feed → fork → local match): `03-` 53.0s, `04-` 70.0s,
stitched demo unchanged (loop+check only, 50.1s; local).
#81 reissued the coda from a genuine second browser client
(shipped Publish flow both sides): `03-` 58.0s, `04-` 75.0s
(local; see Met in #81 — the attempt exposed the feed
kind-filter defect below).

Gaps, priority order (size + exit gate per item):

1. **Simulator movie mode hangs.** `--movie --scenario=golden-path`
   stalls >10m at `[BrowserManager] Configuring 2 agent sessions`
   (2026-12-12): `page.goto(localhost:5173)` succeeds, then the
   `page.evaluate` indexedDB put in `configureAgents`
   (`simulator/src/browser_manager.ts`) never resolves — no
   timeout on that evaluate (likely a blocked DB open against the
   app's own localforage connection). The scenario itself runs
   (agents spawn, `captions.vtt/.srt` written today). Size S/M.
   **Exit:** movie mode completes golden-path and writes a
   `simulation.mp4` of at least scenario duration; the evaluate
   gains a timeout regardless so a stall fails fast, never hangs.
   **#57 user-observed defect:** the golden-path dashboard draft
   is uneventful and its request/offer agents never match — the
   simulation does not demonstrate a formed match at all. Add to
   exit: diagnose scenario request/offer property alignment vs
   match threshold/scoring; a recorded run must visibly form a
   match (requester timeline/status), not just exchange messages.
   **#60 DONE — exit met.** Three root causes, all reproduced:
   (a) Hang: `configureAgents` issued its IndexedDB put immediately
   after `domcontentloaded`, while the app was still creating/
   upgrading its localforage database — the put queued behind the
   upgrade transaction and never resolved (reproduced standalone:
   20s timeout pre-boot vs instant success post-boot). It also
   never reloaded, so even a successful put was never read by the
   app. Fix mirrors the shipped `ui/test/support/seed.ts`: wait for
   `[data-ready]`, put-verify loop (re-put until read-back matches,
   tx.oncomplete + `db.close()`), reload, wait again; every
   evaluate is raced against a 20s timeout that names the agent —
   a stall now fails fast. (b) No match: `SCENARIOS` key collision —
   the graph-generated "Golden Path" slugifies to `golden-path`
   and overwrote the authored scenario whose agents score 1.00;
   the generated agents scored 0 both ways (job notes carry the
   requester's *interests*, offer notes the offerer's *properties*;
   generated interests `[developer:is:available]` never align).
   Fix: authored scenario pinned after the graph spread in
   `simulator/src/scenarios/index.ts`, and the graph
   `flow.golden-path` agents aligned to the same interest/property
   sets. Guarded by new `simulator/src/scenarios/goldenPath.test.ts`
   (pin identity + MatchEngine score > threshold for authored and
   generated scenarios, 3/3). (c) Encode: `ffmpeg-static`'s binary
   never landed (postinstall ENOENT) and the code trusted the
   truthy-but-missing path; both encode sites now fall back to
   `/usr/bin/ffmpeg` via `existsSync`, and frame dedup is off in
   movie mode so runtime is not shrunk below scenario duration.
   **Evidence (2026-12-12):** `--movie --scenario=golden-path`
   completes; `[Requester 1]: Matched event ... (Score: 1.00)` on
   job/budget/remote; `simulator/movies/simulation.mp4` 14.0s
   (≥12s scenario) with captions burned and `metadata.json`
   written. The dashboard feed shows the kind-35001 explanation
   (caption + modal) — the visible match surface; per-agent
   dashboard iframes still share one storage context and remain
   cosmetic (recorded, not in this exit).
2. **Production boot crash blocks prod-mode capture and the
   real-user probe (I6 / TODO.17).** The production build crashes
   at boot behind the root error boundary (`[data-ready]` never
   set; #54 CI-mode evidence). `pnpm probe` serves production
   preview (`scripts/comprehension-probe.ts:174`), so §1.6
   real-user sessions cannot complete today either; dev-mode
   capture is unaffected. Size L (already tracked in TODO.17 —
   cross-reference, do not duplicate). **Exit:** prod build boots
   under `vite preview`; a probe session completes; CI-mode
   journey seed passes.
   **#60 DONE — exit met (except the probe session itself, which
   is the §1.6 human data). Root cause corrected: not I6/React
   #525.** Reproduced crash text: `topicLoader?.onIndexChange is
   not a function` (+ `whenReady is not a function`) behind the
   error boundary. UI production Vite aliases consume
   `core/dist/browser/*`; `core/dist` is gitignored build output
   and predated the #49 `TopicLoader.onIndexChange`/`whenReady`
   source additions, so UI-only builds silently bundled the stale
   core. Fix: `ui` `build` and `build-storybook` scripts now run
   `pnpm --filter @notention/core build` first — a UI production
   build cannot consume a stale/absent core dist; the
   playwright.config CI comment is corrected accordingly.
   **Evidence:** `rm -rf core/dist ui/dist` →
   `pnpm --filter @notention/ui build` alone → `vite preview`
   boots, `app-shell[data-ready]` present, 0 console errors; a
   CI=1 parity journey passes against the production preview.
   `pnpm probe`'s "build first" hint is now sufficient.
3. **No permanent guided-tour capture scene; existing demo stale
   and partly broken.** `demo-video.scene.ts` clips date from
   2026-12-02 (before the #49/#52/#55 help rework); on the current
   tree (2026-12-12 capture run) the check clip passes but the
   loop clip fails. **Root cause found #57:** the rail now renders
   the generated `MatchCard` variant, whose testids are
   `match-card-explanation-toggle/-details` and
   `match-card-respond-button`; the scene still uses the stale
   `MatchItem` testids (`match-explanation-toggle`, which exists
   only in the non-generated card). The #57 system-tour draft
   confirms the generated-card locators work end-to-end. Evidence dir is
   hard-coded `demo-2026-12-02`, and stale `.frames-loop` PNGs are
   tracked in git. Size S. **Exit:** permanent capture scenes for
   (a) the system tour (track T1 below; the Topic-sidebar tour is
   superseded per #57) and (b) the repaired loop, both passing
   capture on the current tree into a date-stamped evidence dir;
   frame PNGs untracked + ignored.
   **#60 DONE — exit met.** Loop scene selectors moved to the
   generated card (`match-card-explanation-toggle/-details`;
   details asserted on `How this match works` — this match is
   fully matched, so no MISSING row renders; the parity segment
   keeps its `Missing (1)` assertions). Evidence dir is now
   dynamic `doc/evidence/demo-<ISO date>/` (no hard-coded
   2026-12-02); the 26 tracked `.frames-loop` PNGs were untracked
   (`git rm --cached`, files stay on disk) and `**/.frames-*/`
   gitignored. Permanent system-tour scene added (T1 below).
   Capture project is serial now (loop/tour both seed the shared
   test relay). Evidence (2026-12-12): loop 37.1s + check 9.0s +
   tour 42.0s pass retries=0, stitch 46.1s passes.
4. **Capture quality is slideshow-grade.** Both pipelines use 3fps
   screenshot loops: no cursor, no smooth motion. Size M.
   **Exit:** tour re-rendered with smooth motion and a visible
   pointer (native recording or equivalent), ≥20s, ≤~5MB.
   **#60 implemented (exit numbers met; polish verdict owed at
   T5).** Frame pipeline kept but upgraded: 3fps → 8fps,
   injected red-dot pointer following the real mouse (init
   script, survives the seed reload), glide-to-target before
   clicks, per-segment captions. Honest scope: still an
   8fps-content frame pipeline in a 30fps container, not native
   screencast; pointer is a DOM cursor, not the OS cursor.
   Re-rendered tour: 42.0s, 0.72MB, 1440×900.
5. **Videos are not deliverable from the repo.** `**/*.mp4` is
   gitignored and #56 directs not committing videos; drafts exist
   only on this disk (current accepted state for viewing). Size S.
   **Exit:** delivery path explicitly agreed and recorded (local
   files, or a tracked-mp4 exception with size budget) — never
   force-added silently.
   **#60 DONE by recorded agreement:** delivery path is **local
   files only** (per #56 direction, no tracked-mp4 exception
   adopted). All clips live under gitignored paths
   (`doc/evidence/demo-<date>/`, `simulator/movies/`); scenes
   commit code only. Never force-add videos.
6. **Simulator movies stale/truncated** (folded into item 1 exit):
   `movies/Golden Path-2026-10-30*` are 14s + 1.75s + 1.75s and
   predate the current system. **Exit:** at least one current
   movie-mode recording replaces them.
   **#60 DONE:** `simulator/movies/simulation.mp4` (14.0s,
   captioned, match formed, 2026-12-12) is the current movie-mode
   recording. The 2026-10-30 trio remains on disk untouched
   (gitignored local files; no deletion performed).

**System-tour iteration track (primary video track, user-approved
#58):** `system-tour.mp4` is the draft to keep improving;
`guided-tour.mp4` is superseded and `community-sim.mp4` stays a
stopgap until T4.

- **T1 Permanent scene (S):** reinstate the deleted draft scene
  as a permanent `@capture` scene in the demo-video/showcase
  project (code committed, video not). Exit: scene passes capture
  on the current tree and regenerates an equivalent system-tour
  clip into a date-stamped evidence dir (item 3).
  **#60 DONE:** `demo video: the system tour` `@capture` scene in
  `ui/test/showcase/demo-video.scene.ts` passes on the current
  tree and regenerates `03-system-tour.mp4` into
  `doc/evidence/demo-2026-12-12/clips/` (42.0s).
- **T2 Coverage (M):** current cut skips create-from-scratch,
  network feed/chat, and map/timeline. Add segments only where
  the shipped flow works via real clicks, asserting shipped
  effects in the scene (status/timeline/title, as the loop scene
  does). Exit: at least create-from-scratch plus one of
  chat/feed or map/timeline in the cut, total still ≤~60s.
  **#60 DONE:** tour now opens on notes, creates a note from
  scratch via the shipped New note path (title + editor asserted),
  then request → explanation → respond → response note → map
  (`#/notes?mode=map`, Drop-pin/No-Location shipped effect) →
  network settings → data settings. 42.0s total. Chat/feed
  segment not added (map satisfies the exit's one-of).
- **T3 Motion (M, = item 4 scoped here first):** smooth motion +
  visible pointer. Exit per item 4.
  **#60 DONE as scoped in item 4** (8fps + pointer + captions;
  42.0s/0.72MB). Native-screencast upgrade remains possible
  polish, gated on T5 notes.
- **T4 Community-sim segment (S after item 1):** once item 1's
  exit is met (a formed match visible), append a sim segment to
  the system tour and retire the dashboard-only draft. Exit:
  stitched tour shows a match forming in the community sim.
  **#61 DONE — exit met (additive cut).** On user direction to
  continue implementing, T4 was executed ahead of T5 verdicts by
  making the sim-stitched tour a separate output
  (`04-system-tour-with-sim.mp4`), leaving the standalone
  `03-system-tour.mp4` primary cut untouched — T5 pacing/caption
  notes can still revise or retire the extended cut without loss.
  The `@stitch` scene re-encodes tour + 3s title card
  (`Community simulation - a match forms`) + simulator movie
  normalized to 1440×900/30fps (concat-copy cannot join the 2fps
  1920×1080 sim), skipping only when the gitignored sim movie is
  absent. Evidence (2026-12-12): stitch 1/1; output 59.0s/0.65MB;
  frame at 51s shows the sim `Match Explained` modal (score 1)
  and the relay `(Match)` entry. Honest scope: the sim segment
  stays 2fps dashboard content (black left pane is the recorded
  #60 cosmetic); the dashboard-only `community-sim.mp4` draft is
  superseded by this cut (local file left on disk, uncommitted).
  **#62 presentation revision:** per the T5 verdict (below), the
  sim segment is now trimmed of its 3s idle preamble, cropped to
  the dashboard centre modal + relay feed (removing the empty
  agent pane and the `Agents: 0` header), and its final match
  frame is frozen as a receipt hold; frame-verified readable.
  Exit unchanged.
- **T5 Review loop (S):** user watches each draft; pacing/caption
  notes recorded here with date + verdict before any polish.
  Deprioritize pixel polish until T1/T2 land.
  **#62 T5 verdict recorded (2026-12-12, prompted by user query
  'Is the video content convincing...?'): partly — mechanism yes,
  real-world efficacy no.** The tour proves the loop once on
  seeded data (create -> request -> explanation -> Respond ->
  `Re:` note, shipped status/timeline effects); it does not prove
  discovery from scratch, a live second party, noisy notes, or
  match quality at scale (perfect seeded alignment). Usability
  was only moderately demonstrated: `goto` cuts hid navigation,
  the settings tail ended on export buttons instead of the
  payoff, receipt holds were short, and the sim segment looked
  broken (black dashboard, `Agents: 0`, tiny relay text, brief
  raw-JSON modal). Scores recorded: ~6/10 efficacy as a mechanism
  demo, ~3/10 as real-world proof, ~5/10 usability demonstration;
  the `03-` tour alone was stronger than the `04-` extended cut.
  **#62 fixes executed from this verdict:** click-only navigation
  (arrange-menu map/list, header gear + Skip wizard, settings
  tabs, brand-mark return, list/rail note clicks, Matches tab),
  typed note body, map/settings before the climax, longer receipt
  holds, and the cut ends on the matched receipt (status
  `matched`, `respond` timeline, receipt recorded, `Re:` note in
  the sidebar — frame-verified); imperfect matches are visible
  in the rail (93% fully matched; 90% with `Missing (1)`); the
  sim segment is cropped/trimmed/frozen per T4 #62 above.
  **#63 user verdict (2026-12-12): 'Not very exciting, and the
  previous one may have been better.'** The #62 rebuild
  front-loaded map/settings and diluted the climax. **#63 fixes
  executed:** restored the climax-first spine (create -> request
  -> explanation -> Respond -> response -> matched receipt) with
  the #62 gains kept (click-only navigation, typed body, hovered
  receipts, cropped sim segment), tighter holds (tour 42s -> 35s,
  extended 59s -> 52s), pointer parked on Respond/`matched`
  during receipt holds (the 'Response saved. Request marked
  matched.' toast is captured in-frame), settings segments
  dropped from the tour (admin surface; journeys/gallery still
  cover it; the short map glimpse satisfies T2's one-of). A
  live-typed React request was attempted first and rejected on
  evidence: free-text extraction produced spurious chips
  (`role=a`, `service=a`, `need=Re`, `location=Be`,
  `batteryLife=Bud`, `budget=bet`, `remote=wel`) and a
  request-to-request top match (57%) — a real extraction
  usability defect users typing plain needs would hit, recorded
  here rather than papered over in the demo. **Still owed:**
  user re-verdict on the #63 cuts; live second-party publish;
  a decision on the extraction defect. **#66:** the extraction
  decision is closed (#64 fix + #65 LM/Editor methods); #63 cuts
  verified on disk (`03-` 35.0s/708KB, `04-` 52.0s/644KB, local
  only) with no user re-verdict recorded since #63 — T5 remains
  the gate for motion polish, a live second-party segment, and
  any live-typed-request retrim (re-attempt only when video is
  next requested, per #64). **#67:** the matcher prerequisite for
  that retrim is executed — bidirectional `contains` lifts the
  typed #64 sentence vs the seeded React offer 0.143 → 0.714
  (>0.6 rail filter; seeded pair unchanged 0.933). Scene/video
  retrim still awaits the next video request; none created here.
  **#68:** shipped-UI proof executed — the typed need surfaces
  the offer and Responds to matched in a journey (offer-only
  seed); the tour-scene retrim itself still awaits a video request.
  **#70:** retrim executed in the scene — the tour types the #64
  sentence (title '...in Berlin'), Matches tops at the seeded
  offer, Respond → matched/`Re:` asserted in-scene; capture +
  stitch pass, new cuts local only. User re-verdict on the new
  cuts still owed; a live second-party segment remains
  undemonstrated beyond the sim segment in `04-`.
  **#77:** the #76 deferred fragment-chips defect is fixed
  in core (replace-not-merge for derived properties, see
  acceptance below) and both capture spines recaptured into
  demo-2026-12-13 frame-verified clean (full-value chips and
  explanation). User re-verdict on the current cuts still
  owed; no motion polish or live second-party segment before it.
  **#78:** the explanation panel that clipped at the rail edge
  in the #75–#77 cuts now spans the card width (core layout fix
  below); both capture scenes scroll it into view before the
  hold, and the recaptured loop/tour frames show the full
  `How this match works` panel readable in-card. User
  re-verdict on the current cuts still owed.
  **#79:** a live second-party coda now closes the tour
  (after the matched receipt; the #63 climax-first spine is
  unchanged before it): the typed request is published
  through the shipped disclosure flow, a second party's
  offer arrives in the live network feed, Save forks it,
  and the fork matches the request in Matches — all asserted
  in-scene, frames verified. Honest scope: the second party
  publishes relay-side (the `network-discover` journey's
  mechanism), not from a second browser UI in the cut; the
  feed/fork/match surfaces are shipped UI. **#81 supersedes
  this limit:** the coda now publishes from a second browser
  context through the shipped UI (see Met in #81). First capture
  attempt failed honestly: the fork lands in notes but the
  network sheet stays open over it, blocking navigation
  until test timeout — the scene now Esc-closes it (its
  advertised close) and passes. Wart observed: kind-1 forks
  are titled "Fork of Untitled" (`convertEventToNote`
  carries no title) — recorded under acceptance, not staged
  around. **#80:** that wart is fixed in core — the title
  derives from the content's first readable line (see Met
  in #80) — and the tour was recaptured with the derived
  fork title frame-verified. User re-verdict on the
  current cuts still owed, now including
  keep/revise/retire for this coda.

## Verification commands (current at #101; counts in gate baseline)

```sh
pnpm uisg check                                # the gate (0 findings)
pnpm uisg analyze --strict                     # must agree with check
pnpm --filter @notention/optimize test         # 319 tests (+4 skipped)
pnpm --filter @notention/core test             # 1251 tests
pnpm --filter @notention/ui test               # batched UI suites
pnpm --filter @notention/ui exec tsc --noEmit  # UI typecheck 0
pnpm --filter @notention/ui typecheck:test     # exit 0
pnpm lint:fabricated                           # exit 0 (#83)
pnpm lint:schemas                              # exit 0 (#84)
pnpm optimize:check                            # exit 0 (#85)
pnpm exec tsx scripts/verify-param-visibility.ts  # exit 0 (#86)
pnpm lint:tone                                 # exit 0 (#87)

# Guided help topics (shipped-effect assertions):
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts \
  test/journeys/help-guided-actions.spec.ts \
  test/journeys/help-system-completion.spec.ts --reporter=list

# Combined journeys+mobile in one invocation (--retries=0 for flakes):
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts \
  --project=journeys --project=mobile --retries=0 --reporter=list

# Help completion through the matrix runner:
pnpm uisg matrix --journeys help-system-completion \
  --contexts desktop --themes default --viewports desktop-1440
```

Journey tests need `--config test/playwright.config.ts` (owns the
dev-server webServer on :4199); running a spec without it fails
with connection-refused.

Efficiency rules (carried from TODO46/TODO47): reuse existing
journeys/commands, no new harness before Gate 3 without waiver,
assert shipped effects (testids/aria/formats) by regex step
numbers not exact totals, `pnpm uisg check` green after every
batch, an item is done only at its gate command/artifact.
Playwright gotcha (#56): the config sets `reuseExistingServer` —
an orphaned vite grandchild on :4199 serves stale/missing topics
forever (mass sidebar timeouts). Check/kill :4199 listeners
before a run whenever results look like a dead server.

## Acceptance criteria

Met in #49:
- ES help reachable as decided (§1.1 exit met by journey).
- Mobile tours show their effects (§1.2 exit met by journey).
- Profile-resolver path archived (§1.3, UI path; grep = 0).
- `nostrService` methods dispositioned (§1.4), executed.
- `autoAdvance` flags dispositioned (§1.5), executed.

Met in #52 (grilling decisions executed; record above):
- Overrides labelled inert/disabled (decision 2); language i18n-only
  with journeys on the shipped path (3); topics unified at build,
  ui copies gitignored, clean-tree build + storybook emit (4);
  executor arrival scroll with journey proof + one probed
  layout-fixed residual (5); decision 6 condition tested and
  reverted to the #47 top bar, simultaneity hit-tested (6);
  `nostrService` folded to explicit-arg (7); `autoAdvance` marked
  reserved at schema + guard (8); mid-tour language switch reloads
  at the same step without crashing (9). Decision 1 kept as-is.

Met in #57:
- Topic/help system disabled by default (`helpEnabled` shipped
  default false; enable notice + Header opt-in; journey-proven).
  System-itself captioned tour draft produced for viewing
  (`system-tour.mp4`, uncommitted per direction).

Met in #60 (§1.8 engineering exits; records in §1.8 above):
- Simulator movie mode completes golden-path with a formed match
  (hang, scenario alignment, and encode root causes fixed;
  `simulation.mp4` 14.0s ≥ scenario duration; fail-fast timeouts).
- Production boot crash fixed at the root (stale core dist, not
  I6; UI build builds core first; clean-tree preview boots and a
  CI-mode journey passes).
- Permanent loop + system-tour capture scenes pass into a
  date-stamped evidence dir; frames untracked + ignored (T1–T3).
- Capture quality upgraded within the frame pipeline (8fps,
  visible pointer, captions; tour 42.0s/0.72MB).
- Video delivery path recorded: local files only, never
  force-added; current movie/tour cuts replace the stale drafts
  on disk (§1.8 items 5–6).

Met in #61 (§1.8 T4):
- Sim segment stitched into an extended system tour as an additive
  cut (`04-system-tour-with-sim.mp4`, 59.0s; standalone `03-`
  primary unchanged): `@stitch` re-encodes tour + title card +
  simulator movie to 1440×900/30fps, frame-verified match (Match
  Explained modal + relay `(Match)` entry); dashboard-only draft
  superseded. T5 verdicts still owed.

Met in #62 (T5 verdict recorded + fixes executed; record in §1.8):
- Assessment recorded with scores/residuals (mechanism proven on
  seeded data; real-world efficacy and navigation usability not
  yet demonstrated by video). Tour restructured to click-only
  navigation ending on the matched receipt; sim segment
  presentation fixed (crop/trim/freeze). User re-verdict on the
  #62 cuts still owed.

Met in #63 (user verdict 'not very exciting... previous may have
been better' + rebuild; record in §1.8 T5):
- Climax-first spine restored (35s tour / 52s extended) with
  click-only navigation, typed body, pointer-parked receipts
  (Respond toast captured), settings dropped from the tour.
  Live-typed-request attempt rejected on evidence (spurious
  extraction chips recorded as a defect). User re-verdict on
  the #63 cuts still owed.

Met in #64 (extraction defect fixed; no video created):
- Fuzzy extraction no longer manufactures properties from
  ontology descriptions, sub-threshold matches, exact key words
  in prose, or punctuated tokens; plain-English need regression
  extracts intent/location/price with no `batteryLife`/`remote`
  spurious properties (core 1223 tests, build OK).

Met in #65 (LM method + Editor method, user-directed priority;
no video created):
- LM: `between` preserved end-to-end through router validation
  (regression test via InferenceRouter + LocalProvider), prompts
  grounded, source spans honest (case-insensitive, no key
  fallback). Editor: fuzzy guesses proposal-only on autosave;
  Magic suggestions reviewable in-editor (accept preserves
  operator, dismiss drops) via new `PropertySuggestions` strip.

Met in #67 (contains-direction matcher fix; no video created):
- `matchStrings` `contains` branch is bidirectional (offer term
  inside the request phrase now credits, mirroring the `is not`
  branch): the typed plain-English React/Berlin need (#64
  sentence) now scores 0.714 vs the seeded React offer (was
  0.143; rail filter >0.6), seeded pair unchanged 0.933.
  Regression tests: forward/reverse `contains` + unrelated-term
  guard (core 1227; simulator 82 passed). The live-typed tour
  segment remains gated on a video request (blocked-on table
  row unchanged).

Met in #68 (typed-need shipped-UI journey; no video created):
- `ui/test/journeys/typed-need-match.spec.ts`: seeds only the
  React offer, types the #64 plain-English sentence into a new
  note in the shipped editor, and asserts the offer card in
  Matches + Respond → matched/respond timeline. Journey 1/1,
  `typecheck:test` 0, uisg CHECK OK. This discharges the #64
  re-attempt as an engineering proof; the tour scene/video
  retrim remains gated on a video request (blocked-on row
  amended).

Met in #69 (same-intent exclusion in match listing; no video):
- `matchBidirectionalThresholded` returns null when both notes
  carry the same explicit `intent` value; raw scoring unchanged.
  Effect: a typed request's Matches no longer rank a seeded
  request (0.857 pre-fix) above the offer — listing tops at
  demo-offer-react 0.71, demo-request-react absent; seeded
  request's own listing unchanged. Tests: request/request +
  offer/offer excluded, request/offer + no-intent kept (core
  1231; simulator 82; journeys green). Live-typed tour retrim
  still gated on a video request.

Met in #70 (tour scene live-typed retrim; local cuts only):
- System-tour scene creates the request by typing the #64
  plain-English sentence into a new note; Matches lists the
  seeded offer first (seeded request same-intent-excluded,
  #69); Respond → matched/respond + `Re:` note asserted
  in-scene, console errors []. Capture 1/1 + stitch 1/1;
  `03-` 35.0s/729KB, `04-` 52.0s/663KB (local, uncommitted).
  User re-verdict on the new cuts still owed (T5).

Met in #71 (full-gate re-verification; no code changed):
- Combined journeys+mobile gate re-run post-#67/#69/#70:
  127 passed / 0 failed at --retries=0 across spec-group batches
  (desktop 111 + mobile 16). Two single-invocation attempts were
  SIGTERMed by harness limits (orphan test relays from the kills
  cleaned before batches); every batch itself exited 0. Latency
  re-checked unchanged (§1.6); §1.7 Gate-3 re-audited (#71).

Met in #72 (budget-range extraction; no video created):
- `extractPrices` budget block + `requestSlots` budget block
  emit `budget between [X,Y]` for governed ranges ('between X
  and Y'; 'X to Y USD' now also recognised as a price range);
  generic amount emission suppressed when a range was already
  captured. Single amounts unchanged (`budget is`). Effect:
  typed-vs-offerReact 0.714 → 0.857 with budget matched (only
  location missing); regression tests cover between/to/single
  forms (core 1234; simulator 82; typed-need journey 1/1).

Met in #73 (budget-comparative extraction; no video created):
- `extractPrices` budget emission mirrors the governing
  comparative: 'budget under X' → `budget less than X`,
  'budget over X' → `budget greater than X` (was `budget is X`
  for every comparative phrasing, via the generic money regex).
  Range (#72) and single-amount (`budget is`) paths unchanged.
  Effect: 'budget under 1000 USD' typed variant vs seeded
  React offer 0.857 (was diluted by exact-budget mismatch).
  Tests: under/over forms (core 1236; simulator 82; uisg OK).

Met in #74 (loop scene live-typed retrim; local cut only):
- Loop scene creates its request by typing the plain-English
  sentence (was: seed hash straight to demo-request-react);
  Matches top = seeded offer, explanation/Respond/response
  asserted in-scene as before, rail axe clean, parity segment
  (hardcoded fixture) unchanged. Capture 1/1; `01-loop.mp4`
  41.1s/628KB in demo-2026-12-13 (local, uncommitted). Both
  capture spines are now live-typed; user T5 re-verdict owed.

Met in #75 (coherent dated evidence set; capture only):
- Check + tour scenes recaptured into demo-2026-12-13 alongside
  the #74 loop cut; stitch regenerated `04-` and the dated
  `demo-2026-12-13.mp4`. One directory now holds the full
  current set for the outstanding T5 re-verdict (`01-` 41.1s,
  `02-` 9.0s, `03-` 35.0s, `04-` 52.0s, demo 50.1s; local only).
  The demo-2026-12-12 set remains on disk untouched.

Met in #76 (HTML excerpt strip + frame verification):
- Match-card note excerpts strip HTML tags (uisg item template
  + regenerated components/generated copies salvaged from a
  full `generate --all` churn — other surfaces' hand-adapted
  generated files restored untouched; hand-built `MatchItem`
  heading fallback strips too). Regression tests in generated
  MatchCard/MatchItem suites (20 passed; optimize 315; uisg
  CHECK OK). Tour+loop recaptured; strip frame-verified
  (`<p>Frontend…` → `Frontend…`).
- Frame-verification findings recorded for T5: fragment
  property values from mid-typing incremental extraction
  (`role=a`, `need=Re`, `location=Be` chips; explanations quote
  fragments on secondary cards) — scores unaffected (best-value
  matching, 86% in cuts); fix deferred per user direction (no
  extraction focus; candidate: extract on pause/blur or
  replace-not-merge values). Budget explanation lines clip in
  the narrow popover (layout artifact, values correct).
- Post-#72/#73 journey re-verification: 38 passed retries=0.

Met in #77 (fragment chips replaced, not frozen; core fix + recapture):
- `mergeProperties` tiers by provenance: explicit (content-stated)
  properties win for their keys; implicit (text-derived) properties
  replace previously derived ones (`deterministic`/`pattern`/
  `ontology-key`/`ai`/`fuzzy`) and derived keys the current text no
  longer yields are dropped; carried/user properties are never
  displaced by implicit extraction, and a stated property keeps its
  stated provenance so later re-extraction cannot replace it.
  Reproduced pre-fix by sequential per-keystroke autosave of the
  tour sentence ending `role=a`, `need=Re`, `location=Be`,
  `budget=900,1` (implicit never overwrote existing, so the first
  fragment won); post-fix the same sequence ends identical to
  single-shot extraction of the finished text. Regression tests:
  sequential-equals-single-shot, stale-derived drop, carried-wins,
  stated-wins-and-stays (core 1240; first two fail pre-fix).
- Loop+tour+check recaptured + stitch into demo-2026-12-13
  (`01-` 41.1s, `02-` 9.0s, `03-` 35.0s, `04-` 52.0s, demo 50.1s;
  local only), frame-verified: chips `role/service/need/skill =
  React developer`, `location = Berlin`, `budget/price = 900, 1200`;
  explanation quotes the full values. (Budget lines still wrap in
  the narrow popover — the #76 layout artifact, values correct.)
- §1.6 latency re-checked unchanged (14/1/0.7s, seeded n=1);
  §1.7 Gate-3 re-audited, still undecided, nothing started.
  T5 re-verdict on the current cuts remains the gate for motion
  polish and any live second-party segment.

Met in #78 (explanation panel spans the card; layout fix + recapture):
- Generated MatchCard/MatchItem explanation details moved out of
  the toggle column (where `w-full` shrink-wrapped to the longest
  line and overflowed the card, clipping mid-word at the rail in
  every cut since #60) to a full-width block below the header row,
  above the footer — mirroring the hand-built `match/MatchItem`,
  which already placed details this way. Applied at the uisg item
  template plus regeneration-salvaged copies (template + components
  + generated MatchCard/MatchItem; per-copy value rendering —
  `displayValues` vs raw join — preserved); `uisg check` OK on the
  salvaged set. Regression assertion in the generated suites:
  details' parent is the card `ARTICLE` (fails pre-fix).
- Both demo-video capture spines scroll the details into view
  before the explanation hold (the panel now sits below the inline
  matches list, as a rail-scrolling user sees it). Recaptured
  loop+tour+check + stitch into demo-2026-12-13 (local; same
  durations 41.1/9.0/35.0/52.0/50.1s); frames verified: the full
  `How this match works` panel (matches with reasons, budget/
  price between, MISSING location) readable inside the card —
  supersedes the #76 "budget lines clip in the narrow popover"
  artifact, now wrapped with correct values.
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7 Gate-3
  re-audited, still undecided. Decision-1 grep obligation
  re-run (#78): archived seam-strategy resolution
  (`useSeamStrategy`/`useResolvedStrategy`, `resolveStrategy*`)
  still has zero shipped consumers — only its own tests; the
  shipped paths are the distinct `useSurfaceVariant` variant
  selection and ProfileSettings profile config (per the
  `useStrategyResolver` header). Keep/no-op disposition
  unchanged; a named consumer for the archived path, or an
  expiry decision, is still owed at a context/profile turn.

Met in #79 (live second-party coda in the tour; scene + capture):
- Tour scene coda after the matched receipt (spine unchanged
  before it): Publish → `Review this share` → Share with the
  Nostr network → successful (header button becomes
  `Published`); network feed shows a second party's offer
  event (relay-side publish, property tags intent/skill/
  role/location/budget/price); Save forks it (`Note forked
  successfully!`, title `/Fork of/` asserted); back on the
  typed request, Matches lists the fork card (86% in frame).
  All shipped-effect assertions in-scene; console errors [].
  First attempt failed on a real shipped behavior — the
  network sheet stays open over notes after fork, blocking
  navigation (click hung to the 240s test timeout); the
  scene now Esc-closes the sheet (its advertised close,
  asserted hidden) before navigating back.
- Honest scope: the second party publishes relay-side (the
  `network-discover` journey mechanism via
  `ui/test/support/relay.ts`), not from a second browser UI
  in the cut; publish dialog, live feed, fork, and matching
  are shipped UI. A second full browser client remains
  undemonstrated. Cuts: `03-` 53.0s (≤60s T2), `04-` 70.0s;
  **#81 demonstrated it** (second context, shipped Publish
  both sides; `03-` 58.0s, `04-` 75.0s — Met in #81).
  loop/check/stitch-demo unchanged (local only).
- Wart observed and recorded, not staged around: kind-1
  forks are titled "Fork of Untitled" in list and editor
  (`convertEventToNote` sets no title; forkNote template
  falls back to Untitled). Candidate fix (not taken here):
  derive the fork/remote title from the event content's
  first line in `convertEventToNote`. T5 verdict may
  prioritize it. **#80 executed this candidate fix** — see
  Met in #80 below.
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided. T5 re-verdict on the
  current cuts still owed, now including keep/revise/retire
  for the second-party coda.

Met in #80 (fork-title wart from #79; core fix + capture):
- `convertEventToNote` (core `network/nostr/nostr.ts`)
  now derives `title` from the event content's first
  readable line instead of `''`. Titles are not carried on
  the wire (public shares are content-only, sealed shares
  omit the title), so the derivation strips HTML tags
  (editor content is HTML), decodes named entities,
  collapses whitespace, and reduces over-long lines to
  their first sentence (≥20 chars) or a word-boundary
  ellipsis at 80 chars; sealed `share:v1:` envelopes stay
  untitled, as do empty bodies. Short lines stay whole,
  abbreviations included. This single core site fixes all
  three UI fork sites (`useNetwork` ×2, `useNetworkActions`:
  `Fork of ${title || 'Untitled'}` now names the content),
  the simulator agent's `Re: ${note.title}`,
  `NostrNetworkProvider` sync imports, discovery, and
  background matching — matcher scoring reads properties,
  not titles, so match results are unaffected.
- Tests: 6 new core title tests in
  `network/nostr/nostr.test.ts` (5 fail pre-fix; sealed/
  empty pass trivially), core 1246 passed. UI assertions
  strengthened to the derived titles: network-discover
  journeys assert `/^Fork of Garden tools available…/`
  (desktop) and the exact mobile-width title; the tour
  scene asserts `/^Fork of React developer available in
  Berlin\.$/`; UI nostr unit test asserts the derived
  title. Journeys 3/3 retries=0 (network-discover ×2 +
  typed-need).
- Capture: system-tour recaptured 1/1 (53.0s) + stitch
  1/1 (`04-` 70.0s; local only). Frames verified: editor
  header, sidebar entry, and match card now read `Fork of
  React developer available in Berlin.` — no `Fork of
  Untitled` anywhere in the cut.
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 grep re-run: `resolveStrategy*` still has
  zero shipped UI consumers (core self-definitions and
  observability types only); keep/no-op unchanged. T5
  re-verdict on the current cuts still owed, now including
  keep/revise/retire for the second-party coda.

Met in #81 (feed kind-filter defect + second-browser coda; UI fix + scene):
- **Defect found by attempting the planned second-client coda:**
  shipped publishes of property-bearing notes emit
  `KIND_SEMANTIC_NOTE` 35000 (`core/network/nostr/nostr.ts`:
  kind by `properties.length`), and core discovery/sync/
  simulator all subscribe 35000 — but the shipped UI feed
  subscribed `kinds: [1, 31990]` (`useNetwork.ts`, legacy
  `useNetworkData.ts` whose comment even claims 31990 is
  `SEMANTIC_NOTE_KIND`; 31990 appears nowhere else) and
  `useBackgroundMatcher` subscribed `[1]` only. Two genuine
  clients therefore could never discover each other's
  offers/forks in the feed or background matcher; kind-1
  property-less notes (the journey fixtures) masked it, as
  did #79's relay-side injection. New regression journey
  `two-browser-clients.spec.ts` (two browser contexts,
  shipped Publish on client 2 → live feed on client 1 →
  fork → #80 derived title) fails pre-fix at the feed
  assert (`No network notes found`, screenshot-verified)
  and passes post-fix. Fix: all three hooks subscribe
  `[1, SEMANTIC_NOTE_KIND]` (constant imported from core;
  legacy literal site updated identically).
- **Share-review preview wart (frame-found):** the dialog
  rendered `disclosure.body` raw, so editor HTML showed as
  literal `<p>…` tags while the wire sends stripped text
  (`usePublish` `getTextFromHtml` + title line). The modal
  now renders `getTextFromHtml(disclosure.body)`; the
  publish-gate journey asserts the dialog is tag-free.
  Shipped publish already prepends `${title}\n\n`, which
  is why the #80 first-line derivation recovers the
  original fork title exactly (`Fork of React developer
  available in Berlin`, no trailing period — the #80
  period came from the relay-injected plain content).
- **Tour coda upgraded (#81, ahead of T5 verdict like
  #79):** the relay-side injection is replaced by a second
  browser context (own identity/storage, `isolateNetwork`,
  cursor installed) publishing its offer through the
  shipped Publish → Review → Share flow; capture retargets
  (`setPage`) for the segment and cuts back to page 1's
  already-open feed. First attempt failed honestly at the
  feed assert — the defect above — not staged around.
  Holds trimmed 2s to stay in budget: `03-` 58.0s (≤60s
  T2), `04-` 75.0s; console errors [] asserted in-scene
  across both pages. Frames verified: client-2 share
  dialog (tag-free preview), `Publish successful!`, page-1
  feed showing both clients' semantic events, fork title
  in editor/sidebar, 86% match card.
- Verification: UI `tsc`/`typecheck:test` 0; `uisg check`
  CHECK OK; `two-browser-clients` + `publish-gate` pass;
  post-#80/#81 journey batches 22 (desktop network/match
  group incl. golden-path) + 7 (mobile/publish group)
  passed retries=0. No core change (1246 stands); videos
  local only.
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 grep re-run: seam-strategy names appear only
  in `useStrategyResolver`'s header (archived-path note);
  zero shipped consumers; keep/no-op unchanged. T5
  re-verdict on the current cuts still owed, now including
  keep/revise/retire for the second-browser coda.

Met in #82 (background matcher enablement + event priority; UI/config + core fix):
- **Enablement:** `capabilities.network` defaults on only
  in PROD, and its sole consumer is `useBackgroundMatcher`
  — so the matcher was inert in every dev journey while
  shipped prod runs it. The playwright dev-server command
  now sets `VITE_ENABLE_NETWORK=true` (CI preview was
  already PROD-on). Kind-sweep audit completed alongside:
  `useNostrEvents` default, contacts/profiles/chat kinds
  (3/4/0) are correct by protocol; `useMapView` has no own
  subscription (view-context matches); `useNetworkDiscovery`
  delegates to core providers (35000). No other blind spot.
- **Second defect, found by the new journey:** even with
  kinds fixed (#81), the matcher could never fire —
  `convertEventToNote` set `priority: 0.5` and
  `MatchingService.buildResult` multiplies score by offer
  priority, capping every cross-client score at 0.5,
  below the matcher's 0.6 add gate (offline: tour replica
  pair 0.4375 at 0.5 vs 0.875 at neutral 1.0). Authored
  notes default to priority 1 (`notes.ts` createNote), so
  converted notes now carry neutral `priority: 1` (core
  test added; feed relevance scores for event offers
  double to their true values, ordering unchanged).
  Journey `background-semantic-match.spec.ts` (tour-pair
  fixture, distinct kind-35000 offers published until the
  `New match found` toast) fails recorded pre-fix
  (kinds `[1]`; and at priority 0.5 by the score proof),
  passes post-fix. Twin observed, not taken: meshtastic
  provider conversions also use 0.5, but its discovery
  path is engine-only (request-side priority), so no
  consumer halves today — revisit if a MatchingService
  consumer appears there.
- **Full gate re-verified:** journeys+mobile 129 passed /
  0 failed retries=0 in spec-group batches (25+19+27+42+16),
  closing the #71 full-run debt across #77–#82 (extraction
  merge, explanation layout, fork titles, feed kinds,
  dialog strip, matcher enablement). Core 1247, simulator
  82, optimize unchanged (315 at #81), UI tsc +
  typecheck:test 0, `uisg check` CHECK OK.
- **Capture:** tour recaptured 1/1 (58.0s) + stitch 1/1
  (`04-` 75.0s; local) with the matcher live — feed frames
  now show the Suggested matches 86% strip; no toast
  clutter in held frames, console errors [] in-scene.
  This is prod-true behavior (network on in PROD).
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 grep re-run: seam-strategy names only in
  `useStrategyResolver`'s archived-path header; zero
  shipped consumers; keep/no-op unchanged. T5 re-verdict
  on the current cuts still owed.
- **Observed candidate, not taken at #82 (#83-sized):**
  `pnpm lint:fabricated` is permanently red at HEAD —
  `scripts/grep-fabricated-paths.ts` still forbids
  `runCompare`/`compare\.ts` from the era the compare
  command was deleted (0f687347), but it was legitimately
  re-created as registry commands (57fb7204:
  `optimize/src/{uisg,prompts}/commands/compare.ts`), so
  the guard false-positives on live code (6 hits, all in
  optimize). Fix when taken: drop the two stale patterns
  or exclude the live compare homes, keeping the guard
  for the rest of the tree. **#83 executed this candidate** —
  the two generic patterns are replaced by the path-specific
  deleted-home pattern (`subcommands/compare`); see Met in #83.

Met in #83 (fabricated-path guard narrowed; script-only fix):
- `scripts/grep-fabricated-paths.ts`: the two stale generic
  patterns (`runCompare`, `compare\.ts`, added with the guard
  in 0f687347 against the loop compare subcommand deleted in
  c747d2e3) are replaced by one path-specific pattern,
  `subcommands/compare`. The generic names are live again:
  `runCompare` is the exported registry command in
  `optimize/src/{uisg,prompts}/commands/compare.ts` (recreated
  57fb7204) and both registries import it — 6 false-positive
  hits kept the L0 guard in `scripts/verify.ts` permanently
  red at HEAD. The narrowed pattern still catches any
  resurrection of the deleted home in relative or absolute
  form (`./subcommands/compare.js`, `loop/subcommands/compare.ts`).
- Positive controls (temp file, removed after): a
  `subcommands/compare` import fails the guard (exit 1, named
  pattern); `FAKE_` still fails; a bare live `runCompare`
  export passes; clean tree passes exit 0. No shipped src
  changed (script only), so journeys were not re-run — the
  #82 journeys+mobile 129-passed gate stands.
- Verification: `pnpm lint:fabricated` exit 0; `pnpm uisg check`
  CHECK OK; `analyze --strict` 0; core 1247; optimize 315
  (+4 skipped); UI tsc + `typecheck:test` 0; latency
  unchanged (14/1/0.7s).
- #82 meshtastic twin re-audited, disposition unchanged:
  `priority: 0.5` in `mapToNote` is deliberate weighting
  (node notes 0.1; `DEFAULT_MESHTASTIC_PRIORITY` 0.1), its
  discovery path is engine-only/request-side, and every
  shipped `MatchingService` offer consumer derives offers via
  `convertEventToNote` (neutral priority 1 post-#82) — no
  consumer halves a meshtastic offer today; revisit only if
  a MatchingService consumer appears there.
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7 Gate-3
  re-audited, still undecided, nothing started. Decision-1
  grep re-run: seam-strategy names only in
  `useStrategyResolver`'s archived-path header; zero shipped
  UI consumers; keep/no-op unchanged. T5 re-verdict on the
  current cuts still owed; no video created.

Met in #84 (lint:schemas restored; core schema enum + lint delegation):
- **`pnpm lint:schemas` was permanently red** (found by
  auditing the verify-adjacent lanes beyond the gate
  baseline coda). Two root causes, both schema-vs-source
  drift: (1) `seamDefinitionSchema`'s role enum
  (`core/src/schemas/seamDefinition.ts`) listed 8 roles and
  rejected `render` — the role of the shipped `render-0`
  seam — while every other source includes it: the same
  file's `SeamDefinition.role: SeamRole` (via
  `core/src/ui/strategy.ts`), the seam data
  (`core/src/constants/seams.ts` `render-0`), and
  `optimize/src/uisg/constants.ts`. Fix: `render` added to
  the enum; regression tests in new
  `core/src/schemas/seamDefinition.test.ts` (render-0
  fixture accepted, unknown role rejected; both fail
  pre-fix by the recorded lint output). (2) The lint
  recomputed the case-manifest hash with `shortSha256`,
  which is a 32-bit Java hash (`sha256Sync`,
  `core/src/utils/hashing.ts` — not SHA256, 8 hex chars),
  while the generator (`core/src/eval/caseManifest.ts`)
  hashes with real SHA256 (16 chars): the check could
  never match (lint computed `67f0014f`-style java hash vs
  stored `5c04630b7ba636f6`; core `verifyManifest()` and an
  independent recompute both validate the on-disk manifest,
  so no manifest change was needed). Fix: the lint now
  delegates to core `verifyManifest()` (single source of
  truth) instead of recomputing with the wrong hash.
- Verification: `pnpm lint:schemas` exit 0 (all three
  sections valid; event-payload warnings remain); core
  1249 (2 new); `pnpm uisg check` CHECK OK. Optimize/UI
  suites not re-run (no code in those packages changed).
- **Observed candidate, not taken (#85-sized):**
  `shortSha256` itself is misnamed — a 32-bit Java hash
  exported as SHA256 (`hashing.ts:15-40`), pinned at 8
  chars by `common.test.ts` (`expect(hash.length).toBe(8)`).
  Live consumers: seam-definitions hash
  (`scripts/generate-definitions.ts:146`, stored `21539e64`
  — generator and lint agree there, both java), suggestion
  IDs (`sugg-`/`gen-` in `core/src/suggestions/note/*`),
  `computeContentHash` (`canonicalize.ts`). Fixing its
  semantics = real SHA256 + regenerate seam-definitions +
  update pinned tests + audit any persisted `sugg-` IDs.
  #84 takes the surgical alternative only: stop using it
  where real SHA256 is required. **#88 executed this
  candidate** in rename-only form — see Met in #88.
- **Observed candidates, not taken (red lanes from the #84
  audit):** `pnpm optimize:check` crashes at import —
  `scripts/check-optimize-locators.mjs:7` named-imports
  `glob` from CJS glob v13 (default-import interop exits 0,
  "No forbidden locator patterns"; S-sized). **#85 executed
  this candidate** — see Met in #85.
  `pnpm lint:tone` red — generated `Toast`/`UnifiedSelector`
  use `text-white` ×1 vs baseline 0 (`check:ui` /
  `optimize:ci` lanes; template-vs-baseline decision owed).
  **#87 executed this candidate** — token fix at the
  template, not a baseline blessing; see Met in #87.
  `verify-param-visibility` red at check 3 — asserts
  `resolveStrategyWithMeta` in `useStrategyResolver.tsx`,
  stale vs the decision-1 archival (shipped path is
  `useSurfaceVariant` per the hook header); it is a
  `verify.ts` L1 step, so aligning its check to the
  shipped path is the CI-lane fix (decision-1-adjacent).
  **#86 executed this candidate** — see Met in #86.
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 grep re-run: seam-strategy names only in
  `useStrategyResolver`'s archived-path header; zero
  shipped UI consumers; keep/no-op unchanged. T5
  re-verdict on the current cuts still owed; no video
  created.

Met in #85 (`optimize:check` glob crash; script-only fix):
- **Root cause was deeper than CJS interop:**
  `scripts/check-optimize-locators.mjs` imported `glob`,
  which the root package does not declare (only
  `optimize/package.json` ^13.0.6 does); resolution
  succeeded locally only via `$HOME/node_modules/glob`
  (parent home), so a fresh CI checkout would fail
  `ERR_MODULE_NOT_FOUND` and Node 26 fails the CJS named
  import with `SyntaxError` before any scan. Fix: drop the
  `glob` import entirely — `collectTsFiles` walks with
  `node:fs` (`node:` specifiers), skipping `node_modules`
  directories. Coverage vs the proven glob run: `optimize/`
  glob covered 806 `.ts` (incl. 79 vendored `node_modules`
  files now skipped, 360 `dist` declarations retained);
  `ui/test/optimize/` 49 `.ts` unchanged. Vendored-code
  scanning was the only coverage dropped.
- Positive controls (planted, removed after): a CSS-class
  `locator('.foo')` in `optimize/src/` fails exit 1; a
  planted `page.accessibility.snapshot()` in
  `ui/test/optimize/` fails exit 1; clean tree exits 0.
- Verification: `pnpm optimize:check` exit 0; `pnpm uisg
  check` CHECK OK; `lint:schemas` + `lint:fabricated`
  exit 0 re-run. Package suites not re-run (script only;
  #84 counts stand: core 1249, optimize 315, UI tsc 0).
- Remaining candidates from #84 unchanged: `shortSha256`
  misnomer (audit-sized), `lint:tone` generated
  `text-white`, param-visibility stale check (CI-lane).
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 grep re-run: seam-strategy names only in
  `useStrategyResolver`'s archived-path header; zero
  shipped UI consumers; keep/no-op unchanged. T5
  re-verdict on the current cuts still owed; no video
  created.

Met in #86 (param-visibility aligned to shipped paths; script-only):
- `scripts/verify-param-visibility.ts` check 3 asserted
  the archived seam-strategy API inside the shipped UI
  hook: `resolveStrategyWithMeta` (absent since the #49
  §1.3 / decision-1 archival — `useSeamStrategy`/
  `useResolvedStrategy` archived, zero shipped consumers,
  hook header records `useSurfaceVariant` as the shipped
  variant path). Its first sub-check passed vacuously:
  `ResolvedStrategy` matched the header comment's
  `useResolvedStrategy` mention, not a return type. As a
  `scripts/verify.ts` L1 step this kept the CI verify
  lane red after the #83/#84/#85 gate fixes.
- Fix: check 3 now asserts the shipped reality — UI hook
  exports `useSurfaceVariant`; core `ProfileRegistry.base`
  exposes `resolveStrategyWithMeta`; core
  `resolutionStrategy` builds `resolvedParams` from
  `getDefaultProps`. Check 4 adds the shipped UI
  param-flow suite (`paramFlow.test.tsx`, 7 tests: core
  resolution → `isAdding` reaches `PropertyEditor`, whose
  shipped prop flow is `TiptapEditor`/`EditorManager`
  direct props) beside the core precedence tests
  (`resolvedParams` from `getDefaultProps`, precedence
  test :316). Aligning the script to the archival is not
  a consumer resurrection: decision-1 disposition
  (keep/no-op; named consumer or expiry still owed at a
  context/profile turn) is unchanged.
- Positive control: renaming the `useSurfaceVariant`
  export fails check 3 exit 1 (hook restored via
  `git checkout`, untouched in this commit). Script exit
  0 with all 4 checks green on the clean tree.
- Verification: script exit 0; `pnpm uisg check` CHECK
  OK; `lint:fabricated` + `lint:schemas` +
  `optimize:check` exit 0 re-run; latency unchanged
  (14/1/0.7s). Script-only change; package suites stand
  at #84 counts (core precedence + UI param-flow re-run
  inside check 4).
- Remaining candidates from #84 unchanged: `shortSha256`
  misnomer (audit-sized) and `lint:tone` generated
  `text-white` (now the last recorded red lane).
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 grep re-run: seam-strategy names only in
  `useStrategyResolver`'s archived-path header; zero
  shipped UI consumers; keep/no-op unchanged. T5
  re-verdict on the current cuts still owed; no video
  created.

Met in #87 (tone avatar tokenized at template; uisg template + copies):
- **Root cause:** the item avatar chip used literal
  `text-white` (`justify-center text-white text-xs
  font-medium` + theme `t.surface`) in 31 files — 29
  generated items from `optimize/src/uisg/templates/item.ts`
  plus the hand-built `MatchItem`/`MatchCard` — against a
  shrink-only per-file baseline (121 literals). The
  alternatives were blessing +30 via `lint:tone --update`
  (drift, not a deliberate design change) or using the
  existing app token: `--app-text-on-accent: #fff`
  (`ui/src/styles/theme.css`) is already the canonical
  shipped pairing with `bg-[var(--app-accent)]` in hand
  components (SkipLink, Toggle, BaseModal, …). Token fix
  taken.
- **Change:** `text-white` →
  `text-[var(--app-text-on-accent)]` in the item template,
  the `compose.ts` Avatar renderer (same accent-avatar
  pattern; its output would reintroduce the literal),
  hand `MatchItem`/`MatchCard`, and all 29 generated items
  (identical literal, asserted exactly once per file
  before replacing). Tone baseline refreshed via
  `--update`: diff is exactly one removed line (hand
  `MatchCard` 1→0); literals 151→120. Other baselined
  literal sites (Avatar, blue buttons, neutral scales)
  untouched — the 120 baseline remains recorded debt,
  shrink-only.
- Verification: `pnpm lint:tone` exit 0;
  `pnpm check:ui` exit 0 (type/tone/layers lints, UI tsc
  + `typecheck:test`, its journeys subset 27 passed);
  `pnpm uisg check` CHECK OK + `analyze --strict` 0
  (template/copy consistency preserved); optimize 315
  (+4 skipped); generated+hand MatchCard/MatchItem suites
  25 passed (3 files); UI tsc 0. Core not re-run (no core
  change; 1249 stands); full journeys+mobile gate not
  re-run (class-only change; check:ui subset passed).
- Remaining candidate from #84 unchanged: `shortSha256`
  misnomer (audit-sized) — now the only recorded open
  candidate besides the blocked table.
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 grep re-run: seam-strategy names only in
  `useStrategyResolver`'s archived-path header; zero
  shipped UI consumers; keep/no-op unchanged. T5
  re-verdict on the current cuts still owed; no video
  created.

Met in #88 (`shortContentHash` rename; behavior-preserving):
- **Audit:** `sha256Sync` was a duplicate of `hashString`
  (identical multiply-by-31 loop; `sha256Sync(s)` ==
  `hashString(s)` hex on every sample incl. empty/unicode/
  5000-char) mislabelled as SHA256, and `shortSha256` was
  its `.slice(0,16)` — always 8 chars. Consumers are all
  internal: `computeContentHash` (`canonicalize.ts`,
  test-only consumers), suggestion IDs (`sugg-`/`gen-` in
  `suggestions/note/{orchestrator,rules,counterfactual,
  sources/{fulfillment,llm,related}}`), seam-definitions
  hash (`scripts/generate-definitions.ts` + the
  `lint:schemas` seam section; `strategyLoader` freshness
  is structural only and does not recompute). The
  integrity-grade need already has a real home: async
  `sha256()` and the manifest's own SHA256 (`caseManifest`,
  delegated since #84). No persisted `sugg-` references
  exist in `ui/src`.
- **Fix (rename-only, zero value change):**
  `shortContentHash` added on the single `hashString`
  loop with honest JSDoc (32-bit fingerprint, not
  cryptographic; persisted-contract values);
  `sha256Sync`/`shortSha256` kept as `@deprecated`
  aliases delegating to it (public via `./utils/common`
  barrel in both node/browser entries — no API break).
  All internal consumers migrated (canonicalize,
  6 suggestion files, generate-definitions, lint-schemas
  seam check). Tests renamed 1:1 in `common.test.ts`
  (length-8 assertion kept, now against `hashString` hex)
  plus alias-equivalence.
- **Golden proof:** pre/post values identical (`''` →
  `00000000`, `test` → `00364492`, `hello world` →
  `6aefe2c4`, unicode, 5000-char); aliases equal the new
  name on all samples; `lint:schemas` exit 0 proves the
  committed seam hash `21539e64` still validates in situ
  under the new name (no regeneration, no `.json` churn).
- Verification: core 1249 passed; core build exit 0; UI
  tsc 0 against rebuilt dist; `pnpm uisg check` CHECK OK;
  latency unchanged (14/1/0.7s). Optimize suite not
  re-run (no optimize code changed; 315 stands).
- No recorded engineering candidates remain open beyond
  the blocked-on table (the #84 candidate list is now
  fully executed: #84 schemas except this item, #85
  optimize:check, #86 param-visibility, #87 lint:tone,
  #88 this rename). Alias removal is a recorded future
  API-cleanup candidate, not taken here (public barrel).
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 grep re-run: seam-strategy names only in
  `useStrategyResolver`'s archived-path header; zero
  shipped UI consumers; keep/no-op unchanged. T5
  re-verdict on the current cuts still owed; no video
  created.

Met in #89 (manifest hash stable + idempotent writes; core fix):
- **Defect found by auditing the remaining verify lanes**
  (`uisg check --compile`, `optimize:validate`,
  `eval:verify-manifest`, `taxonomy:coverage`,
  `perf:budget` all exit 0): the case-manifest hash in
  `core/src/eval/caseManifest.ts` covered `generatedAt`,
  so regeneration always produced a new hash — and
  `pnpm verify` L1 runs `eval:match` (= manifest
  generate + write), dirtying `data/eval/cases/manifest.json`
  on every run with only `generatedAt`+`hash` churn. The
  committed manifest was self-consistent, never stable.
- **Fix:** hash input (`manifestHashInput`: version +
  counts + id-sorted cases) excludes `generatedAt` at
  generation and verification; `writeManifest` skips the
  rewrite when content and stored hash are both current
  (the hash-equality clause matters for the algorithm
  transition itself — first attempt preserved the stale
  old-algorithm file and failed its own verify, caught
  and corrected). Committed manifest regenerated once:
  `generatedAt` + hash `5c04630b…` → `4844d8b53ad262c4`,
  cases byte-identical (164 cases). Note the two write
  paths read different code copies (`scripts/update-case-manifest`
  via src, optimize eval via core dist) — core rebuilt so
  both run the new logic.
- **Positive/negative controls:** second
  `eval:update-manifest` and `eval:match` runs are
  byte-identical (idempotent); tampered case id fails
  `verifyManifest`; `generatedAt`-only change passes.
  Regression tests in new `core/src/eval/caseManifest.test.ts`:
  hash stable across regenerations, generated hash equals
  committed manifest (drift guard).
- Verification: core 1251 (2 new); optimize 315
  (+4 skipped, dist rebuilt); `eval:verify-manifest` +
  `lint:schemas` exit 0; `pnpm uisg check` CHECK OK;
  latency unchanged (14/1/0.7s). UI untouched.
- **Observed candidate, not taken (#90-sized):**
  `perf:budget` vacuous browser pass —
  `optimize/src/cli/commands/perfBudget.ts:139-148` sets
  `pass: tti > 0 ? tti <= budget : true` (same for INP),
  so a failed/skipped browser measurement reports
  `Actual: 0 ms ✅` and `overallPass` true; `verify.ts`
  L3 runs it without a preview server, so CI TTI/INP
  budgets never actually gate. Fix when taken: report
  skipped distinctly from passed (null actual, SKIPPED
  row) instead of a fabricated 0 ms pass.
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 grep re-run: seam-strategy names only in
  `useStrategyResolver`'s archived-path header; zero
  shipped UI consumers; keep/no-op unchanged. T5
  re-verdict on the current cuts still owed; no video
  created.

Met in #90 (perf:budget reports skipped distinctly; optimize fix):
- **Defect executed from the #89 candidate:** in
  `optimize/src/cli/commands/perfBudget.ts` the browser leg
  defaulted `tti`/`inp` to 0 and reported
  `pass: tti > 0 ? tti <= budget : true`, so an explicit skip
  or a failed browser run printed `Actual: 0 ms ✅` and
  `overallPass` true. Reproduced pre-fix: default run with no
  preview on :4173 failed the browser leg (connection
  refused) yet exited 0 with fabricated 0 ms passes.
- **Fix:** results are now
  `{ budget, actual, status: 'pass' | 'fail' | 'skipped' }`
  (the boolean `pass` field is replaced); skipped legs carry
  `actual: null` and render a `⏭️ … Actual: SKIPPED` row.
  Browser metrics are `null` both on `--skip-browser` and on
  a failed measurement; JSON additionally lists
  `skipped: string[]` and `overallPass` is true iff no
  *measured* result failed, so the exit code still gates on
  measured failures only (an explicitly requested skip must
  not make the command unusable). Two same-pattern defects
  fixed with it: the execute signature read
  `args.skipbrowser`, which never matches the CLI parser's
  camelCase `skipBrowser`, so `--skip-browser` silently still
  attempted the browser; and `measureBundleSize` returned 0
  when the build/assets/main chunk were missing, reporting a
  vacuous `0 KB` pass — it now returns `null` (skipped).
- **Positive/negative controls:** `--skip-browser` (text +
  JSON) reports TTI/INP SKIPPED/null with `skipped: [tti,
  inp]`, attempts no browser, exit 0; default run without a
  preview likewise SKIPPED/null (was `0 ms ✅` exit 0);
  `--bundle-budget 1` measured-failure control fails exit 1;
  against a real local vite preview on :4173 the measured
  path reports numeric TTI/INP, `status: pass`,
  `skipped: []`. Regression tests in new
  `optimize/src/cli/commands/perfBudget.test.ts` (measured
  pass/fail thresholds, skipped null actual, overall pass
  excluding skipped, failures still failing overall).
- Verification: optimize 319 (4 new; +4 skipped), optimize
  build exit 0; `pnpm uisg check` CHECK OK;
  `lint:schemas` + `lint:fabricated` + `optimize:check` +
  param-visibility exit 0; latency unchanged (14/1/0.7s).
  Core/UI untouched, #89 counts stand.
- **Observed candidate, not taken (#91-sized):** TTI/INP
  still never *gate* in `pnpm verify` — `scripts/verify.ts`
  L3 runs `pnpm optimize perf:budget` with no preview
  server, so both legs now honestly report SKIPPED there
  instead of passing vacuously. Worse, the INP leg observes
  PerformanceEventTiming for 5s while simulating no input
  (the "Simulate some interactions" comment does nothing),
  so even measured INP is always 0 — confirmed in the #90
  preview control (`inp: 0, status: pass`). Fix when taken:
  give the verify perf lane a preview lifecycle on :4173 and
  dispatch real interactions (click/focus/key) inside the
  INP window before reading it.
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 keep/no-op unchanged (no shipped consumer).
  T5 re-verdict on the current cuts still owed; no video
  created.

Met in #91 (verify perf lane gates TTI/INP; optimize + scripts fix):
- **Defect executed from the #90 candidate:** `pnpm verify`
  L3 ran `pnpm optimize perf:budget` with no preview server,
  so TTI/INP reported SKIPPED in the one lane meant to gate
  them; and the INP leg observed events for 5s while
  dispatching no input, so measured INP was always 0.
- **Preview lifecycle:** new `scripts/perfBudgetLane.ts`
  (`runPerfBudgetWithPreview`, called from
  `scripts/verify.ts` in place of the bare `run(...)`):
  probes :4173 and reuses a server already serving there
  (playwright `reuseExistingServer` convention); otherwise
  spawns vite preview directly via
  `ui/node_modules/vite/bin/vite.js`, waits for HTTP 200
  (30s, failing fast if the child exits early), runs
  `perf:budget`, and stops the server in `finally` — the
  lane catches `execSync` failure itself because `run()`
  exits the process, which would bypass `finally` and leak
  the server. Missing `ui/dist/index.html` triggers a UI
  build first; missing vite binary fails with an install
  hint.
- **INP measurement:** the leg now waits for `[data-ready]`
  (boot-queue interference measured 228 ms pre-wait), then
  arms a double-rAF paint timer per interaction and
  dispatches real trusted Playwright input (click
  320,240; Tab; click 640,360), reporting the max
  input-to-next-paint. The first implementation kept the
  PerformanceObserver ('event') design with interactions
  dispatched inside the window; probing showed headless
  Chrome intermittently (~1 in 4 launches, both observer
  forms, visible+focused page, both interaction batches)
  generates no EventTiming entries for CDP input at all,
  and when entries do appear the legacy
  `processingStart-start+duration` formula inflated a
  queued trailing mouseover to ~190-228 ms — bimodal
  0/~200 ms is unusable as a gate, hence the direct
  paint-timed measurement of the same interactions.
  (Throwaway probes deleted after use.)
- **Controls (lane run directly via a throwaway tsx
  runner importing the lane module):** clean state —
  lane spawns preview, TTI/INP numeric, pass, port free
  after; reuse — lane against a manually started preview
  logs `Reusing…`, passes, and leaves that server serving;
  missing dist — `ui/dist` moved aside, lane builds the
  UI (`building it for the perf preview…`), measured pass
  (INP 91.9 ms), teardown clean, fresh dist left in place;
  failure teardown exercised when measured INP exceeded
  budget during development — lane exited 1 and the port
  was free; gating — `perf:budget --inp-budget 1` fails
  exit 1 at measured INP ~90 ms. Measured INP across runs
  83–124 ms (budget 200), TTI 27–76 ms (budget 2500).
- Verification: optimize 319 stands (no new unit tests —
  the change is browser/script behaviour, controlled live
  above); optimize build (tsc) exit 0; esbuild parse of
  `scripts/verify.ts` + `scripts/perfBudgetLane.ts` OK;
  `pnpm uisg check` CHECK OK; `lint:schemas` +
  `lint:fabricated` + `optimize:check` + param-visibility
  exit 0; latency unchanged (14/1/0.7s). Full
  `pnpm verify` not run (hours-long lanes unchanged except
  the perf lane, which was run directly); the L3 perf lane
  will exercise this path assembly-side on the next full
  verify.
- **Observed candidate, not taken (#92-sized):** the lane
  builds the UI only when `ui/dist` is missing, so a
  source-only change followed by `pnpm verify` measures
  TTI/INP/bundle against a stale dist. Fix when taken:
  always build in the lane (or when any ui/core source is
  newer than the dist stamp).
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 keep/no-op unchanged. T5 re-verdict on the
  current cuts still owed; no video created.

Met in #92 (perf lane always builds a fresh dist; scripts fix):
- **Defect executed from the #91 candidate:** the lane
  built the UI only when `ui/dist/index.html` was missing,
  so any source-only change followed by `pnpm verify`
  measured TTI/INP/bundle against whatever dist happened
  to be on disk.
- **Fix:** `scripts/perfBudgetLane.ts` now always runs
  `pnpm --filter @notention/ui build` before probing/
  spawning the preview (log line updated; the existsSync
  dist check is gone). Always-build was chosen over the
  recorded stamp alternative: mtime/stamp schemes miss
  deletions (a deleted source file leaves no mtime trace
  but stays in the stale dist) and add a state file to
  keep in sync, while the build costs ~1 min inside a
  verify whose other lanes run for hours. Reuse mode is
  unaffected semantically: vite preview serves dist from
  disk per request, so rebuilding under an already-running
  preview still measures the fresh build (proven below).
- **Controls (lane run directly, throwaway tsx runner):**
  stale-dist — sentinel comment planted in
  `ui/dist/index.html`, lane exits 0, sentinel gone,
  dist mtime advanced, TTI 33.1 ms / INP 96.6 ms measured
  pass, port free after (80 s wall incl. build); reuse —
  same sentinel planted with a manually started preview
  serving :4173, lane logs the build then `Reusing…`,
  passes (TTI 56.4 ms / INP 89.9 ms), sentinel gone, and
  the manual server still serves afterwards (stopped via
  its listening pid from `ss`).
- Verification: script-only change — `pnpm uisg check`
  CHECK OK; `lint:schemas` + `lint:fabricated` +
  `optimize:check` + param-visibility exit 0; esbuild
  parse of the lane OK; `perf:budget --skip-browser`
  still SKIPPED exit 0; latency unchanged (14/1/0.7s).
  Package suites not re-run (#91 counts stand: optimize
  319, core 1251). Full `pnpm verify` not run (the lane
  itself was run directly, as at #91).
- **Observed candidate, not taken (#93-sized):** every UI
  build rewrites the tracked `ui/bundle-analysis.html`
  (rollup visualizer is unconditional at
  `ui/vite.config.ts:407-412`; observed 1-line churn per
  build at #91/#92, restored after each control) — with
  #92 the lane now does this on every `pnpm verify`, so
  verify leaves the tree dirty. Fix when taken: untrack +
  gitignore the file, or gate the visualizer behind an
  env opt-in.
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 keep/no-op unchanged. T5 re-verdict on the
  current cuts still owed; no video created.

Met in #93 (bundle visualizer opt-in; report untracked):
- **Defect executed from the #92 candidate:** every UI
  build rewrote the tracked `ui/bundle-analysis.html`
  (1.38 MB rollup-visualizer report, unconditional at
  `ui/vite.config.ts:407-412` since P3.12), so each
  `pnpm verify` (always-build lane since #92) and each
  manual build left a 1-line churn diff in the tree.
  Nothing in the repo reads the committed copy (grep:
  only the vite config filename and frozen TODO44/TODO49
  prose).
- **Fix (both recorded options):** the visualizer is now
  gated behind `ANALYZE_BUNDLE` (truthiness, mirroring the
  existing `process.env.STORYBOOK` plugin gate in the same
  config), and the report is untracked
  (`git rm --cached`, file kept regenerable on disk) +
  gitignored in the UI section of `.gitignore`. Plain
  builds no longer pay the visualizer's gzip/brotli report
  pass either: measured 28 s plain vs 49 s with
  `ANALYZE_BUNDLE=1` on this machine.
- **Controls:** record deleted, plain
  `pnpm --filter @notention/ui build` exits 0 and does
  not recreate the file (status clean); `ANALYZE_BUNDLE=1`
  build regenerates it (1,380,288 bytes) with
  `git check-ignore -v` confirming the ignore rule and
  status still clean; perf-lane regression run passes
  (TTI 75.7 ms / INP 103.6 ms) and does not recreate the
  file — the #92 always-build lane no longer dirties the
  tree.
- Verification: UI `tsc --noEmit` 0; `pnpm uisg check`
  CHECK OK; `lint:schemas` + `lint:fabricated` +
  `optimize:check` + param-visibility exit 0; latency
  unchanged (14/1/0.7s). Package suites not re-run
  (vite config + gitignore only; #92 counts stand).
- **Observed candidate, not taken (#94-sized):** the
  `tti` perf leg is a load proxy wearing a TTI name —
  it reports navigation `domInteractive − fetchStart`
  (measured 27–76 ms across #91–#93 runs) against a
  2500 ms "TTI" budget, so it cannot gate anything
  meaningful. Fix when taken: measure a real
  time-to-interactive/readiness number (navigationStart
  to `[data-ready]` paint, or longest-task-to-idle) and
  budget that, or rename the metric to what it is and
  rebudget honestly.
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 keep/no-op unchanged. T5 re-verdict on the
  current cuts still owed; no video created.

Met in #94 (TTI measures ready-paint readiness; optimize fix):
- **Defect executed from the #93 candidate:** the `tti`
  leg reported navigation `domInteractive − fetchStart`
  against a 2500 ms budget — measured 27–76 ms across the
  #91–#93 runs, so it could never gate anything.
- **Fix:** TTI is now navigation-start to the shipped
  `[data-ready]` app shell painted. An init script polls
  for the marker at 10 ms from document start and records
  `performance.now()` after a double-rAF; the leg waits
  for that stamp. Probing found a MutationObserver (and a
  DOMContentLoaded listener) never fired for the boot
  render while polling saw the marker deterministically
  (probe rounds deleted after use; ready-paint 406–463 ms
  over 5 fresh launches vs domInteractive 27–45 ms).
  Default budget tightened 2500 → 1500 ms (option help
  updated): ~2.3× headroom over the worst integrated run
  (652 ms; 635 ms on the post-build lane run), so it
  catches multi-fold readiness regressions without
  chasing noise. If the marker/recorder never fires, the
  leg times out and reports SKIPPED — never a fabricated
  number.
- **Controls:** direct `perf:budget` x3 vs a preview —
  TTI 418/467/652 ms pass at 1500, INP 97–107 ms;
  `--tti-budget 100` fails exit 1 at 434 ms measured;
  `--skip-browser` still SKIPPED exit 0; lane regression
  (fresh build + spawned preview) passes at TTI 635 ms
  with the port freed after.
- Verification: optimize 319 stands (no new unit tests —
  browser path controlled live, as at #91); optimize
  build (tsc) exit 0; `pnpm uisg check` CHECK OK;
  `lint:schemas` + `lint:fabricated` + `optimize:check` +
  param-visibility exit 0; latency unchanged (14/1/0.7s).
- **Observed candidate, not taken (#95-sized):** full
  `pnpm verify` still has not been run end-to-end since
  the perf-lane changes (#91–#94 were each controlled at
  lane level only, the #71-style full-run debt). Next
  assembly opportunity should run it once so L0–L3 incl.
  the matrix/decide lanes and the perf lane pass together
  in one invocation.
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 keep/no-op unchanged. T5 re-verdict on the
  current cuts still owed; no video created.

Met in #95 (lazy editor bundle split; steady-state INP; ui + optimize):
- **Profiled first, per user direction to optimize rather
  than only re-measure:** on a fresh prod preview the app
  boots to the empty state; the perf lane's (640,360)
  interaction is the `empty-state-primary-cta` button.
  First click (creates a note, mounts the editor) cost
  113 ms paint-timed with a 107 ms longtask; repeat clicks
  cost 7–30 ms. A CDP CPU profile of that first click
  showed tiptap mount (`createView`/`updateStateInner`,
  EditorManager) dominating busy time — inherent editor
  mount cost, reasonable at ~100 ms, not a defect to
  micro-fix inside tiptap. The structural win is that
  tiptap (1.02 MB raw) was parsed/executed on *every*
  boot, including empty-state first paint.
- **Fix:** `NotesView` now loads `EditorManager` via a
  state-based dynamic import on first note selection
  (`editor-loading` fallback meanwhile; type-only
  `ComponentProps<typeof import(...)>` keeps the props
  contract without a runtime edge). `React.lazy`+Suspense
  was tried first and rejected: dev and prod both threw
  a concurrent-render error on every first open
  (prod: React #520 pageerror, recovered by sync root
  re-render; baseline static import: no error — verified
  by A/B probe). The manual import mounts cleanly with
  no pageerror in dev and prod probes. Perf lane INP:
  the CTA click is now unmeasured setup (wait for
  `.ProseMirror`), so the measured interactions gate
  steady-state responsiveness; `note-context-pane` was
  rejected as the wait target (absent on a brand-new
  empty note in the static baseline too — pre-existing).
- **Byte proof (exact, unlike timings on this busy
  system):** `vendor-tiptap` no longer appears in
  `ui/dist/index.html` modulepreloads; initial JS raw
  7.78 → 6.51 MB (−16%; tiptap 1.02 MB + EditorManager
  chunk 245 KB now load on first note open); main chunk
  2.22 → 1.97 MB raw, perf bundle leg 424.0 → 375.7 KB
  gz. Timing on this machine is directional only (user
  caveat): lane TTI 530 ms sits inside the pre-change
  noisy 418–652 ms range — no TTI speed claim; lane INP
  30.8 ms reflects steady-state methodology (repeat
  clicks probed at 7–30 ms), not a 3× app speedup.
- Verification: UI `tsc --noEmit` + `typecheck:test` 0;
  App.test 1 passed; capture-and-edit journey solo 1/1
  exit 0 (combined capture+golden: 12 passed, wrapper
  exit 1 unexplained — solo rerun clean, recorded not
  hidden); optimize 319 stands (+4 skipped), build exit
  0; prod lane measured pass (above) with port freed;
  `pnpm uisg check` CHECK OK; lint trio +
  param-visibility exit 0; latency unchanged (14/1/0.7s).
  Mid-verification the /tmp tmpfs filled (ENOSPC killed
  one lane run); regenerable caches freed, rerun clean.
- **Observed candidate, not taken (#96-sized):**
  `vendor-other` (1.52 MB raw: leaflet, react-big-calendar,
  @google/genai, dompurify, tippy.js, localforage,
  iconv-lite) is still in the initial preload via the
  lumped manualChunks entry. Fix when taken: split the
  feature-specific deps (map/calendar/genai) behind the
  lazy surfaces that use them and prove the preload drop
  in bytes. (The #94 full-`pnpm verify` candidate is
  displaced by this user-directed optimization and
  remains owed at the next assembly opportunity.)
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 keep/no-op unchanged. T5 re-verdict on the
  current cuts still owed; no video created.

Met in #96 (feature deps out of initial preload; ui fix):
- **Defect executed from the #95 candidate:** the lumped
  `vendor-other` manual chunk (1.52 MB: leaflet,
  react-big-calendar, @google/genai, tippy.js,
  localforage, dompurify, iconv-lite, xmlchars) sat in
  `index.html` modulepreloads even though leaflet/
  calendar/genai/tippy are reached only from lazy
  surfaces — localforage (initial, via workspaceStorage)
  held the chunk open and everything else rode along.
  Reachability audit: leaflet ← MapView/MapPickerModal/
  useMapView (+ CSS in index.tsx); calendar ←
  TimelineView only; genai ← RemoteProvider only
  (constructed in its constructor, reached at boot via
  index.tsx → ai/init); tippy ← editor subtree (+ CSS
  in index.tsx); dompurify/iconv-lite/xmlchars ← no
  ui/core source at all (dead manual-chunk listings).
- **Fix:** MapView/TimelineView lazy-load in NotesView
  via a shared `useLazyComponent` hook (the #95 manual
  pattern, now also used for EditorManager; fallback
  testids map-loading/timeline-loading); RemoteProvider
  defers the genai SDK to first use (`ensureClient()`
  dynamic import, type-only class import, guards moved
  from `client` null-checks to `isAvailable` with the
  same 'AI Provider not configured' error); vite
  manualChunks loses vendor-leaflet/calendar/genai/
  tippy/other/tiptap entirely. The manual-chunk route
  was tried first and failed twice: Rollup parked
  shared CJS helpers (main imports only
  `requireReactDom` from vendor-tiptap) in feature
  chunks, dragging each back into preloads — unlisted,
  feature code chunks with its lazy graph and shared
  helpers stay in initial chunks where they belong.
- **Byte proof:** preloads are now exactly vendor-utils
  (60 KB) + vendor-core (2.48 MB) + vendor-router
  (80 KB) + vendor-nostr (88 KB) + vendor-mesh (386 KB)
  + main (1.96 MB) ≈ 5.05 MB raw initial JS, from
  7.78 MB pre-#95 (−35%; −1.46 MB this item). Lazy now:
  EditorManager 1.31 MB, genai (`web-*`) 692 KB,
  leaflet 387 KB, TimelineView+calendar 369 KB.
  `vendor-other` collapsed to a 234-byte facade before
  removal (localforage landed in main/vendor-core).
  Lane bundle leg 371.9 KB gz (was 375.7 at #95).
  Timings directional only on this busy system
  (TTI 570 ms within the #94 noisy range; INP 30.3 ms
  steady-state as at #95) — no speed claims from them.
- Verification: UI `tsc --noEmit` 0; capture-and-edit +
  mobile-map journeys 2 passed exit 0; prod chunk probe
  dynamically imports TimelineView/leaflet/genai/
  EditorManager chunks clean with no pageerror (no
  timeline journey exists — probe covers that path);
  useGardener test 2 passed; optimize 319 stands;
  `pnpm uisg check` CHECK OK; lint trio +
  param-visibility exit 0; latency unchanged (14/1/0.7s).
  Full `pnpm verify` still not run since #91 (owed, per
  #94/#95 notes).
- **Observed candidate, not taken (#97-sized):**
  `vendor-mesh` (386 KB) is still preloaded although its
  sole importer is a settings section
  (NetworkManagementSection) — same shared-helper chunk
  poisoning, now inside a kept manual chunk. Fix when
  taken: drop the `vendor-mesh` manual chunk so meshtastic
  chunks with the settings graph, and re-audit preloads
  (vendor-nostr is legitimately initial: publish/chat/
  network hooks are boot-path functionality).
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 keep/no-op unchanged. T5 re-verdict on the
  current cuts still owed; no video created.

Met in #97 (Gemini via AI SDK, vendor SDK removed; ui fix):
- **Direction (user):** no Gemini-specific SDK should be
  needed given the general multi-provider LM library
  already in the tree — `agent` depends on Vercel AI SDK
  (`ai` 4.3.19 + `@ai-sdk/openai` 1.3.24, its
  `LlmPropertyExtractor` uses `generateObject`/`openai()`).
- **Fix:** `RemoteProvider` now builds its model with
  `createOpenAI({apiKey, baseURL}).chat('gemini-1.5-flash')`
  against Gemini's OpenAI-compatible endpoint
  (`https://generativelanguage.googleapis.com/v1beta/openai/`)
  and calls `generateText({model, prompt})` — same
  redaction, same trimmed-text return, same
  'AI Provider not configured' rejection when no key is
  available (guards now on `isAvailable`). The #96
  first-use deferral is preserved: both SDK modules are
  dynamically imported in `ensureModel`/`generateCompletion`
  (type-only `LanguageModel` import), so nothing AI-SDK
  enters the initial preload. `@google/genai` is removed
  from `ui/package.json` (pnpm prunes 24 packages; the
  add was reconciled manually after a server restart
  interrupted `pnpm add` between lockfile and manifest
  writes — manifest now pins the same exact versions as
  the lockfile/agent). Grep: zero `@google/genai`
  references in src, manifest, and lockfile.
- **Controls:** new `ui/src/tests/services/ai/RemoteProvider.test.ts`
  (fetch stub at the platform boundary, no network):
  asserts POST to `.../v1beta/openai/chat/completions`
  with `model: 'gemini-1.5-flash'`, the redaction-disabled
  prompt verbatim, `Authorization: Bearer <key>`, and a
  trimmed `'hello'` reply; no-key construction rejects
  'AI Provider not configured' with zero fetch calls.
  Prod build: AI SDK lands in one lazy 382 KB raw /
  ~92 KB gz chunk (was the 692 KB genai `web-*` chunk),
  absent from index.html preloads; capture-and-edit
  journey (boot `initializeAI` path) passes; lane passes
  measured (TTI 382 ms / INP 30.8 ms directional, bundle
  372.1 KB gz). UI settings copy still says Gemini —
  accurate, the model/endpoint are unchanged; only the
  transport library changed.
- Verification: RemoteProvider tests 2 passed +
  useGardener 2 passed; UI `tsc --noEmit` 0;
  `pnpm uisg check` CHECK OK; lint trio +
  param-visibility exit 0; latency unchanged (14/1/0.7s).
  Optimize/core/agent suites not re-run (ui only).
- **Observed candidate, not taken (#98-sized, carried
  from #96):** `vendor-mesh` (386 KB) still preloads
  although its sole importer is a settings section —
  drop that manual chunk so meshtastic chunks with the
  settings graph. (Full `pnpm verify` also still owed
  since #91.)
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 keep/no-op unchanged. T5 re-verdict on the
  current cuts still owed; no video created.

Met in #98 (mesh SDK deferred to first connect; vendor-mesh
chunk dropped; ui fix):
- **Defect executed from the #96/#97 candidate:** `vendor-mesh`
  (385,702 B) sat in initial preloads although its sole
  importer is a settings section. Reachability re-audit: the
  SDK's only use is `MeshDevice`/`TransportWebSerial` in the
  async WebSerial branch of `handleConnect`
  (`NetworkManagementSection.tsx`); `SettingsView` is
  statically imported by `MainView.tsx:10`, so dropping the
  manual chunk alone would have moved the SDK into the main
  graph, not out of initial JS — the candidate's fix is only
  real with a dynamic-import boundary (the #96 lesson).
- **Fix:** `handleConnect` now dynamically imports
  `@meshtastic/core` + `@meshtastic/transport-web-serial`
  (`Promise.all`) in the WebSerial branch; import/connect
  failures surface via the existing try/catch 'Connection
  failed' toast. Server-proxy path untouched (no SDK). The
  `vendor-mesh` manual chunk is removed from
  `ui/vite.config.ts` (comment updated, #98). No other
  shipped behaviour changes.
- **Byte proof:** initial raw JS 5,054,941 → 4,669,445 B
  (−385,496 B, −7.6%; main grew only +206 B of import glue).
  Preloads re-audited: exactly vendor-utils (60 KB) +
  vendor-core (2.49 MB) + vendor-router (80 KB) +
  vendor-nostr (88 KB) + main (1.96 MB); vendor-nostr is
  legitimately initial (boot-path publish/chat/network
  hooks). Mesh code now loads as lazy chunks (380,533 B +
  5,658 B) on first connect. Honest scope: the SW precache
  still lists those lazy chunks (88 entries), as it does
  every lazy chunk (EditorManager etc.) — the gate measured
  since #95 is the HTML modulepreload set, definition
  unchanged. Timings directional only (TTI 326 ms / INP
  29.8 ms steady-state on this busy system); no speed claim.
- Verification: UI `tsc --noEmit` 0; `typecheck:test` 0;
  plain prod build clean; prod-preview Chromium probe
  imports both lazy mesh chunks clean (`MeshDevice`,
  `TransportWebSerial` exports present, 0 pageerrors,
  `[data-ready]` reached — probe script throwaway, not
  committed); capture-and-edit journey 1 passed exit 0;
  direct `perf:budget` against a preview passes measured
  (bundle 372.2 KB gz); `pnpm uisg check` CHECK OK; lint
  trio (schemas/fabricated/optimize:check) + tone +
  param-visibility exit 0; latency unchanged (14/1/0.7s).
  Optimize/core/agent suites not re-run (ui only; counts
  stand). Full `pnpm verify` still not run since #91 (owed).
- **Observed candidate, not taken (#99-sized):** the
  `SettingsView` graph (~5.9k lines: network/data/profile/
  sync/etc. sections + tabs) is still statically imported
  (`MainView.tsx:10`) and shipped inside main (settings
  strings verified in the main chunk) although settings is
  an on-demand view. Fix when taken: `React.lazy` it in
  `MainView` (Suspense pattern already at `MainView.tsx:82`)
  and re-prove the embedded help-topic mount
  (`MainView.tsx:68`, settings topics mount it under the
  help overlay) plus the settings journeys. Size unmeasured
  until taken — no byte claim recorded here.
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 keep/no-op unchanged. T5 re-verdict on the
  current cuts still owed; no video created.

Met in #99 (SettingsView lazy; executor target wait; ui+core):
- **Defect executed from the #98 candidate:** the
  `SettingsView` graph (19 tab/section modules, ~5.9k lines
  incl. `OntologyView`/`SkillManagementView`) was statically
  imported by `MainView.tsx:10` — sole importer, two render
  sites (settings view; embedded help-topic underlay).
  Settings strings verified in the main chunk pre-fix.
- **UI fix:** `SettingsView` is `React.lazy` in `MainView`
  with one shared `settingsFallback` Suspense spinner at
  both sites. First attempt warmed the chunk at
  settings-topic start and still failed 9 settings-topic
  journey tests: the executor's arrival clicks outrun the
  dev-server chunk transform. The chunk is now warmed on
  help entry (`activeView === 'help'` effect), before any
  topic is picked — settings-topic subset then passes 13/13.
- **Defect found by that attempt (pre-existing, fixed in
  core):** `StepExecutor` resolved each action/validation
  target with a single lookup and reported 'Element not
  found' if absent; the walk advanced anyway, silently
  losing the click. Ablation at HEAD (change stashed):
  `connect-network` passed solo (lazy settings caused its
  #99 failures), but `chat-basics` failed solo too — a
  pre-existing #95 regression untested since #82: step 3's
  `tab-chat` click no-ops while the lazy editor mounts the
  context tabs (failure snapshot: "Next" tab selected, no
  chat tab). Fix: actions/validations now poll for target
  *existence* (50 ms interval, `actionTargetTimeoutMs`
  context override, default 10 s, 0 = single lookup);
  click polls for primary *or* declared fallback, then the
  unchanged #39 visibility/fallback logic applies. New core
  tests: late fill target + late click primary succeed
  (both fail pre-fix by construction of the stubs); the two
  absent-target tests pin timeout 0. Core 1253 tests.
- **Byte proof:** initial raw JS 4,669,445 → 4,327,181 B
  (−342,264 B); main 1,955,767 → 1,613,503 B; settings code
  in lazy chunks (329,973 B + 13,305 B), none preloaded, no
  settings strings left in main; bundle leg 372.2 → 315.7 KB
  gz. SW precache (93 entries) still lists lazy chunks, same
  honest scope as #98. Timings directional (TTI 447 ms /
  INP 30.4 ms steady-state on this busy system).
- Verification: core 1253 tests; UI `tsc --noEmit` 0 +
  `typecheck:test` 0; guided+completion + settings-task +
  settings-wizard journeys 46 passed retries=0 (one
  invocation; settings-topic subset 13/13; chat-basics +
  encrypted-chat solo 2/2 post-fix, both failed at HEAD);
  prod-preview probe mounts `#/settings/network` (panel +
  'Network providers' visible, 0 pageerrors; throwaway
  script, not committed); `perf:budget` measured pass;
  `pnpm uisg check` CHECK OK; lint trio + tone +
  param-visibility exit 0; latency unchanged (14/1/0.7s).
  Optimize/agent suites not re-run (core+ui only). Full
  `pnpm verify` still not run since #91 (owed).
- **Observed candidate, not taken (#100-sized):** the
  `HelpView` graph (`HelpSystemWrapper` + sidebar/executor
  UI) is still statically imported by `MainView`
  (help strings verified in main) although help is off by
  default (#57) and the view renders only under
  `#/help`. Fix when taken: lazy-load `HelpView` only —
  `HelpDisabledNotice` (the default-off path) stays static
  in `MainView`; the #99 executor wait now covers the
  arrival race on the lazy mount. Size unmeasured until
  taken. (Full `pnpm verify` also still owed since #91.)
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 keep/no-op unchanged. T5 re-verdict on the
  current cuts still owed; no video created.

Met in #100 (HelpView lazy; notice split static; ui fix):
- **Defect executed from the #99 candidate:** the `HelpView`
  graph (`HelpSystemWrapper` + sidebar/executor UI) was
  statically imported by `MainView` through the module it
  shared with `HelpDisabledNotice` — so the off-by-default
  help system shipped in main (help strings verified in
  main) although it renders only under `#/help` with help
  enabled.
- **Fix:** `HelpDisabledNotice` moved to its own static
  module (`views/HelpDisabledNotice.tsx`, sole importer
  `MainView`); `HelpView` is `React.lazy` in `MainView`
  behind the shared `lazyFallback` spinner (renamed from
  `settingsFallback`, now three sites). `HelpView`'s inner
  Suspense kept. A static import of the notice from the old
  shared module would have kept the graph initial — the
  split is what makes the deferral real (cf. #98).
- **Byte proof:** initial raw JS 4,327,181 → 4,234,380 B
  (−92,801 B, exactly the main delta); help graph in a lazy
  `HelpView` chunk (94,111 B, not preloaded); main retains
  only the overlay div's `help-overlay` testid and the
  static notice strings. Bundle leg 315.7 → 301.6 KB gz.
  SW precache lists lazy chunks as before (#98 scope).
  Timings directional (TTI 355 ms / INP 31.7 ms).
- Verification: UI `tsc --noEmit` 0; `typecheck:test` 0;
  guided+completion journeys 42 passed retries=0 serially
  (`--workers=1`). Honest gate history: the first
  default-parallel run collapsed (3 passed in 30.5m) under
  box load ~4.6 from other tenants — failure snapshots
  showed the mounted overlay with an empty topic sidebar
  (TopicLoader fetch starved past expect timeouts), and
  solo `chat-basics` passed in 9.7s with the lazy split;
  the serial rerun is the recorded proof, at the cost of
  wall time (5.0m). Prod probe: `HelpView` chunk imports
  clean (minified exports), `#/help` disabled notice
  visible, 0 pageerrors (throwaway script, not committed).
  `perf:budget` measured pass; `pnpm uisg check` CHECK OK;
  lint trio + tone + param-visibility exit 0; latency
  unchanged (14/1/0.7s). Core/optimize/agent suites not
  re-run (ui only). Full `pnpm verify` still not run
  since #91 (owed).
- **User direction received during #100 (executed next as
  #101):** prefer the smallest model that works (older
  equipment), and Gemini only as a user-selected option
  with no preference over other models. Audit found three
  preference paths: Gemini registers at priority 0
  (`init.ts`), `useGardener` enables remote unless WebLLM
  is selected, and `useAutoTagging` constructs
  `RemoteAIProvider` directly whenever a key exists; the
  WebLLM default model is also the 3B catalogue entry
  although a 1B entry exists. (Full `pnpm verify` also
  still owed since #91.)
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 keep/no-op unchanged. T5 re-verdict on the
  current cuts still owed; no video created.

Met in #101 (smallest-model preference; Gemini opt-in only; ui):
- **Direction (user):** whenever possible use a smaller
  model if it will work (older equipment); do not use
  Gemini except as a user option, and give it no preference
  above other models in the multi-provider router.
- **Defects found by audit:** priorities were Gemini 0 /
  WebLLM 1 / heuristic 3 (`init.ts`); `useGardener` enabled
  remote whenever the provider was not `'webllm'` (so unset
  and wizard-'local' users with a saved key got Gemini
  first); `useAutoTagging` constructed `RemoteAIProvider`
  directly on any available key, bypassing selection; the
  WebLLM default was the 3B catalogue entry in four places
  (catalogue order, init signature + default, provider
  constructor, settings fallback), and AITab displayed
  `'remote'` when unset while its JSX branch keyed off the
  raw setting.
- **Fix:** catalogue reordered smallest-first with
  `DEFAULT_WEBLLM_MODEL_ID` (Llama-3.2-1B) as the single
  default source; priorities now WebLLM 0 / Gemini 1 /
  heuristic 2 (heuristic stays last resort, preserving the
  #65 LM-over-heuristic path; router empty-result semantics
  unchanged and recorded here, not redesigned). New
  `resolveAIProvider` in `models.ts` maps stored settings
  to `'remote'` only for explicit remote selection (legacy
  wizard values `'gemini'`/`'openai'` count as remote);
  `useGardener` (remote enablement), `useAutoTagging`
  (direct construction), `AITab` (selection display, JSX
  branch, model fallback; stale ~2GB weights copy dropped)
  and the EditorManager magic toast all resolve through it.
  Honest scope: selection still gates registration sets —
  explicit remote selection registers Gemini without
  WebLLM (the user's chosen service), unset/local registers
  the local path with no Gemini even if a key is saved; the
  priority reorder governs both-registered calls
  (`initializeAI` defaults/other callers). WebLLM still
  requires `capabilities.llm === 'browser'` (unchanged).
- Verification: UI `tsc --noEmit` 0; `typecheck:test` 0;
  targeted vitest — new `models.test` (catalogue order +
  resolution mapping), new `init.test` (Gemini priority 1
  below local-model rank, heuristic 2; no Gemini when
  remote disabled; fetch stubbed, no network), AITab (+1
  unset-default test: local branch + 1B default + no key
  input), RemoteProvider, useGardener — 13 passed
  (EditorManager file skipped as before); capture-and-edit
  journey 1 passed (boot init path); prod build clean
  (initial raw 4,234,706 B; bundle 301.7 KB gz; TTI 302 ms
  / INP 30.2 ms directional); `pnpm uisg check` CHECK OK;
  lint trio + tone + param-visibility exit 0; latency
  unchanged (14/1/0.7s). Core/optimize/agent suites not
  re-run (ui only). Full `pnpm verify` still not run
  since #91 (owed).
- **Observed candidate, not taken (#102-sized):** a
  localhost llama.cpp provider in the shipped UI (0.8B GGUF
  on disk; optimize tooling already defaults to it via
  `llamaCppProvider`) — measure first with the existing
  canary/perf lane (`LLAMA_MODEL_PATH`, zero code change)
  for real p50/p95 + extraction accuracy, then add the
  provider as an opt-in if viable. (Full `pnpm verify`
  also still owed since #91.)
- §1.6 latency re-checked unchanged (14/1/0.7s); §1.7
  Gate-3 re-audited, still undecided, nothing started.
  Decision-1 keep/no-op unchanged. T5 re-verdict on the
  current cuts still owed; no video created.

Remaining:

Blocked-on summary (#66 — owner matters; no row below is an
engineering task that can be started now):

| Item | Blocked on | Next action | Exit |
|---|---|---|---|
| §1.6 latency baseline | human real-user sessions (probe path unblocked #60) | §1.6 checklist per user (run → export → `import-journal` → `loop latency`) | n>1 distribution before any baseline claim |
| §1.7 Gate-3 items | Gate-3 decision (none recorded at #101) | record the decision here first | decided scope, then scoped work |
| §1.8 T5 re-verdict | user watching the current demo-2026-12-13 cuts | record dated verdict + pacing/caption notes in T5 | verdict recorded before motion polish |
| §1.8 live second-party segment | T5 verdict on the #81 second-browser coda (executed ahead of verdict, additive after the climax like T4 #61/#79) | record dated verdict in T5: keep / revise / retire the coda | verdict recorded before motion polish |
| Decision-5 layout-fixed residual | a layout change (accepted #52/#55) | revisit only with layout work | control reachable in a 390px journey |
| Decision-1 resolver keep | a funded shipped consumer | grep obligation at context/profile continuations | named consumer + journey, or expiry decision |

- Latency baseline claimed only with a real distribution (§1.6;
  instrument join proven #50, external sessions still owed —
  the §1.6 probe path is unblocked by the #60 prod-boot fix).
- Gate-3 items stay unstarted (§1.7, re-audited #50, #53, #61, #66, #71, #77, #78, #79, #80, #81, #82, #83, #84, #85, #86, #87, #88, #89, #90, #91, #92, #93, #94, #95, #96, #97, #98, #99, #100, #101).
- Demo-video review loop (§1.8 T5): #63 verdict recorded and
  rebuild executed; #77 recaptured the full set into
  demo-2026-12-13 (fragment chips fixed at the core); #78
  recaptured again after the explanation-panel layout fix
  (panel now full-width in-card, frame-verified); #79
  extended the tour with the second-party coda (53s) and
  re-stitched (`04-` 70s); #81 upgraded the coda to a
  genuine second browser client (58s/75s). User
  re-verdict (pacing/caption notes with date) on the current
  cuts still owed here before motion polish.
  A live second-party publish is now demonstrated in the
  tour coda (#79: UI publish → relay-side second-party offer
  in the live feed → fork → local match, frame-verified);
  **#81 upgraded the coda to a genuine second browser client**
  publishing through the shipped UI (own context/identity;
  feed → fork → match frame-verified), closing the
  second-full-browser-client gap.
  Draft viewing files exist on disk, uncommitted, per
  #56 direction.
- Free-text extraction defect (observed #63, FIXED #64): the
  fuzzy stage matched ontology *descriptions* (`batteryLife`
  contains `Budget` via a description mentioning budget/hours),
  computed its confidence threshold but never applied it, and
  turned exact key words in prose (`remote welcome`) into
  properties. Fixed in core (#64): description-substring scoring
  removed from `FuzzyMatcher`, `minScore` threaded through
  `OntologyService.getFuzzyMatches`, fuzzy stages now apply the
  0.8 threshold, strip punctuation, and fire only on variant
  spellings (exact keys belong to the ontology-key stage);
  regression tests added (core 1223). Deterministic multi-key
  role extraction (`role`/`service`/`skill` contains the same
  phrase) is by design and unchanged. A live-typed-request demo
  path may be re-attempted when video is next requested.
  **#65 follow-up (user direction: the LM and Editor methods are
  the priority, ahead of the fuzzy heuristic):** LM — router align
  schema now accepts `between` (previously repaired to `is`,
  destroying ranges), both provider prompts carry the operator +
  verbatim-grounding lines, proposal source spans are
  case-insensitive with no key fallback; Editor — autosave no
  longer auto-applies fuzzy guesses (proposal-only now), and
  Magic-queued suggestions render a real review strip in the
  editor (they were queued into a context nothing read).
- `pnpm uisg check` green on a fresh tree after every batch.

Met criteria are not reopened (TODO47 §4: typecheck:test,
relatedTopics, templates insertion, chat identity, mobile
coverage, storybook-static, stacking #47, seed race #46);
Gate-3/Tier history lives in TODO46 §6 and TODO48.
