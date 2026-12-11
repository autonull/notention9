# Notention — TODO47: Remaining work, clarified (successor to TODO46)

**Created:** 2026-12-10 (continuation #38 reorganization, post-#37).

**Successor (2026-12-11, continuation #48): TODO49.md is the single
current plan.** Remaining work is reprioritized there by usability
(ES guided-help wiring and mobile tour visibility first;
profile-resolver and `nostrService` decide-or-archive; latency
baseline and Gate-3 unchanged). This file is frozen as the
historical record (§1–§6, continuations #38–#47); do not append
continuations here — new work lands in TODO49. `TODO48.md` (the
preserved Development Opportunity Catalog) is untouched.

**This file was the single current plan.** (The previous file of this
name — the Development Opportunity Catalog, commit `578e63a7` — is
preserved verbatim as `TODO48.md`; see §1.8.) TODO46 is frozen as the
historical record: audit findings (§1), continuations #19–#37 (§2–§2t),
decided items (§3.1–§3.9 done-markers), Gate-3 dispositions (§3.10),
Tier coverage table (§3.11), open-decision history (§4), acceptance
history (§6). Do not append continuations to TODO46 — new work lands
here. TODO45 remains the older historical record, as before.

**Gate baseline (verified 2026-12-11, #47):**
`pnpm uisg check` CHECK OK (0 findings, sync 0, seeded regressions
9/9, dead modules 0, variant audit OK, variants export current);
`analyze --strict` 0; optimize 315 tests (+4 skipped); core 1213
tests; UI tsc 0; `typecheck:test` 0 errors (2 pre-existing errors
in the help specs found + fixed #45 — reproduced on a clean tree;
the #44 "0 errors" header line was stale); UI batched suites pass;
help-guided-actions + completion direct 37/37 retries=0 (incl.
repeat-each checks #42; templates tippy hideOnClick flake fixed
#40); help-system-completion matrix 1/1
(`matrix_00MXJGNCBYOI2MG7NQGT` — matrix runs all 6 tests in the
completion file incl. variant-selection #42); theme-matrix audit
10/10; audit project full sweep 28/28 + showcase 48/48 (#43);
desktop journeys sweep serial 68 pass / 1 skipped (keyboard
conditional) / 0 fail retries=0 + mobile 16/16 (#45); combined
journeys+mobile single invocation 122 tests: 121 pass / 1 skipped /
0 fail retries=0 (#47 — §6 item 5 stacking fixed: help overlay
compacts to a top bar on <640px while a modal is open, so modal
actions and tour Continue stay simultaneously reachable; §6
item 7 seed-settings race fix stands from #46);
`pnpm loop latency` 14 events, n=1 p50 0.7s unchanged #47
(seeded tour session — instrument proof, not a baseline;
§5 #39–#47).

**Efficiency rules (carried from TODO46):**
1. Reuse existing journeys/commands; extend specs with env-gated
   assertions instead of new harnesses (TODO41 change control: no
   new recorder/harness before Gate 3 without waiver — Gate 3 is
   blocked per TODO41).
2. Graph-only modelling is allowed (P4 rule); building gated
   surfaces/kernels is not.
3. An item is done only at its gate command/artifact. No evidence
   theatre.
4. New journey tests: assert shipped effects (testids, aria, formats)
   and step numbers by regex, not exact totals or step copy (#37
   brittleness rule).
5. `pnpm uisg check` green after every batch.

---

## 1. Remaining work (dependency order; size + exit gate per item)

### 1.1 typecheck:test hygiene — fix-or-delete per file (S–M) **[done #38: exit 0; see §5]**

`pnpm --filter @notention/ui typecheck:test` fails: 45 errors, 18
files (re-enumerated #38). The `stateMatrix.spec.ts` parse blocker
was deleted in #36, so the signal is now file-level. Two batches:

**Batch A — live files, fix types (no behavior change):**

| File | Errors | Cause (from tsc output) | Fix sketch |
|---|---|---|---|
| `test/support/bundleReporter.ts` | 6 | `@playwright/test` exports no `FullResult`/`Reporter`/`TestCase`/`TestResult` types in this version; `exactOptionalPropertyTypes` on `location` | Import reporter types from the reporter's own module path; make `location` optional-typed consistently |
| `test/optimize/support/journeyTest.ts` | 5 | `Window.__OPTIMIZE_RUN_ID__` undeclared; `exactOptionalPropertyTypes` on `dimensions`; possibly-undefined object | `declare global` Window augmentation (shared with replay); narrow/guard |
| `test/optimize/replay.journey.ts` | 5 | Same Window declaration; implicit `any` runId; `SemanticState` vs `{}` state; number/string comparison | Same augmentation; type runId; align state type with `SemanticState` |
| `test/playwright.config.ts` | 4 | `defineConfig` overload mismatches | Minimal restructure/cast at the mismatched project entries; keep runtime config identical |
| `test/support/seed.ts` | 2 | `Promise` resolve called with 0 args, expected 1 | `new Promise<void>(...)` |
| `test/fixtures/workspace.ts` | 1 | `exactOptionalPropertyTypes` vs fixture's optional keys | Omit undefined-valued keys in `defaultSettings()` — **careful: every seed consumes this**; run full guided spec after |
| `test/journeys/next-steps.spec.ts`, `next-steps.mobile.spec.ts`, `next-steps-a11y.spec.ts` | 1 each | `Note` imported from fixtures, which declares it locally but does not re-export | Re-export the type from `fixtures/workspace.ts` (or import from core types) |
| `test/audit/space.spec.ts`, `test/audit/task-first.spec.ts` | 1 each | `string \| undefined` passed as `string` | Guard + non-null assertion at the read site |
| `test/profileRegistry/profileRegistry.browser.spec.ts` | 1 | Implicit `any` parameter | Annotate |

**Batch B — audit first, then fix or delete (record the call per file):**

| File | Errors | Audit question |
|---|---|---|
| `test/uisg/template.spec.ts` | 5 | Uses an `axeBuilder` fixture that does not exist on Playwright test args. Which project (if any) runs it? If none: delete. If intended live: fix the fixture wiring |
| `test/help/captions.spec.ts` | 5 | `string \| undefined` args throughout; help-video-captions journey was retired in #31 (no captions metadata ships). Live or dead? |
| `test/audit/theme-matrix.spec.ts` | 1 | Imports `THEMES`, no longer exported from `config/uiSurfaces`; §3.7 already recorded this audit emits nothing. Delete, or remap to the current theme source with a producer |
| `test/showcase/gallery.scene.ts` (3), `next-steps.scene.ts` (1), `suggestions.scene.ts` (1) | 5 | Showcase harness: still consumed? `next-steps`/`suggestions` also import unexported `Note` from fixtures |

**Exit:** `pnpm --filter @notention/ui typecheck:test` exits 0;
live suites (guided 20/20, completion, UI batched) green; every
deletion recorded in the continuation entry with its importer-grep
evidence (precedent: #36 stateMatrix deletion). No `@ts-nocheck`
blankets without a recorded reason.

### 1.2 Dangling `relatedTopics` cleanup (XS) **[done #38: zero dangling vs EN catalog, test-enforced; see §5]**

Six untouched topics reference topic ids that do not exist
(audit #37; the rewritten topics were fixed, these were not):

| Topic | Dangling refs |
|---|---|
| `use-map` | `add-location-to-note`, `timeline-view`, `geolocation-basics`, `map-layers` |
| `use-timeline` | `add-date-property`, `map-view`, `recurring-dates`, `calendar-integration` |
| `keyboard-shortcuts-reference` | `command-palette`, `help-system-overview` |
| `property-types-reference` | `ontology-basics` |
| `search-basics` | `command-palette` |
| `templates` | `command-palette` |

Per ref: retarget to the nearest existing topic (`use-map` ↔
`use-timeline`, searches → `search-basics`/`keyboard-shortcuts-reference`)
or strip. Topics live in two identical copies (`core/src/help/topics/`
+ `ui/public/topics/en/`) — edit both, or fix the copy path if one
is generated.
**Exit:** zero dangling refs (grep audit script in the continuation
entry) + a core help validation test asserting
`relatedTopics ⊆ topic ids` so refs cannot dangle again; core tests
green.

### 1.3 Executor contenteditable typing → templates slash-insertion (M) **[done #38: execCommand fill + slash Enter performable; see §5]**

Templates topic: slash-insertion of a saved template into the note
editor is still prose — StepExecutor `fill` sets `.value` via the
prototype setter, which does not exist on TipTap's contenteditable
ProseMirror surface (#35/#36 record).

Audit/spike first: inspect the shipped editor DOM, then pick the
smallest reliable mechanism (e.g. focus + `document.execCommand('insertText')`
in Chromium, dispatched `InputEvent`, or per-character key events) —
weigh deprecation risk explicitly in the spike note. Extend
StepExecutor (new `type` action or contenteditable-aware `fill`)
with core unit tests in `StepExecutor.test.ts`.
**Exit:** core tests cover the contenteditable path; templates
topic's slash step becomes action + validation; guided test
performs the insertion and asserts the editor content contains the
template text (effect assertion, regex step numbers).

### 1.4 Identity seed path → chat identified-user steps (M) **[done #38: in-page seed identity; add-contact/send actions; see §5]**

Chat topics (chat-basics, encrypted-chat) teach up to the identity
gate; add-contact/send steps stay prose because seeded tours have
no keypair and no seed path exists (#36).

Design constraint: **no private-key material in fixtures or seed
defaults.** Preferred shape: seed generates a keypair in-page at
seed time (browser-side, deterministic assertions on format/UI
state only) and injects it into settings before app load.
Delivery to relays is out of scope (tests isolate the network);
exit is shipped *local UI state*.
**Exit:** chat identified-user steps are actions; journey(s) assert
contact/message UI state under the seeded identity; no key material
committed (grep-verifiable).

### 1.5 Mobile guided-tour coverage (S–M) **[done #38: 3 topics green at 390px; one gap recorded; extended #42: 9 topics green — all 7 settings topics via the Section-select fallback; see §5]**

Guided topics are proven at desktop-1440 only. Mobile flow journeys
exist (11 `*.mobile.spec.ts`), but no tour runs at 390px — the help
overlay is `w-[min(640px,94vw)]` and settings underlay layout there
is unverified.

Scope: run the guided spec under a mobile viewport (extend the
existing `mobile` Playwright project or a viewport param in the
spec — no new harness). Fix overlay/settings defects found, with
#37-style effect assertions.
**Exit:** guided subset green at 390px (record which topics), or
each failure dispositioned as defect-fixed or recorded gap.

### 1.6 storybook-static decision (XS decide, S execute) **[done #38: option (a) executed]**

Facts (#38 audit): `ui/storybook-static/` is 179 **tracked** files —
a generated build artifact committed to git. Its 26 topic copies
are stale: they include deleted topics (`smart-views`,
`quick-capture-shortcuts`) and pre-#37 content
(`agent-capabilities.json` differs from `ui/public/topics/en/`).
No script or workflow consumes it (only `storybook dev` exists).

Options: **(a)** untrack + gitignore (recommended default —
generated artifacts do not belong in git, cf. matrix reports, U4);
**(b)** regenerate via storybook build and commit, accepting
recurring staleness. Record the decision, then execute it.
**Exit:** decision recorded in the continuation entry; either
`git ls-files ui/storybook-static` is empty with an ignore rule, or
the tree is regenerated current in the same commit. `uisg check`
unaffected either way.

### 1.7 StrategyResolver consumer — deferred, with revival conditions (no work until triggered)

Verified unchanged since #24/#25/#33: `StrategyResolver` has no
shipped component consumers; profile selection is proven at
resolver level only (TODO46 §2h caveat). Revival requires, all
three: (1) a named shipped component that consumes the selected
strategy, (2) an observable rendered difference, (3) a journey
asserting that difference from a context signal. Until a surface
is picked, the only obligation is the 1-command consumer grep
(`grep -rn StrategyResolver ui/src --include='*.tsx'`) recorded at
each continuation touching contexts/profiles.

**[Split ratified #42 — two distinct resolution paths:**
(1) *Variant-selection path* (`useSurfaceVariant` →
`getSelectedVariant` in `ui/src/dev/generatedMatchCard.ts`:
hash URL > env > graph default per TODO46 §3.1): revival
conditions MET and executed — named shipped consumers with
observable rendered differences exist (`HelpSystemWrapper`:
search/video/interactive sections per selection, `data-help-
variant`; `DescribeItComposer`: contextual-hint chips vs
static-hint). Journey proof in
`help-system-completion.spec.ts` (#42: default/searchable/
interactive + composer default/static-hint, via seed `variants`
hash params; repeat-each 0 flaky; matrix-proven). `NoteContextRail`
is NOT a live consumer: its only variant (`dense`) is archived,
so `selectionOf` filters it and the branch is dead. Archived
help `contextual` likewise unselectable.
(2) *Profile-resolver path* (`profileRegistry.resolveStrategy`
via `useSeamStrategy`/`useResolvedStrategy`): still ZERO shipped
consumers (grep #42 — definitions only); `useSurfaceVariant`
bypasses `StrategyContext` entirely. Revival conditions remain
unmet for this path; grep obligation stands.]**

### 1.8 Gate-3-blocked carried items — do not start

Unchanged from TODO46 §3.10/§3.11 (read there; not re-litigated
here):

- P2.3 skeleton-fallback → production-importable (needs Gate 3;
  the dev-preview skeleton journeys are the current truth).
- Accelerants needing a TODO41 waiver (1/2/3/6); 5/7 ride the
  nightly (§3.7 done); 9 (864-note corpus fixture) blocks
  ontology-convergence audit and corpus-scale perf cells.
- README2 Tier 0–3: 21 items tabled in TODO46 §3.11 — modelled/
  partial where graph-only, kernel gaps owned by TODO41 sequencing.
  Graph-only modelling of new gaps is allowed; kernel work is not.
  The opportunity-level breakdown (kernel K, semantics Q, simulator
  S, evidence E, UX U) lives in `TODO48.md` (the preserved former
  TODO47 catalog); TODO47 §1.8 items map to its G3/W rows.

## 2. Open decisions carried

Decided in TODO46 §4 (not reopened): notesview freeze lifted
(#21), bundle-size gate source = CI/preview (§4.3, still the
standing rule), legacy-promoted grandfathering + gate-or-archive
(#22/#26/#34), privacy gate observation-backed (#24), decision-file
naming (#20), single variant store (#20), soft-score
reporting-only (#20), caution candidate-only (§4.10 met #25).

Still open:

1. **Presentation-surface risk default** (TODO46 §4.1): surfaces
   without graph `risk` default to `normal`. **[Ratified #39 —
   absent defaults to `normal` by decision; `resolveSurfaceRisk`
   (optimize decide.ts) is the single resolver for
   decide/promote/auto-promote. Set explicit `risk` per surface
   when touched with a known effect tier; no standalone sweep.]**
2. **storybook-static** (§1.6): **[decided #38: option (a) — untracked +
   gitignored; `pnpm build-storybook` regenerates on demand]**.

## 3. Verification commands

```sh
pnpm uisg check                                # the gate (0 findings, sync 0)
pnpm uisg analyze --strict                     # must agree with check
pnpm --filter @notention/optimize test         # 313 tests
pnpm --filter @notention/core test             # 1201 tests
pnpm --filter @notention/ui test               # batched UI suites
pnpm --filter @notention/ui exec tsc --noEmit  # UI typecheck 0
pnpm --filter @notention/ui typecheck:test     # exit 0 since #38 (§1.1)

# Guided help topics (shipped-effect assertions, #37 style):
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts \
  test/journeys/help-guided-actions.spec.ts \
  test/journeys/help-system-completion.spec.ts --reporter=list

# Help completion through the matrix runner:
pnpm uisg matrix --journeys help-system-completion \
  --contexts desktop --themes default --viewports desktop-1440
```

Journey tests need `--config test/playwright.config.ts` (it owns
the dev-server webServer on :4199); running the spec without it
fails with connection-refused (observed #37).

## 4. Acceptance criteria (remaining)

- `typecheck:test` exits 0 (§1.1) **[met #38]**; no live test deleted
  without a recorded audit **[met #38: §5 audits]**.
- Zero dangling `relatedTopics`, test-enforced (§1.2) **[met #38]**.
- Templates slash-insertion performable end-to-end (§1.3) **[met #38:
  spike in §5; shipped suggestion-list bug fixed en route]**.
- Chat identified-user steps performable to local UI state, with
  no committed key material (§1.4) **[met #38]**.
- Mobile guided coverage green or gaps recorded (§1.5) **[met #38:
  3 topics green; extended #42: 9 topics green incl. all 7 settings
  topics via Section-select fallback; help-overlay/modal stacking
  at 390px fixed #47 (§5 #47: compact top-bar panel while a modal
  is open; mobile Reject now a real tap)]**.
- storybook-static decision executed (§1.6) **[met #38: option (a)]**.
- One re-verification bundled into any batch: time-to-first-match
  metric ≤ golden-path baseline **[re-checked #40: 14 events, n=1
  p50 0.7s unchanged (first paired sample #39, seeded tour
  session; guided assertion guards pairing). ≤ baseline NOT
  claimable until real sessions form a distribution — seeded p50
  is not a baseline; see §5 #39/#40; re-checked #47 unchanged]**.
- `pnpm uisg check` green on a fresh tree after every batch.

Met criteria are not reopened: promotion integrity, legibility,
dimension coverage, caution-tier disposition, usability §2b exits
— see TODO46 §6 for the full history.

## 5. Continuation #38 record (2026-12-10) — §1.1–§1.6 executed

Single batch per dependency order; `pnpm uisg check` green after
§1.1, §1.3, §1.4 and at close. Gate numbers in the header.

**§1.1 typecheck:test 45/18 → 0.** Batch A fixed in place (no
behavior change): bundleReporter reporter types now from
`@playwright/test/reporter` + exactOptional-safe capture types;
shared `ui/test/support/globals.d.ts` Window augmentation for
`__OPTIMIZE_RUN_ID__`; journeyTest/replay dimensions/state casts
(`SemanticState`), first-note guard, replay version compare +
skip-guard narrowing; seed `Promise<void>`; workspace fixture now
sets canonical `density: 'comfortable'` / `accentColor: '#2563eb'`
(schema defaults in `core/src/config/settingsSchema.ts`, previously
absent-but-required) and strips undefined-valued overrides, and
re-exports `Note`; audit space/task-first split guards; gallery
conditional storage spread + split defaults; capture `SnapOptions`
viewport `| undefined`. Live-suite verification: guided 20/20 at
the time, showcase gallery scenes pass under the trimmed config.
Config: removed inert `use.env` and project `require` keys (neither
exists in Playwright 1.65 types or handlers; `SCREENSHOT_ISOLATION`
was never delivered by `use.env` — scenes that need it set it
themselves, `clearRelay` in seed is the safe default) and deleted
orphaned `ui/test/showcase/setup.ts` (only referenced by those keys;
its RELAY_URL derivation already lives in `support/relay.ts`).
Batch B audits (importer/project grep evidence):
- `test/uisg/template.spec.ts` DELETED: no Playwright project
  matches `uisg/**`; tests used plain `test` not the extended
  `uisgTest` (axeBuilder never injected); `[data-uisg-ready]`
  absent from shipped UI; `source.type` string errors.
- `test/help/captions.spec.ts` DELETED: no project matches
  `help/**`; `__HELP_VIDEO_PLAYER__` absent from shipped code;
  no captions metadata ships (retired #31).
- `test/audit/theme-matrix.spec.ts` TRIMMED: unused `THEMES`
  import removed; UISG-brand half deleted (15/15 timeout —
  `?uisg=1&theme=<brand>` boots the skeleton preview, which has no
  `[data-ready]` AppShell; that URL surface does not ship) and the
  app-theme half kept (dark/light × 5 views, 10/10 PASS re-run).
  Token-consistency metric remains deleted per TODO46 §3.7 (no
  producer); revival = emit producer + collector + node.
- Showcase scenes are LIVE (`showcase` project): fixed, not deleted.
- `test/profileRegistry/profileRegistry.browser.spec.ts` annotated
  (implicit-any) per Batch A, but NOTE: it also matches no
  Playwright project today (orphan class of template/captions) —
  wire-or-delete decision owed; recorded in §6 open items.
No `@ts-nocheck` added anywhere.

**§1.2 relatedTopics:** retargeted in both identical copies
(core + ui/public; trees still byte-identical except generated
`index.json`): use-map → use-timeline/edit-note-properties,
use-timeline → use-map/edit-note-properties,
keyboard-shortcuts-reference → search-basics,
property-types-reference → …/skills-and-ontology, search-basics +
templates drop `command-palette`, es/search-basics drops it too.
Zero dangling vs the 22-id EN catalog (es refs resolve against EN
ids by fallback design); enforced by new
`core/src/help/topics.test.ts` (catalog loads, relatedTopics ⊆ ids
for en+es, no self/dup refs). Core 1208 tests.

**§1.3 templates slash-insertion (spike → shipped).** Probe against
the shipped TipTap editor (temporary spec, deleted) found:
(1) synthetic InputEvent/KeyboardEvent insert nothing into
ProseMirror (PM 1.42 `beforeinput` handler is an Android-only hack;
DOM mutation + MutationObserver flush is the ingestion path);
(2) `document.execCommand('insertText')` DOES insert and flush —
suggestion activates with ' /Weekly' (leading space required for
the trigger match; query must not contain a space —
`allowSpaces=false`, so '/Weekly' not '/Weekly Review');
(3) synthetic Enter keydown then selects the item and inserts the
template. Deprecation risk recorded: execCommand is deprecated
but specified and supported in Chromium/WebKit/Firefox for
insertText; StepExecutor `fill` therefore tries execCommand first
with a range-insert + InputEvent fallback, unit-tested both ways
(+failure path). NEW SHIPPED BUG found+fixed:
`ui/src/components/editor/configureSuggestions.ts` passed
`items(query: string)` but @tiptap/suggestion 3.33 calls
`items({query, editor})` — every mention list ([, #, @, [[, /)
rendered empty. One-line fix to destructure `{query}`. Topics:
templates step-7 explanation replaced by fill ' /Weekly' →
validation `.tippy-box` exists → key Enter → explanation (10 steps,
both copies). Guided test now asserts the shipped effect: editor
phrase occurrence count 1 → 2 after insertion (template saved in
tour is that note's own content). Desktop + mobile pass.

**§1.4 chat identity.** Seed: `seed({identity: true})` generates a
secp256k1 privkey IN-PAGE (`crypto.getRandomValues`, BigInt order
check) at seed time and injects into seeded settings before reload;
the app derives the pubkey. Nothing committed or logged (grep:
no nsec/privkey hex in fixtures/topics/tests; topic fills a fixed
PUBLIC npub only). NEW SHIPPED BUG found+fixed:
`nostrService.setIdentity/setRelays` had NO shipped callers (only
tests), so `addContact` always threw 'No identity configured' even
with an identity — SettingsProvider now syncs identity+relays from
settings (one effect). (`setUpsertCallback`/`saveNote` still have
no consumers — recorded gap, §6.) Topics remodelled (both copies):
identity-detour prose retained ('Add identity' → generate → return
to Chat tab), then action spine: Add-contact toggle → fill npub →
Add (new `contact-add-submit` testid) → validation last
`contact-row` (new FeedRow testId at call site) → open conversation
→ fill message → Send → new executor validation
`elementContainsText` on `note-chat` (core type + validator +
executor + InteractiveExample + unit tests). Guided: unseeded
prompt test retained + seeded chat-basics + seeded encrypted-chat
tests (message text asserted in conversation; delivery to the
local test relay only). Failed-validation steps offer Skip
instead of Continue in the renderer (unseeded walk clicks Skip).

**§1.5 mobile.** Guided subset green at 390×844 (new
`test.use` describe block in the guided spec, no new harness):
describe-it-basics (composer flow), templates (save + slash-insert
+ count), nostr-keys (settings underlay → npub/nsec fields).
Recorded gap: below `lg`, SettingsView hides the directory
(`hidden lg:block`) behind a Section `<select>`; topic steps that
click `setting-*` therefore click a hidden button at mobile
(executor in-page click still switches the panel — effects equal),
but the visible user path is the select and topic wording is
desktop-centric. Disposition: recorded gap, not fixed (select is
the deliberate mobile pattern; a dual-target step mechanism is
executor scope creep). Mobile help overlay itself (94vw) works.

**§1.6 storybook-static:** decision (a) executed — 179 tracked
generated files untracked (`git rm --cached`), `ui/storybook-static/`
gitignored; `pnpm --filter @notention/ui build-storybook`
regenerates on demand. (Working-tree copy remains, now ignored.)

**§1.7 StrategyResolver grep (obligation discharged):**
`grep -rn StrategyResolver ui/src --include='*.tsx'` matches only
`useStrategyResolver` hook-module imports (useSurfaceVariant/
useStrategy/StrategyProvider in DescribeItComposer, ProfileSettings,
FeedbackWidgetWithNote, NoteContextRail, HelpSystemWrapper, App,
DevBridge + tests); `grep -rnw` finds no `StrategyResolver`
identifier consumers. Revival conditions unchanged (this batch
touched SettingsContext — identity sync only, no strategy surface).

**§4 time-to-first-match re-check:** `pnpm loop latency` exits 0:
8 journal events read, 0 sessions, 0 paired samples ('No paired
need_expressed → match_explained events yet'). ≤ baseline is
vacuously unmeasurable until a paired session exists — recorded,
not claimed as met. (`pnpm uisg loop latency` is not a route; the
loop CLI is `pnpm loop`.)

**Continuation #39 record (2026-12-11) — §6 recorded smalls executed.**

**profileRegistry.browser.spec.ts DELETED** (wire-or-delete #38
follow-up; audit shape of #38 Batch B): no Playwright project
matches `profileRegistry/**` (config projects: journeys, mobile,
showcase, demo-video-*, audit, optimize). Premises fictional:
probes `__PROFILE_REGISTRY_STATE__` / `__NOTENTION__.profileRegistry`
— shipped bridge (`ui/src/dev/bridge.ts`) exposes only
runId/state/promptTraces/actionTraces/flush; asserts body class
`theme-`/`theme-dark` — shipped theme is `data-theme` on `<html>`
(`useTheme.ts:11`); sidebar-toggle and localStorage-persist tests
carry no assertions (conditional clicks pass vacuously). Importer
grep: only a historical TODO37 row. Real coverage already exists:
`core/src/tests/ui/profile.test.ts` (10 tests) +
`ProfileSettings.test.tsx`.

**Mobile settings-directory dual-target shipped** (#38 recorded
gap closed): `HelpStep.fallbackTarget` (core `types/help.ts`);
StepExecutor click — visible primary clicked; hidden/absent
primary acts on fallback (SELECT → native setter + input/change
with `action.value`; else click); hidden primary without fallback
keeps pre-#39 click-anyway (purely additive). `isElementVisible`
(offsetParent or client rects) exported; `setNativeValue` shared
with fill. 5 new core unit tests. `SettingsView` mobile select
gains `data-testid="settings-section-select"`. All 9 `setting-*`
steps (7 EN topics + ES connect-network; core/ui copies
byte-identical) carry fallbackTarget + value=tab id. Guided:
mobile nostr-keys asserts `setting-nostr` hidden + select
visible/value `nostr` (#39 effect); desktop nostr-keys unchanged.

**theme-matrix screenshots removed:** emission deleted (nothing
consumed the PNGs; `test-results/` gitignored) — assertions
(data-theme + no console errors, dark/light × 5 views) unchanged,
10/10 re-run, 0 PNGs produced. Revival rule unchanged (TODO46
§3.7: producer + collector + graph node).

**Risk default ratified + consolidated** (§2.1): `resolveSurfaceRisk`
(optimize `decide.ts`) is now the single resolver for
commands/decide (surfaceRisks map), promote, auto-promote —
identical semantics (valid graph tier else `normal`); 2 new
decide tests. Inventory: 45 surface nodes, 1 explicit risk
(`surface.notesview` caution); effects keep their own tiers
(`tierForRisk` consequential default is the effect domain,
untouched).

**Time-to-first-match pairing fixed + first sample:** temporary
probes (deleted) showed guided sessions journal `need_expressed`
(5 seeded request notes) but never `match_explained`. Root cause,
shipped bug: NoteContextRail's generated-MatchCard branch passed
no `onExplanation` (only the MatchItem branch recorded) —
explanation opened in UI, event lost. Fix: one shared
`onExplanation` handler passed to both branches (`MatchCardProps`
already declared it). Guided match-explanations now asserts both
anchors in the same session (first user of
`test/support/journal.ts`). The tour session's 6 real events were
appended to the gitignored node journal (probe deleted):
`pnpm loop latency` → 14 events, 1 session, n=1, p50 0.7s.
Seeded-session figure only — no baseline claim (see §4/§6).

**§1.7 StrategyResolver grep (#39):** `-rnw` finds 0 identifier
consumers in `ui/src`; 13 `.tsx` hits are all hook-module imports.
Revival conditions unmet; this batch touched SettingsView/rail,
no strategy surface.

**nostrService audit (no code change):** `setUpsertCallback` /
`saveNote` / `subscribe` / `findMatches` have zero shipped callers
(grep #39); publishing ships via core `NostrNetworkProvider`
direct `publishNoteToNostr` (ShareRequest flow). `saveNote`'s
ontology-tag loop is dead (`propertyTags` never populated) —
left with the method. Revival = named consumer first (relay-notes
ingestion vs local-store dedupe design); recorded in §6.

**Verification (#39):** uisg check OK 0 findings; analyze --strict
0; optimize 315 (+4 skipped); core 1213; UI tsc 0; typecheck:test
0; UI batched pass; guided+completion direct 24 passed + 2 flaky
(templates desktop/mobile passed on retry — untouched routes,
watch item §6); completion matrix 1/1
(`matrix_00MXIK2N8CM5J300X242`); theme-matrix 10/10; latency n=1.

**Continuation #40 record (2026-12-11) — templates flake fixed; mobile wording synced.**

**Templates flake root-caused + fixed (shipped bug):** #39's full
guided run flaked templates desktop+mobile (retry-pass). Repro:
`--repeat-each=5 --retries=0` → 4/10 fail, all at the `.tippy-box`
'Weekly Review' assertion. Probes (temporary, deleted): fill lands
correctly ('/Weekly' at tail, anchor in editor) and the menu is
present at step 7 (6/6); it dies ~200ms after advancing to step 8
(6/6). Bisection: editor blur alone survives; keyboard and
programmatic advance survive; a synthetic mousedown on Continue
alone kills it (focus unchanged). Root cause: tippy's default
`hideOnClick` in `configureSuggestions.ts` hid/destroyed the
suggestion popup on any outside mousedown, while the
tiptap-suggestion plugin lifecycle already owns dismissal
(onExit). Fix: `hideOnClick: false` on the sole shipped tippy
creation. Post-fix: templates repeat-each=5 retries=0 → 10/10;
full guided run 26/26 with 0 flaky.

**Mobile topic wording synced** (§6 item closed): all 9
`setting-*` step descriptions now say "open 'X' (directory on
desktop; Section selector on mobile)" (ES connect-network
equivalent); titles unchanged (viewport-neutral). Core/ui copies
byte-identical; guided assertions unaffected (effect/step-number
based per #37 rule).

**Re-verified unchanged:** StrategyResolver grep 0 identifier
consumers (batch touched editor suggestions + topic JSON only);
nostrService unwired methods still caller-free; `pnpm loop
latency` 14 events, n=1, p50 0.7s (see §4).

**Verification (#40):** uisg check OK 0 findings; analyze --strict
0; optimize 315 (+4 skipped); core 1213; UI tsc 0; typecheck:test
0; UI batched pass; guided+completion 26/26 direct (0 flaky);
completion matrix 1/1 (`matrix_00MXIXJEX2EM7LNJ39ZG`); latency
re-checked n=1.

## 6. Remaining work after #47 (clarified)

Everything actionable from #38/#39 was executed (#39 §5, #40 §5);
#41 re-audited every §6 item (#41 §5); #42 executed the
variant-selection revival (§1.7 split) and the mobile settings
extension (§1.5); #43 swept audit+showcase (one shipped
loading-state bug fixed, §5) and dispositioned ES guided
coverage as a product wiring decision (§6 item 6); #44 swept
journeys+mobile projects (export-metrics deleted as vacuous,
one spec race fixed, matching cluster dispositioned §5); #45
picked the §6.7 surface: two-client remodel landed + green,
golden-path matching cluster proven sound serially — parallel/
combined-run contention dispositioned as remaining watch (§5,
§6 item 7); #46 root-caused + fixed it (seed-settings overwrite
race in `test/support/seed.ts`, §5 #46 — item 7 closed below);
#47 executed item 5 (mobile help/modal stacking, §5 #47). What
remains, in order — all conditional or external-trigger:

1. **§1.7 profile-resolver revival only** — the variant-selection
   path is DONE #42 (see §1.7 split). `useSeamStrategy`/
   `useResolvedStrategy` still have zero shipped consumers; no
   work until a named shipped component consumes the
   profile-selected strategy with an observable rendered
   difference + journey. Grep obligation stands at continuations
   touching contexts/profiles.
2. **§1.8 Gate-3-blocked carried items** — unchanged, do not start
   (P2.3 skeleton-fallback production import, TODO41 waiver
   accelerants, corpus fixture, README2 kernel gaps via TODO48).
3. **`nostrService` unwired methods** — re-audited #39:
   `saveNote`/`subscribe`/`setUpsertCallback`/`findMatches` have
   no shipped callers; publish path ships via
   `NostrNetworkProvider`. Revival = named consumer first
   (relay-notes ingestion design); no code change owed until then.
4. **Time-to-first-match baseline** — pairing proven #39 (tour
   session pairs, guided assertion guards regression; re-checked
   #40/#41). Still owed: real-user sessions forming a distribution
   before any ≤ golden-path-baseline claim; the seeded n=1 p50
   (0.7s) is instrument proof, not a baseline. Harvest path if
   needed: DataTab journal export, or browser journal via
   `test/support/journal.ts` (transport only — events must come
   from real shipped UI flows).
5. **Help-overlay/modal stacking at mobile width** **[done #47 —
   on <640px the help overlay compacts to a top bar (max-height
   30dvh, internally scrollable) while an `aria-modal` dialog is
   open (index.css `:has()` rule), so dialog actions below it and
   the tour's Continue inside it stay simultaneously reachable;
   desktop stacking unchanged (panel z-600 over modal z-500, #33).
   Mobile skill-management Reject is now a real pointer tap (no
   DOM-click workaround). §5 #47.]**
6. **ES guided-help locale wiring** — audited #43: shipped UI
   hardcodes `defaultLocale: 'en'` (`ui/src/lib/helpConfig.ts:28`)
   and `ui/public/topics/es/` does not exist (core carries only 5
   ES topics); the browser loader fetches
   `/topics/<locale>/index.json`, so ES guided help is
   unreachable in the shipped UI regardless of settings.language.
   Wiring = product decision (derive locale from settings +
   ship ES index/topics + partial-catalogue sidebar behaviour
   for the 17 untranslated topics), then ES guided journeys can
   mirror EN. No test-only path exists; do not fake one.
7. **Parallel/combined-run contention watch** **[done #46 —
   root cause was the test seed, not runners or spec clicks (§5
   #46): first-load settings-effect writes could overwrite seeded
   settings after `seed()`'s put, booting the app on DEFAULT
   settings (no seeded privkey), so Respond took the local-draft
   path — response note created, no receipt, status stays open.
   `putVerified` (put + read-back re-put loop) in
   `test/support/seed.ts` closes it. Residual watch only:
   `RELAY_URL` derives from Playwright's monotonic worker-host
   index while only ports 7000–7007 are pre-started — a run with
   >8 worker restarts could address a dead port (`clearRelay`
   tolerates it, `publish` would fail); not observed.]**

**Continuation #41 record (2026-12-11) — full re-verification; no
revival trigger met; one local scratch spec removed.**

**Gate re-verification (identical numbers to #40):** uisg check
OK 0 findings; analyze --strict 0; optimize 315 passed (+4
skipped); core 1213; UI tsc 0; typecheck:test 0; UI batched pass;
guided+completion direct 26/26 (0 flaky); theme-matrix 10/10;
completion matrix 1/1 (`matrix_00MXIZ3EQ9KJIBN0KZVG`); latency
14 events, n=1, p50 0.7s. `playwright --list`: 253 tests in 95
files across the 7 projects — no file outside the project
testMatch globs remains tracked.

**test-load orphan audited + removed (local only):**
`ui/test/test-load.spec.ts` (app-loads smoke: `[data-ready]` +
title) matched no Playwright project (projects cover
`journeys/**`, `audit/**`, `showcase/**`, `optimize/**` only).
Audit: untracked and gitignored (`test-*.ts`, .gitignore:86) —
local scratch, never part of the repo; its premise is real
(`data-ready` ships in `AppShell.tsx:300`) but already waited on
by `test/support/seed.ts`/`settle.ts` in every journey, so wiring
it would add a redundant boot-only spec. Removed locally; no
tracked diff. Orphan class of #38 Batch B / #39 profileRegistry
is now closed for tracked files: every tracked spec matches a
project.

**§6 revival conditions re-audited — none met, no code change:**
(1) StrategyResolver: `grep -rnw StrategyResolver ui/src`
(.tsx/.ts) = 0 identifier consumers; the 13 `.tsx`
hook-module hits (`useSurfaceVariant`/`useStrategy`/
`StrategyProvider`) are unchanged — resolver-level selection
only, no named shipped consumer with an observable rendered
difference. (2) Gate-3 items: unchanged, not started.
(3) nostrService: `saveNote`/`setUpsertCallback`/`findMatches`
still definition-only in shipped code (grep #41; `setIdentity`/
`setRelays` keep their #38 SettingsProvider caller); publish
path still via `NostrNetworkProvider`. (4) Latency: unchanged
n=1 seeded sample — still instrument proof, not a baseline; no
≤ golden-path claim made.

**Topic coverage re-checked:** all 22 EN topics have guided
specs (create-first-note via help-system-completion); skip
markers in `ui/test` are env-gated only (`NOTENTION_MCP_URL`,
`NOTENTION_REPLAY_RUN_ID`, conditional keyboard-navigation
skip) — no actionable smalls remain in the #38–#40 classes
(orphans, dangling refs, prose-only performable steps).

**Continuation #42 record (2026-12-11) — §1.7 variant-selection
revival executed; mobile settings topics extended to all 7.**

**§1.7 split (audit finding):** two resolution paths were
conflated. `useSurfaceVariant` (generatedMatchCard §3.1 precedence:
hash URL > env > graph default; archived variants filtered by
`selectionOf`) HAS named shipped consumers with rendered
differences: `HelpSystemWrapper` (search/video/interactive/
contextual sections + `data-help-variant`) and
`DescribeItComposer` (`contextual-hint` chips vs `static-hint`,
`data-uisg-variant`). `NoteContextRail`'s only variant (`dense`)
is archived → branch dead; help `contextual` archived →
unselectable (§3.4 prune working as designed). The
profile-resolver path (`useSeamStrategy`/`useResolvedStrategy`,
`profileRegistry.resolveStrategy`) still has zero shipped
consumers — `useSurfaceVariant` bypasses `StrategyContext`.
No shipped code changed: the revival conditions were already
satisfied in shipped code; only journey proof was owed.

**Variant-selection journey proof** (in
`help-system-completion.spec.ts`, existing registered file — no
new harness; seed `variants` option already existed, unused):
default seed (search visible) / `searchable` (`data-help-variant`
+ search) / `interactive` (attr + search absent) for
surface.help-system; composer default `contextual-hint`
(`describe-it-contextual-hint` visible) vs `static-hint` hint
absent + static empty-state text, walked via the shipped
describe-it-basics tour. Each selection its own test (hash-only
reseed would not remount). Repeat-each=3 retries=0: 18/18.
Matrix runs the whole file: 6 passed, Matrix 1/1
(`matrix_00MXJ0UJTTTGODXTXVY1`).

**Mobile extension (§1.5):** 6 settings topics added to the
existing 390px describe block (connect-network,
agent-capabilities, automation-basics, relay-management,
skill-management, skills-and-ontology), mirroring desktop walks
with #39-effect assertions (directory button hidden, Section
select visible + tab-id value). Mobile guided now 9 topics
green — every settings topic proven through the fallbackTarget
select path. One failure root-caused + dispositioned:
mobile skill-management Reject — at 390px the help overlay
(94vw, z-600) covers the approval modal (z-500) so no pointer
point reaches Reject while the tour is open (desktop force-click
passes only because the button sits outside the panel). Test
DOM-clicks the shipped button (same handler desktop force-click
intends); **recorded gap**: overlay/modal stacking at mobile
width — a shipped stacking decision (raise modal above help, or
exclude tour-open state) is owed only if a product surface is
picked; no code change in #42. Repeat-each=2 retries=0 mobile:
18/18.

**Verification (#42):** uisg check OK 0 findings; analyze
--strict 0; optimize 315 (+4 skipped); core 1213; UI tsc 0;
typecheck:test 0; UI batched pass; guided+completion direct
37/37 (was 26: +6 mobile, +5 variant); completion matrix 1/1
(6 tests in file); theme-matrix 10/10; latency 14 events n=1
p50 0.7s unchanged (§4: still not a baseline claim).

**Continuation #43 record (2026-12-11) — audit+showcase sweeps;
shipped network-loading bug fixed (showcase flake root-caused);
ES locale dispositioned.**

**Audit project sweep (first full run since #38):**
motion + responsive-snapshots + space + task-first 28/28 PASS
(theme-matrix already green). No defects. The specs regenerated
tracked `doc/evidence/` artifacts (space-utilization,
task-first, space screenshots); reverted, not committed —
values shifted under run conditions (e.g. tabStopsToContent
→ null) and an evidence refresh for GoldenCaseMiner is a
deliberate verified act, not a test side effect.

**Showcase sweep + flake root-cause:** full showcase project
pre-fix 47 passed + 1 flaky (`gallery.search-explore`, retry
pass). Repeat-each=5 retries=0 reproduced 2/10 fails — same
discipline as #40. Failure snapshots (error-context): palette
open in explore scope, network feed stuck on "Loading network
feed" skeleton for the full 15s scene wait. Root cause (shipped
bug): `useNostrEvents.connect()` cleared loading ONLY via
`loadingTimeoutMs` (10000 for `useNetwork`/`useNetworkData` —
comment at useNetworkData.ts:33 admits it was "Increased for
test environment"), and that timer started only AFTER the
historical query settled (EOSE or 5s maxWait,
`core/src/utils/nostrQuery.ts`). Loading therefore lasted
query-time + 10s — a guaranteed ≥10s skeleton after the relay
had already answered, straddling the scene's 15s wait
bimodally (fast EOSE ~11s pass; 5s-maxWait ~15s+ fail).
Fix (`ui/src/hooks/utils/useNostrEvents.ts`): clear loading at
subscription creation — the historical query settling IS the
relay-answered signal; late/live events still stream via
`handleEvent` (deduped, batched 500ms). Timeout kept as
backstop; `loadingTimeoutMs` API unchanged; no test timeouts
touched. Post-fix: search-explore repeat-each=10 retries=0
20/20; full showcase project 48/48 (0 flaky).

**ES guided coverage audited — product decision, not test
work:** shipped `ui/src/lib/helpConfig.ts:28` hardcodes
`defaultLocale: 'en'`; browser `TopicLoader` fetches
`/topics/<locale>/index.json`; `ui/public/topics/es/` does not
exist (core `topics/es/` has 5 of 22 topics — the ones kept in
sync #38–#40). Forcing `settings.language='es'` in a journey
would 404 the index → empty help (loader catch), proving only
the absence. Recorded as §6 item 6; wiring requires the
partial-catalogue product decision. EN guided coverage is
unaffected.

**Verification (#43):** uisg check OK 0 findings; analyze
--strict 0; optimize 315 (+4 skipped); core 1213; UI tsc 0;
typecheck:test 0; UI batched pass; guided+completion direct
37/37; completion matrix 1/1 (`matrix_00MXJ2E0G7MV67Y6CSGP`);
theme-matrix 10/10; audit sweep 28/28; showcase 48/48;
latency 14 events n=1 p50 0.7s unchanged.

**Continuation #44 record (2026-12-11) — journeys+mobile project
sweeps; export-metrics deleted (vacuous); mobile next-steps race
fixed; matching cluster dispositioned.**

**Desktop journeys sweep** (20 spec files excl. help-guided/
completion, default retries, 5.1m): 62 passed, 9 failed,
1 skipped (keyboard-navigation conditional skip, by design).
Dispositions:
- `export-metrics.spec.ts` (2 fails) DELETED with
  `test/support/export-metrics.ts` (sole importer = the spec).
  Audit: help analytics are in-memory only (`useHelpAnalytics`
  has no localStorage; collector read the fictional key
  `notention:help:analytics`); settings metrics queue is
  consent-gated and fed by export/import events that tab
  clicks never emit; the jsonl outputs never existed on disk
  (`optimize/src/uisg/metrics.ts` tolerates absence via
  try/catch — uisg check stayed green). Third test passed
  vacuously on a blank page via catch-alls. Evidence theatre;
  revival rule unchanged (shipped producer persistence +
  collector + graph node, theme-matrix precedent #38/#39).
- `relay-isolation` + `network-discover`: AggregateError in
  the 20-file parallel run; PASS isolated. Disposition:
  parallel relay-startup contention watch item (8 relay
  webServers, reuseExistingServer), recorded §6.7 — not
  claimed flake-free under full load.
- `golden-path` (3 timeouts in sweep; isolated retries=0:
  5 fails — respond→`matched` never lands (`Status open`
  received), `Review this share` dialog absent,
  accept/decline/view-response timeouts) and
  `two-client-relay` (2): matching/respond semantics
  known-red, lineage TODO46 #32 ("respond selects response
  note, note.status matched never lands"). GUIDED
  semantic-matching passes on seeded demo geometry, and
  mobile match-and-respond passes at 360px serial — the gap
  is desktop composed/respond semantics (TODO48 Q-family),
  recorded §6.7. Two-client helper remodel was probed
  (first-run CTA `empty-state-primary-cta` when zero notes —
  Header hides `new-note-button` while isFirstRun; modal via
  `property-key/-value-input`+`property-submit`): helpers
  then pass end-to-end, final match-item assertion still
  fails. Remodel reverted (no red-spec commits).

**Mobile project sweep** (serial, 11 files): 15/16 initial —
`next-steps.mobile` failed (Next tab click timeout). Root
cause (spec race, probe-proven): the rail auto-opens via
EditorManager effect when contextCount>0; the spec's blind
Context toggle on a stale isVisible() check raced the
auto-open and toggled it shut. Fixed to the desktop
next-steps shape (wait editor → wait auto-opened rail → tab);
repeat-each=3 retries=0: 3/3. Mobile total 16/16.
(demo-video capture/stitch projects not exercised #44.)

**Verification (#44):** uisg check OK 0 findings (post-
deletion); analyze --strict 0; optimize 315 (+4 skipped);
core 1213; UI tsc 0; typecheck:test 0; UI batched pass;
guided+completion direct 37/37; completion matrix 1/1
(`matrix_00MXJ49Q1AXORLCOE22O`); theme-matrix 10/10;
latency 14 events n=1 p50 0.7s unchanged.

**Continuation #45 record (2026-12-11) — §6.7 surface picked:
two-client remodel landed + green; golden-path cluster proven
sound, contention dispositioned; per-worker relay wiring fixed;
typecheck:test pre-existing errors fixed.**

**Re-baseline (supersedes #44 matching disposition for
golden-path):** the respond cluster (respond/accept/decline/
review-sealed/view-toast) passes isolated and serially —
seeded demo geometry matches at 93% and receipts land
(`matched`→`committed`→`done`, `cancelled`). Failures appear
only under contention (4 workers; or journeys+mobile in one
invocation): error snapshots show `Status open` + generated
card with the Respond button `[active]` but no receipt/toast —
the click is lost before its receipt lands, not a matching-
semantics gap (TODO48 Q-family composed-note encoding matches
80% outgoing once composed through the shipped popup, below).
One accept flake in 5 serial full-file runs pre-fix (immediate
post-click `open()` navigation); wait-for-receipt fixes below
landed for exactly that window. Probe (temporary spec,
deleted): calm sampling lands receipt+toast 6/6 within 3s.

**Fixes (test/config only; no shipped code changed):**
- **Per-worker relay:** specs hardcoded `ws://localhost:7000`
  in seed settings, bypassing the per-worker design
  (`RELAY_URL` = 7000+`TEST_WORKER_INDEX`, set by Playwright
  per worker; `seed()`'s `clearRelay` already per-worker).
  All browsers thus shared relay 7000 regardless of worker.
  Now `[RELAY_URL]`: golden-path ×10, match-and-respond.mobile
  ×5, publish-gate, showcase gallery + demo-video.
- **Journeys project `workers: 1`** (mobile precedent + config
  comment): parallel workers lose the Respond click/receipt
  and cross-talk relays. Full sweeps run per project.
- **Wait-for-receipt before navigation:** accept/decline specs
  (desktop + mobile) now assert the accept/decline button
  visible (the receipt-landed effect) before `open()`.
- **Text-style race root-caused:** click on `.ProseMirror` +
  Ctrl+End deposited text at document start in-sequence (alone:
  pass). Editor content re-sets on load (warm dev server →
  fast mount races notes load) and drops selection to start.
  Spec now clicks the "Keep it simple and local." paragraph
  with a bounded anchor-verified positioning retry (anchor in
  last paragraph → End/Enter → anchor in new empty paragraph
  → type). Heading assertion unchanged.
- **Two-client remodel reapplied (#44 probe) + assertion
  remodelled:** `createNote` uses the first-run CTA
  (`empty-state-primary-cta` when zero notes — Header hides
  New note while `isFirstRun`) else New note; `addDetail`
  drives `property-key-input` / `property-value-input`
  (SELECT-aware) / `property-submit`. Helpers pass end-to-end.
  Final assertion was hand-built-only (`match-item`): the
  pre-receipt rail renders the **generated** MatchCard
  (`match-card` testid; hand-built renders only once a receipt
  chain exists — the same transition golden-path rides).
  Both tests now assert the generated card: title visible,
  `Missing (2)` = intent (absent on offer; UI-composed
  properties carry no marker role) + rate (`is` 800 vs
  1200/500 evaluates no-match → missing, not conflict),
  score 80% outgoing. Both green.
- **typecheck:test 2 errors fixed** (pre-existing on clean
  tree — stash-verified; #44 header stale): help-guided
  `el.click()` cast (`HTMLElement | SVGElement`) and
  help-completion exactOptional `variants` spread. Exit 0.

**Re-audits (#45):** §1.7 profile-resolver grep — 0 identifier
consumers outside hook modules, unchanged. `nostrService`
unwired methods still definition-only in shipped code (only
`NostrService.test.ts` calls `saveNote`). Latency re-checked:
14 events, n=1, p50 0.7s — still instrument proof, no baseline
claim. Combined journeys+mobile single-invocation run still
flakes the Respond cluster (2 worker-0 processes, shared relay
7000 + dev server) — recorded §6 item 7 watch; per-project
sweeps (the documented form) are green.

**Verification (#45):** uisg check OK 0 findings; analyze
--strict 0; optimize 315 (+4 skipped); core 1213; UI tsc 0;
typecheck:test 0; UI batched pass; guided+completion direct
37/37 retries=0; completion matrix 1/1
(`matrix_00MXJ7NYMU13PTO0YZHX`); theme-matrix 10/10; desktop
journeys sweep serial 68 pass / 1 skipped (keyboard
conditional) / 0 fail retries=0 (golden-path 17/17 incl.
text-style in-sequence, two-client 2/2, publish-gate 1/1);
mobile sweep 16/16 retries=0; latency n=1 p50 0.7s unchanged.

**Continuation #46 record (2026-12-11) — §6 item 7 executed:
seed-settings overwrite race root-caused + fixed; combined
journeys+mobile invocation green for the respond cluster.**

**Reproduction (baseline, pre-fix):** combined
`--project=journeys --project=mobile` golden-path +
match-and-respond.mobile respond cluster (9 tests),
repeat-each=3 retries=0 → 25/27 (accept: `match-accept-button`
never appears; mobile view-toast: `View response` click times
out at 45s). Serial single-project repeat-each=10 → 47/50.
Error snapshots: first Respond button `[active]`, status
`open`, no receipt/toast/dialog.

**Premise corrections:** combined runs use 2 workers but with
DISTINCT worker-host indices/relays (probe: journeys
`TEST_WORKER_INDEX=0` → 7000, mobile `=1` → 7001, started the
same millisecond) — the #45 "shared relay 7000" note was
wrong; relays were never shared. Two orphan relay sets from
2-day-old runs were killed locally (no repo diff).

**Rejected surfaces (measured, reverted):** (a) shared
click-retry-until-receipt helper at 3s click timeouts →
8/45 combined repeat-each=5. (b) Global workers=1 for combined
runs (argv-detected) → still 25/27 ("using 1 worker") —
serialization alone does not fix it. (c) `note-matches`
settle-wait before Respond clicks (7 sites) → 11–14/45.
All three chased load/timing; none touched the actual state.

**Root cause (probe-proven):** instrumented replicas of the
accept flow (init-script click recorder + DOM sampling, then
toast/IDB-aware variants; probes deleted after use) showed:
DOM click fires on `match-card-respond-button` (down/up/click
same node, ms apart), no JS errors, response note IS created
(IDB notes 33 seeded → 34), but receipts localStorage stays
empty, status stays `open`, generated cards remain — the
handler took the no-privkey local-draft path
(`useRespondToMatch.respondLocally`: addNote, then
privkey-gated receipt). End-state IDB read-back correlated
perfectly over 30 repeats: landed ⟺ seeded privkey survived
(64 chars, receipts 958B); failed ⟺ privkey absent.
Mechanism: the first page load's settings effects
(validate/ontology writes in `SettingsProvider`) commit
their IDB writes async; under load they can land AFTER
`seed()`'s put, overwriting seeded settings with defaults.
The reloaded app then boots on DEFAULT settings (privkey
null) while notes load fine — matches render, Respond
dead-ends as local draft, repeat clicks alike.

**Fix (test support only; no shipped code changed):**
`putVerified` in `ui/test/support/seed.ts` — put + read-back
verify loop (re-put until IDB read-back JSON-matches the
seeded entries; effects fire once per load so it converges
pre-reload). Specs unchanged from #45 baseline.

**Re-audits (#46):** profile-resolver — `StrategyResolver`
0 `.tsx` consumers, unchanged. `nostrService`
`saveNote`/`subscribe`/`setUpsertCallback`/`findMatches`
still definition-only in shipped code. ES: `helpConfig.ts:28`
`defaultLocale: 'en'`, `ui/public/topics/` en-only, unchanged.
Stacking unchanged (help overlay z-[600] `MainView.tsx:68` vs
modal z-[500] `Modal.tsx:57`/`BaseModal.tsx:178`). Gate-3
items not started. Latency n=1 p50 0.7s unchanged.

**Verification (#46):** probe accept replica repeat-each=30
retries=0 post-fix 30/30 (pre-fix same probe 27/30);
combined respond cluster repeat-each=5 retries=0 45/45;
combined full journeys+mobile single invocation retries=0:
122 tests, 119 pass / 1 skipped (keyboard conditional) /
2 failed — both `Target page, context or browser has been
closed` infra kills (axe-audit light settings, mobile reply),
green isolated after (axe 10/10, mobile match-and-respond
5/5); respond cluster 0 fails in the sweep. uisg check OK
0 findings; analyze --strict 0; optimize 315 (+4 skipped);
core 1213 (one load-flake exit-1 run, rerun green); UI tsc 0;
typecheck:test 0; UI batched pass; guided+completion direct
37/37 retries=0; completion matrix 1/1
(`matrix_00MXJDUFEO3DPAF6WKJG`); theme-matrix 10/10; latency
n=1 p50 0.7s unchanged.

**Continuation #47 record (2026-12-11) — §6 item 5 executed:
mobile help/modal stacking fixed via compact panel; Reject is
a real tap at 390px.**

**Audit:** at 390×844 the help overlay is 367px wide × full
height (94vw, z-600) over the approval modal (z-500): Reject
centre hit-tests to panel content, Continue at y≈389. Guided
renderer is manual-advance only (`HelpStepRenderer` wires no
`onAutoAdvance`; topic `autoAdvance` flags are inert), so a
tour MUST be able to tap Continue while a dialog is open —
simultaneous reachability is the constraint, at every width.

**Rejected (measured, reverted):** mobile-only modal raise
(`z-[700] sm:z-[500]` on `Modal.tsx`) → mobile skill test 0/3:
dialog raised above the panel covers Continue/backdrop and
deadlocks the manual-advance flow at the dialog step. A
topic-step merge alone cannot fix that either.

**Fix (shipped):** `ui/src/index.css` — under 640px, while any
`[role="dialog"][aria-modal="true"]` is open
(`body:has(...)`), `[data-testid="help-overlay"]` compacts to
a top bar (`bottom: auto; max-height: 30dvh`, internal scroll
unchanged as before). Both the dialog (Reject at y≈730 clears
the ≤253px bar) and Continue (inside the scrollable panel)
stay reachable; no-modal and ≥640px layouts untouched.
`SkillApprovalDialog` footer buttons gain
`skill-approval-reject` / `skill-approval-approve` testids.
Topic `skill-management` step-5 validation → explanation in
both byte-identical EN copies (core + ui/public; no ES copy
exists): after a legitimate Reject tap the dialog-exists
validation is unsatisfiable, so it no longer gates advance.

**Spec:** desktop skill-management force-click → real click
(Reject sits left of the panel at 1440px); mobile DOM-click →
real tap on `skill-approval-reject` at 390px (same handler,
now hit-testable) — the #42 DOM-click workaround is deleted.

**Re-audits (#47):** StrategyResolver 0 `.tsx` consumers,
unchanged (§6 item 1 trigger still unmet). `nostrService`
`saveNote`/`subscribe`/`setUpsertCallback`/`findMatches`
still 0 shipped callers (item 3). ES still en-only
(`helpConfig.ts:28`, `ui/public/topics/` has only `en/`; item
6 product decision unchanged). Gate-3 items not started
(item 2). Latency n=1 p50 0.7s unchanged (item 4 still awaits
real sessions).

**Verification (#47):** skill-management desktop+mobile
repeat-each=3 retries=0 → 6/6 (pre-fix mobile 0/3 under the
rejected z-raise; DOM-click era mobile passed only via
evaluate-click); guided+completion direct 37/37 retries=0;
combined journeys+mobile full sweep retries=0: 122 tests,
121 pass / 1 skipped (keyboard conditional) / 0 fail;
uisg check OK 0 findings; analyze --strict 0; optimize 315
(+4 skipped); core 1213; UI tsc 0; typecheck:test 0; UI
batched pass; completion matrix 1/1
(`matrix_00MXJGNCBYOI2MG7NQGT`); theme-matrix 10/10; latency
n=1 p50 0.7s unchanged.
