# Notention — TODO49: Remaining work, reprioritized by usability (successor to TODO47)

**Created:** 2026-12-11 (continuation #48).
**This file is the single current plan.** TODO47 is frozen as the
historical record (continuations #38–#47, §1–§6); do not append to
it. TODO48 remains the preserved Development Opportunity Catalog
(untouched). TODO46/TODO45 remain frozen earlier history.

**Status (#49–#51, 2026-12-11):** §1.1–§1.5 executed (#49, records
below). §1.6 instrument join executed (#50); its exit still needs
real-user sessions, which no engineering here can manufacture.
§1.7 re-audited (#50): still Gate-3-blocked, nothing started.
#51 recorded nine grilling design decisions (below); implementation
deferred by decision. Nothing else is open.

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
assertions, `typecheck:test` 0, latency unchanged.

## Design decisions from grilling (recorded #51; implementation deferred)

Interactive design review after #50. Decisions below are recorded
only — no code changed in #51. Implementation caveats noted
per item; each item lands with its own gate when implemented.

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
#50: `pnpm loop latency` still 14 events / 1 sample / p50 0.7s).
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
**Next action (human/external):** a real user runs shipped flows,
exports via DataTab, merges with `pnpm loop import-journal`, and
`pnpm loop latency` reports n > 1 across sessions.

### 1.7 Gate-3-blocked carried items — do not start (re-audited #50)

Unchanged from TODO47 §1.8 / TODO46 §3.10–§3.11: P2.3
skeleton-fallback production import, TODO41 waiver accelerants,
864-note corpus fixture, README2 Tier 0–3 kernel gaps (catalogue
in TODO48; graph-only modelling allowed, kernel work is not).
**#50 re-audit:** the §3.11 Tier audit (#24) already recorded
every gap with an owner section and deliberately did not fill
graph nodes blind — re-checked, that disposition still holds:
P2.3 waits on Gate-3 input (§3.1), waivers/corpus are human
Gate-3 decisions, and modelling nodes without a consumer would
recreate the dead-path problem archived in §1.3. Nothing started;
revisit only when Gate 3 is decided.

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

## Acceptance criteria

Met in #49:
- ES help reachable as decided (§1.1 exit met by journey).
- Mobile tours show their effects (§1.2 exit met by journey).
- Profile-resolver path archived (§1.3, UI path; grep = 0).
- `nostrService` methods dispositioned (§1.4), executed.
- `autoAdvance` flags dispositioned (§1.5), executed.

Remaining:
- Latency baseline claimed only with a real distribution (§1.6;
  instrument join proven #50, external sessions still owed).
- Gate-3 items stay unstarted (§1.7, re-audited #50).
- `pnpm uisg check` green on a fresh tree after every batch.

Met criteria are not reopened (TODO47 §4: typecheck:test,
relatedTopics, templates insertion, chat identity, mobile
coverage, storybook-static, stacking #47, seed race #46);
Gate-3/Tier history lives in TODO46 §6 and TODO48.
