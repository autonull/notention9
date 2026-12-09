# Notention — TODO46: The Deferral Engine, made honest (successor to TODO45)

**Created:** 2026-12-09 (continuation #19 audit of TODO45).
**Why a new file:** TODO45 grew 19 continuation passes / 1233 lines with
contradicting "remaining work" lists (§Current state vs §2.1 checkboxes vs
§P1.4 status). This file is the single current plan. TODO45 remains the
historical record; do not append continuations to it.

**Gate baseline (verified 2026-12-09):** `pnpm uisg check` CHECK OK
(0 findings, sync warnings 0, seeded regressions 7/7), graph 267 nodes /
170 implemented, core 1186 tests, both typecheck programs 0. Prior
continuations #1–#18 (P0 complete, P1.1–P1.3 complete, P2.1/P2.2 core,
P2.4 partial, P3.1–P3.3 machinery) stand as recorded in TODO45 §Current
state — except where §1 below contradicts them.

---

## 1. Audit findings (why P1.4 promotion was not executable)

The P1.4 loop (matrix → evidence → decide → promote) looked wired but was
broken at five joints. Each was verified in code, not inferred:

1. **Variants never applied in hash-routed journeys.**
   `getSelectedVariant()` (`ui/src/dev/generatedMatchCard.ts`) read only
   `window.location.search`. The app is hash-routed and
   `ui/test/support/seed.ts` puts variant params after `#`
   (`#/notes?variant.surface.notesview=...`), i.e. inside the fragment.
   Search stayed empty ⇒ the "4 notesview variants tested, all pass"
   result (TODO45 #19-previous) exercised the default variant four times.
2. **Variants were labels, not behaviours.**
   `applyVariantToView()` mapped `sidebar-docked` / `sidebar-collapsed` /
   `sidebar-tabs` to the identical `{mode:'list', group:'status'}` and
   `board-scroll` / `board-fit-columns` to the identical board layout.
   Map/timeline/match/property variants only called
   `setUisgMode('map-…' | 'timeline-…' | …)`, which no renderer consumes
   (MainView only branches on `template|debug|flags`).
3. **Matrix dropped surface variants.** `buildMatrixCells()` never copied
   `config.surfaceVariants` onto cells, so reports, run records and
   `decide()` had no surface/variant key to record or promote.
4. **Hand-built journey runs produced no evidence bundle.**
   The matrix runner expects `<evidence>/<runId>/bundle.json`
   (`collectBundleMetrics`/`collectRuntimeMetrics` read it), but the
   Playwright `journeys`/`mobile` projects used the `list` reporter and
   wrote nothing. Skeleton (`optimize`) journeys wrote bundles via
   `journeyTest.ts`; hand-built ones silently got `{}` metrics.
5. **Promotion identity split-brain.**
   - P1.4 candidates live only in `graph.json` `surface.variants{}`;
     `promoteVariant()` required a record in `variants.json` and threw
     `Variant … not found`.
   - `decide()` keyed decisions by `journey/variant` (global `--variants`)
     and set `surface = journey`; the evidence manifest is keyed
     `surfaceId/variantId` (`readEvidenceManifest`). `autoPromote` then
     guessed journey→surface from graph edges (first surface wins).

**Discipline consequence:** a variant may be promoted only when (a) it
renders observably differently, (b) a journey asserts that difference,
(c) the matrix cell records surface+variant, and (d) the bundle carries
measured metrics. Anything less is evidence theatre.

## 2. Continuation #19 — foundation (this pass)

Status: implemented and verified; see commit message for the file list.

- [x] `getSelectedVariant` parses hash query params
      (precedence: surface hash > surface search > global hash >
      global search > env > graph default), unit-tested.
- [x] Real rendering differences + `data-uisg-variant` markers:
  - `surface.notesview/board-fit-columns` — Board columns flex-fit
    (`min-w-0`, no horizontal scroll) vs `board-scroll` default.
  - `surface.notesview/sidebar-collapsed` — in board/map/timeline mode
    the duplicate history rail is replaced by a slim arrange bar
    (ArrangeMenu stays reachable); list mode unchanged.
  - `surface.timelineview/timeline-undated-lane` — explicit
    "Undated (N)" lane with selectable notes; absent in default.
  - `surface.match-card/expanded-reason` — match badges and conflict
    reasons render untruncated; default keeps truncation + `title`.
- [x] Journey assertions gated on the run's variant env prove the
      difference rendered (organize-notes, match-and-respond).
- [x] Evidence bundle reporter for hand-built projects:
      `ui/test/support/bundleReporter.ts`, active when
      `NOTENTION_OPTIMIZE_RUN_ID` is set (matrix/`uisg run`); writes
      per-test assertions + durations; skips when fixture already
      wrote a bundle; bundle size measured from `ui/dist` when built.
- [x] Matrix cells carry `surfaceVariants` (results, run records,
      report, cell cache key).
- [x] `decide()` understands surface-variant cells: aggregated
      per `surfaceId/variantId`, evidence synthesized from the run
      itself only where backed (passed cells ⇒ plan/action gates;
      bundle console+request errors ⇒ privacy gate;
      `manualA11yReview` via `a11yEvidence:'automated'` only when
      fresh axe-audit totals are clean). Effect risk read from the
      graph node `risk` field; presentation-only surfaces without one
      default to `normal` (reversible tier) — see §4 open decision.
- [x] `promoteVariant()` accepts graph-only variants (seeds the
      `variants.json` record from the graph entry), so promotion writes
      one coherent `defaultVariant` + `decisions.jsonl` entry.
- [x] `auto-promote` accepts `surfaceId/variantId` decisions directly.
- [x] `UrlRouter` preserves `variant` / `variant.*` hash params through
      parse → canonical serialize (previously dropped on init, before any
      surface mounted — the deeper cause of finding 1).
- [x] Matrix evidence collected for notesview (docked baseline,
      collapsed, board-fit), timeline (undated lane + dated-only
      baseline), match-card (expanded-reason + compact baseline);
      `decide` run per dimension against its baseline. Outcomes
      2026-12-09 (all synthetic, provisional, reversible tier):
  - `surface.notesview/board-fit-columns` — PASS (n=2),
    `decision-decision-1796846070673` — recorded, **not promoted** (§3.1).
  - `surface.notesview/sidebar-collapsed` — PASS (n=2),
    `decision-decision-1796846072549` — recorded, **not promoted** (§3.1).
  - `surface.timelineview/timeline-undated-lane` — PASS (n=2) →
    **promoted** (`decision-decision-1796846116192`, run
    `matrix_00MXGJLF609ZOZY97MKB`).
  - `surface.match-card/expanded-reason` — PASS (n=1) → **promoted**
    (`decision-decision-1796846233068`, run `matrix_00MXGJNYCPXORCAGOFAZ`).
  Promotions applied only where the surface has a single variant
  dimension (timelineview, match-card) — notesview has two dimensions
  sharing one `defaultVariant` slot (§3.1). Post-promotion:
  `uisg types` + `uisg skeleton --write` regenerated, `uisg check` OK,
  optimize 281 tests, UI batched suites pass.

## 3. Remaining work (in dependency order)

### 3.1 Dimension-scoped defaults (blocks honest notesview promotion)

`defaultVariant` is one slot per surface, but notesview carries two
independent dimensions (sidebar × board). Promoting `board-fit-columns`
would silently make Board the default mode on load via
`applyVariantToView(default)`. Design: `surface.variants` gains
`dimensions: { sidebar: {variants, default}, board: {…} }` (or
`variantDimensions` side-map in graph), selection data emits per-dimension
defaults, `getSelectedVariant(surface, dimension?)` resolves per
dimension, `uisg explain` shows the winning combination. Migration keeps
legacy `defaultVariant` as the sidebar dimension default. Until this
lands, notesview candidates may collect decide PASS evidence but must not
be auto-promoted.

### 3.2 Remaining P1.4 dimensions (render first, evidence second)

- `sidebar-tabs` — design the tabbed rail (tabs switch rail content
  instead of duplicating the canvas list) inside `NoteHistoryRail`;
  needs a rail API decision, not a CSS tweak.
- `map-list-first` — audit premise first: current `MapView` puts the
  empty-state overlay before the map container in DOM order, and the
  "drop pin" control exists only when points exist. Re-derive the
  defect from a fresh screenshot before modelling the variant.
- `value-humanized` (`surface.propertyeditor`) — the audited surface is
  an editor form, not the detail renderer. Find the actual raw-value
  rendering sites (property widgets / note detail), then implement
  ontology-aware formatting there; do not fork the editor.
- `popover-reason` (match-card) — reason behind a popover button;
  implement only if expanded-reason evidence does not settle the
  dimension (prune rule: unused candidates get archive proposals).

### 3.3 P2.2 verification matrix cells

Profiles exist (`keyboard-only`, `screen-reader`, `low-bandwidth`,
`rtl`, `reduced-motion`) and `LiveContextProvider` feeds the resolver,
but no matrix cell proves re-resolution. Add journey assertions that
switching emulation/settings re-resolves a surface without reload
(e.g. RTL flips rail side; reduced-motion drops animation class;
keyboard-only shows focus chrome), one dimension per cell.

### 3.4 P2.4 seam-layer unification (merge gate = sync warnings 0)

`uisg check` already reports sync warnings 0; the remaining work is
making UISG the registry of record: seam definitions reference surface
ids (validate), ontology UI hints reference property-widget variants,
codegen outputs (`seamProps.ts`, `componentMap.ts`, `selectionData.ts`)
carry `generatedFrom` and are regenerated in the same commit as any
promotion (stale selectionData after promotion is the known footgun).

### 3.5 P3.1 nightly matrix definition

Replace ad-hoc `--quick` runs with a named nightly profile:
implemented flows × {desktop-1440, mobile-390} × {dark, light} ×
{default, a11y-high-contrast}, bundles stored, `compare` vs baselines,
drift = finding. Fold `ui/test/audit/*` results in as metric sources
(axe totals already feed decide; add responsive/theme audit lines to
`doc/uisg/metrics.json` producers). Wire the schedule when CI exists;
until then document the exact command in `doc/uisg/README.md`.

### 3.6 P2.3 skeleton fallback (Gate 3)

Unchanged from TODO45: after Gate 3 (Unified), promote
`SkeletonRenderer` to a production-importable, dev-flagged fallback so a
candidate flow with no component renders end-to-end. Do not start before
the gate; §3.1's dimension model is a prerequisite input.

### 3.7 README2 Tier 0–3 graph coverage audit (P4 entry condition)

For every README2 tier item: intent → capability/effect (risk-classified)
→ candidate flow → simulated journey must exist in the graph before any
kernel ticket. Run the audit, fill gaps graph-only, and record the
coverage table here. Kernel work itself stays sequenced per TODO41
gates (TODO45 §4.3a stands).

## 4. Open decisions

1. **Presentation-surface risk default.** Surfaces without a graph
   `risk` field default to `normal` (reversible, synthetic evidence
   promotes provisionally with auto-demotion on drift). Dissent path:
   set `risk` on the surface node; consequential surfaces then require
   human evidence. Ratify or amend per surface during §3.2.
2. **Notesview promotion freeze** until §3.1 lands (evidence may be
   collected; defaults must not flip).
3. **Bundle size in dev-server runs.** When `ui/dist` is absent the
   reporter omits `bundleSize`; collectors treat it as 0 and decide's
   bundle-delta gate is inert. CI/preview runs (dist present) are the
   source of truth for that gate.

## 5. Verification commands

```sh
pnpm uisg check
pnpm --filter @notention/optimize test   # decide/matrix/variants units
pnpm --filter @notention/ui test         # batched UI unit tests
pnpm uisg matrix --journeys organize-notes --contexts desktop \
  --themes default --viewports desktop-1440 \
  --surface-variant=surface.notesview=board-fit-columns
pnpm uisg decide --matrix doc/uisg/matrix-<runId>.json
pnpm uisg auto-promote --decision <decisionRunId>
```

After any promotion: regenerate selection data (`pnpm uisg types` or the
`optimize` pipeline per `doc/uisg/README.md`), re-run `pnpm uisg check`,
and commit graph + generated outputs together.

## 6. Acceptance criteria (this plan)

- Every P1.4 dimension is either an evidence-backed promoted default, an
  evidence-backed candidate with a rendering difference, or archived
  with a decision record. No label-only variants.
- `decisions.jsonl` alone reconstructs why each default won, for which
  context, on what evidence class/sample count.
- `pnpm uisg check` green on a fresh tree after every promotion batch.
- Zero screenshot-audit findings remain as prose: each is a graph
  variant with status or a shipped default (TODO45 P1.4 acceptance).
