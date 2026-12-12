# Notention — TODO49: Remaining work, reprioritized by usability (successor to TODO47)

**Created:** 2026-12-11 (continuation #48).
**This file is the single current plan.** TODO47 is frozen as the
historical record (continuations #38–#47, §1–§6); do not append to
it. TODO48 remains the preserved Development Opportunity Catalog
(untouched). TODO46/TODO45 remain frozen earlier history.

**Status (#49–#58, 2026-12-11/12):** §1.1–§1.5 executed (#49,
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
its iteration track is in §1.8 (T1–T5). Only §1.6 (external sessions), §1.7 (Gate 3), and §1.8 (demo
video) remain open.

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
with the Topic system off by default.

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
#50, #53: `pnpm loop latency` still 14 events / 1 sample / p50 0.7s
on 2026-12-12 — no real-user journal has been merged since).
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

### 1.7 Gate-3-blocked carried items — do not start (re-audited #50, #53)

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
is decided.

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
4. **Capture quality is slideshow-grade.** Both pipelines use 3fps
   screenshot loops: no cursor, no smooth motion. Size M.
   **Exit:** tour re-rendered with smooth motion and a visible
   pointer (native recording or equivalent), ≥20s, ≤~5MB.
5. **Videos are not deliverable from the repo.** `**/*.mp4` is
   gitignored and #56 directs not committing videos; drafts exist
   only on this disk (current accepted state for viewing). Size S.
   **Exit:** delivery path explicitly agreed and recorded (local
   files, or a tracked-mp4 exception with size budget) — never
   force-added silently.
6. **Simulator movies stale/truncated** (folded into item 1 exit):
   `movies/Golden Path-2026-10-30*` are 14s + 1.75s + 1.75s and
   predate the current system. **Exit:** at least one current
   movie-mode recording replaces them.

**System-tour iteration track (primary video track, user-approved
#58):** `system-tour.mp4` is the draft to keep improving;
`guided-tour.mp4` is superseded and `community-sim.mp4` stays a
stopgap until T4.

- **T1 Permanent scene (S):** reinstate the deleted draft scene
  as a permanent `@capture` scene in the demo-video/showcase
  project (code committed, video not). Exit: scene passes capture
  on the current tree and regenerates an equivalent system-tour
  clip into a date-stamped evidence dir (item 3).
- **T2 Coverage (M):** current cut skips create-from-scratch,
  network feed/chat, and map/timeline. Add segments only where
  the shipped flow works via real clicks, asserting shipped
  effects in the scene (status/timeline/title, as the loop scene
  does). Exit: at least create-from-scratch plus one of
  chat/feed or map/timeline in the cut, total still ≤~60s.
- **T3 Motion (M, = item 4 scoped here first):** smooth motion +
  visible pointer. Exit per item 4.
- **T4 Community-sim segment (S after item 1):** once item 1's
  exit is met (a formed match visible), append a sim segment to
  the system tour and retire the dashboard-only draft. Exit:
  stitched tour shows a match forming in the community sim.
- **T5 Review loop (S):** user watches each draft; pacing/caption
  notes recorded here with date + verdict before any polish.
  Deprioritize pixel polish until T1/T2 land.

## Verification commands (current at #49; counts in gate baseline)

```sh
pnpm uisg check                                # the gate (0 findings)
pnpm uisg analyze --strict                     # must agree with check
pnpm --filter @notention/optimize test         # 315 tests (+4 skipped)
pnpm --filter @notention/core test             # 1217 tests
pnpm --filter @notention/ui test               # batched UI suites
pnpm --filter @notention/ui exec tsc --noEmit  # UI typecheck 0
pnpm --filter @notention/ui typecheck:test     # exit 0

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

Remaining:
- Latency baseline claimed only with a real distribution (§1.6;
  instrument join proven #50, external sessions still owed).
- Gate-3 items stay unstarted (§1.7, re-audited #50, #53).
- Demo-video readiness (§1.8, added #56): simulator movie-mode
  hang, production boot crash (I6/TODO.17), permanent tour/loop
  capture scenes, capture quality, video delivery path. Draft
  viewing files exist on disk, uncommitted, per #56 direction.
  System tour is the primary iteration track (T1–T5, #58).
- `pnpm uisg check` green on a fresh tree after every batch.

Met criteria are not reopened (TODO47 §4: typecheck:test,
relatedTopics, templates insertion, chat identity, mobile
coverage, storybook-static, stacking #47, seed race #46);
Gate-3/Tier history lives in TODO46 §6 and TODO48.
