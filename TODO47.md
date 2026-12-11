# Notention — TODO47: Remaining work, clarified (successor to TODO46)

**Created:** 2026-12-10 (continuation #38 reorganization, post-#37).
**This file is the single current plan.** (The previous file of this
name — the Development Opportunity Catalog, commit `578e63a7` — is
preserved verbatim as `TODO48.md`; see §1.8.) TODO46 is frozen as the
historical record: audit findings (§1), continuations #19–#37 (§2–§2t),
decided items (§3.1–§3.9 done-markers), Gate-3 dispositions (§3.10),
Tier coverage table (§3.11), open-decision history (§4), acceptance
history (§6). Do not append continuations to TODO46 — new work lands
here. TODO45 remains the older historical record, as before.

**Gate baseline (verified 2026-12-10, #38):**
`pnpm uisg check` CHECK OK (0 findings, sync 0, seeded regressions
9/9, dead modules 0, variant audit OK, variants export current);
`analyze --strict` 0; optimize 313 tests (+4 skipped); core 1208
tests (+3 topics catalog, +4 StepExecutor); UI tsc 0;
`typecheck:test` 0 errors (was 45/18, §1.1 closed);
UI batched suites pass; help-guided-actions 25/25 direct (22 desktop
incl. seeded chat-basics/encrypted-chat + 3 mobile-390px);
help-system-completion direct PASS + matrix 1/1
(`matrix_00MXIHPAC9CPQ0JR7AD4`); theme-matrix audit 10/10;
guided topics performable 22/22 with templates slash-insertion and
chat identified-user steps now actions (§1.3/§1.4).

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

### 1.5 Mobile guided-tour coverage (S–M) **[done #38: 3 topics green at 390px; one gap recorded; see §5]**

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
   without graph `risk` default to `normal`. Ratify or set `risk`
   per surface as they are touched; no standalone sweep owed.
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
  3 topics green; settings-directory gap recorded in §5]**.
- storybook-static decision executed (§1.6) **[met #38: option (a)]**.
- One re-verification bundled into any batch: time-to-first-match
  metric ≤ golden-path baseline **[re-checked #38: `pnpm loop latency`
  runs, 8 journal events, 0 paired samples — comparison vacuous until
  a paired session exists; see §5]**.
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

## 6. Remaining work after #38 (clarified)

Everything in §1.1–§1.6 is done. What remains, in order:

1. **§1.7 StrategyResolver revival** — no work until all three
   revival conditions met (named shipped consumer + observable
   rendered difference + journey asserting it). Grep obligation
   stands at continuations touching contexts/profiles.
2. **§1.8 Gate-3-blocked carried items** — unchanged, do not start
   (P2.3 skeleton-fallback production import, TODO41 waiver
   accelerants, corpus fixture, README2 kernel gaps via TODO48).
3. **Presentation-surface risk default** (§2.1) — still open by
   design: ratify `normal` default or set per surface as touched;
   no sweep owed.
4. **Recorded gaps/new decisions owed (small, facilitable):**
   - `profileRegistry.browser.spec.ts` matches no project —
     wire into a project or delete (same audit shape as #38 Batch B).
   - Mobile settings-directory step targets hidden tab below `lg`
     (Section select is the visible path) — wording or dual-target
     executor support if a future batch touches topics/settings.
   - `nostrService.setUpsertCallback`/`saveNote` unwired (no
     consumers) — revival = named consumer first.
   - time-to-first-match needs a paired `need_expressed` →
     `match_explained` session before any baseline comparison.
   - theme-matrix spec emits screenshots nothing consumes
     (TODO46 §3.7 revival rule stands).

