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

**Gate baseline (verified 2026-12-10, #37):**
`pnpm uisg check` CHECK OK (0 findings, sync 0, seeded regressions
9/9, dead modules 0, variant audit OK, variants export current);
`analyze --strict` 0; optimize 313 tests (+4 skipped); core 1201
tests; UI tsc 0; UI batched suites pass; help-guided-actions 20/20
direct; help-system-completion direct PASS + matrix 1/1
(`matrix_00MXICNYGMTZLXKWJ927`); guided topics performable 22/22.
Known pre-existing failure, unchanged: `typecheck:test` 45 errors /
18 files (§1.1 is its payoff batch).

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

### 1.1 typecheck:test hygiene — fix-or-delete per file (S–M)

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

### 1.2 Dangling `relatedTopics` cleanup (XS)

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

### 1.3 Executor contenteditable typing → templates slash-insertion (M)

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

### 1.4 Identity seed path → chat identified-user steps (M)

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

### 1.5 Mobile guided-tour coverage (S–M)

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

### 1.6 storybook-static decision (XS decide, S execute)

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
2. **storybook-static** (§1.6): decide (a)/(b) when scheduled.

## 3. Verification commands

```sh
pnpm uisg check                                # the gate (0 findings, sync 0)
pnpm uisg analyze --strict                     # must agree with check
pnpm --filter @notention/optimize test         # 313 tests
pnpm --filter @notention/core test             # 1201 tests
pnpm --filter @notention/ui test               # batched UI suites
pnpm --filter @notention/ui exec tsc --noEmit  # UI typecheck 0
pnpm --filter @notention/ui typecheck:test     # target: exit 0 (§1.1)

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

- `typecheck:test` exits 0 (§1.1); no live test deleted without a
  recorded audit.
- Zero dangling `relatedTopics`, test-enforced (§1.2).
- Templates slash-insertion performable end-to-end (or spike
  records why the mechanism was rejected and prose stays) (§1.3).
- Chat identified-user steps performable to local UI state, with
  no committed key material (§1.4).
- Mobile guided coverage green or gaps recorded (§1.5).
- storybook-static decision executed (§1.6).
- One re-verification bundled into any batch: time-to-first-match
  metric ≤ golden-path baseline (metric exists since #24; never
  re-checked — cheap, fold it in).
- `pnpm uisg check` green on a fresh tree after every batch.

Met criteria are not reopened: promotion integrity, legibility,
dimension coverage, caution-tier disposition, usability §2b exits
— see TODO46 §6 for the full history.
