# Notention — TODO46: The Deferral Engine, made honest (successor to TODO45)

**Created:** 2026-12-09 (continuation #19 audit of TODO45; completeness
pass same day). TODO45 remains the historical record (objectives §0,
catalogue, accelerants, P5 live there); do not append continuations
to it.

**Successor (2026-12-10, continuation #38): TODO47.md is the single
current plan.** Remaining work after #37 (§2t Remaining) is clarified
and itemized there (§1.1 typecheck:test hygiene, §1.2 relatedTopics,
§1.3 TipTap typing, §1.4 identity seed, §1.5 mobile tours, §1.6
storybook-static, §1.7 StrategyResolver, §1.8 Gate-3 carried items).
This file is frozen as the historical record (§1–§2t, §3, §4, §6);
do not append continuations here — new work lands in TODO47.

**Gate baseline (verified 2026-12-10, continuation #23):**
`pnpm uisg check` CHECK OK (0 findings, sync warnings 0, seeded
regressions 9/9, dead modules 0, variant audit OK, variants export
current), graph 267 nodes, flows 17/29 implemented, graph variant
store 49 records (15 promoted / 3 candidate / 8 experimental /
23 archived, §2f), metric nodes 13 implemented / 13 planned,
optimize 291 tests, core 1186 tests (1185 pass; 1 timing flake,
standalone green), UI batched suites pass, all three typecheck
programs 0. M1 demonstrated (U9): mobile board-fit active with no
URL params (journey + unit).

**Qualification:** TODO45 #1–#18 status claims ("P2.1 complete", "P2.2
core wired") were made under pre-#19 evidence standards. §1 finding 2
extends beyond notesview: context-rail and help-system variants are also
label-only (verified §3.4). **[corrected #22, §2e: the §3.4 re-audit
found help-system variants do render (`HelpSystemWrapper` branches on
the resolved variant; only `contextual` was label-only and is now
archived), while context-rail `dense` was a single-variant density
label and is archived.]** Treat #1–#18 machinery claims as standing,
runtime-resolution claims as pending the §3.4 re-audit. **[done #22]**

**Efficiency rules (bind all §3 items):**
1. Reuse existing journeys/commands; extend specs with env-gated
   assertions instead of writing new harnesses (TODO41 change control:
   no new recorder/harness before Gate 3 without waiver — Gate 3 is
   blocked per TODO41, verified 2026-12-09).
2. Graph-only modelling is allowed now (P4 rule); building surfaces and
   kernels is not. Model candidates cheaply, render when gated.
3. Pilot-then-generalize: smallest schema change on one surface first
   (notesview), generalize only after the pilot promotes honestly.
4. An item is done only at its gate command/artifact. No evidence
   theatre (discipline, §1).
5. Freeze breadth until the engine proves user-visible value (§2b):
   no new commands, no new graph surfaces/variants beyond §3.3 rows,
   until U1+U2 land and milestone M1 (a per-context default active in a
   normal app load, §2b U9) is demonstrated. **[lifted #21: U1+U2+U9
   all landed; §3.2+ unblocked subject to Gate-3 rules above]**

---

## 1. Audit findings (why P1.4 promotion was not executable)

The P1.4 loop (matrix → evidence → decide → promote) looked wired but was
broken at five joints, plus one retroactive finding. Verified in code:

1. **Variants never applied in hash-routed journeys.**
   `getSelectedVariant()` read only `window.location.search`; the app is
   hash-routed and seeds put params in the fragment. Deeper cause found
   during #19 implementation: `UrlRouter` canonicalizes the hash on init
   and drops unknown params before any surface mounts. The prior
   "4 notesview variants tested, all pass" exercised the default 4×.
2. **Variants were labels, not behaviours.**
   `applyVariantToView()` mapped `sidebar-docked` / `sidebar-collapsed` /
   `sidebar-tabs` identically, and `board-scroll` / `board-fit-columns`
   identically. Map/timeline/match/property variants only called
   `setUisgMode('…')`, which no renderer consumes.
3. **Matrix dropped surface variants.** `buildMatrixCells()` never copied
   `config.surfaceVariants` onto cells/reports/run-records.
4. **Hand-built journey runs produced no evidence bundle** (list reporter;
   only skeleton journeys wrote bundles) → matrix metrics silently `{}`.
5. **Promotion identity split-brain.** P1.4 candidates live only in
   `graph.json`; `promoteVariant()` required `variants.json` records.
   `decide()` keyed by `journey/variant`; the manifest is keyed
   `surfaceId/variantId`; `autoPromote` guessed journey→surface.
6. **Retroactive:** label-only variants exist beyond notesview —
   help-system variant is written to `localStorage` and never read
   (`HelpSystemWrapper` derives its own state); context-rail variant only
   calls `setUisgMode('context-rail-…')`. Legacy `promoted` statuses
   (e.g. both mobile-property-editor variants, both settings variants)
   predate the evidence loop and have no `decisions.jsonl` record;
   multiple `promoted` per surface contradicts the single-default model.

**Discipline consequence (permanent):** a variant may be promoted only
when (a) it renders observably differently, (b) a journey asserts that
difference, (c) the matrix cell records surface+variant, and (d) the
bundle carries measured metrics.

## 2. Continuation #19 — foundation (done, commit `a5a38a87`)

- [x] `getSelectedVariant` parses hash query params (precedence: surface
      hash > surface search > global hash > global search > env > graph
      default), unit-tested. `UrlRouter` preserves `variant`/`variant.*`
      through parse → canonical serialize.
- [x] Real rendering + `data-uisg-variant` markers: `board-fit-columns`
      (flex-fit, no h-scroll), `sidebar-collapsed` (slim arrange bar
      replaces duplicate rail in modeSurface), `timeline-undated-lane`
      (selectable undated list), `expanded-reason` (untruncated badges).
- [x] Journey variant assertions (organize-notes desktop+mobile,
      match-and-respond mobile). Evidence bundle reporter for hand-built
      projects (`ui/test/support/bundleReporter.ts`; retry-deduped
      assertions, real durations, `ui/dist` bundle size when built).
- [x] Matrix cells/results/run-records carry `surfaceVariants`.
      `decide()` groups surface-variant cells per `surfaceId/variantId`;
      synthesized evidence marks gates only where backed (all-passed ⇒
      plan/action; zero failed assertions ⇒ privacy proxy — reporter
      console/network arrays are still empty, see §4.6; fresh clean axe
      totals ⇒ automated a11y). Effect risk from graph `risk`, else
      `normal` for presentation surfaces (§4.1).
- [x] `promoteVariant()` seeds graph-only variants from their graph
      entry; `auto-promote` accepts `surfaceId/variantId` and applies
      the same risk resolution as `decide`.
- [x] Outcomes 2026-12-09 (synthetic, provisional, reversible):
      `board-fit-columns` PASS n=2 (`decision-decision-1796846070673`),
      `sidebar-collapsed` PASS n=2 (`…1796846072549`) — both recorded,
      **not promoted** (§3.1 freeze). `timeline-undated-lane` PASS n=2 →
      **promoted**; `expanded-reason` PASS n=1 → **promoted** (graph
      defaults flipped, `decisions.jsonl` entries written). Post-promotion
      `uisg types` + `uisg skeleton --write` regenerated; check OK.

Baseline for future matrix runs (reports are gitignored local artifacts;
decision files + `decisions.jsonl` are the committed record):
docked `matrix_00MXGJ4PYDY43BKQ9OSM`, board-fit `…00MXGJJ4O29IR478GAPH`,
collapsed `…00MXGJJSF1V9IOKP11AM`, lane `…00MXGJLF609ZOZY97MKB`,
dated-only `…00MXGJQBMS45H5J500C8`, compact `…00MXGJNAD5BSU5JBQB5I`,
expanded `…00MXGJNYCPXORCAGOFAZ`.

## 2b. Usability & de-overengineering program (added 2026-12-09)

Guiding constraint: **undo overengineering without sacrificing
capability.** Every deletion below preserves the live capability path
(`cli2.ts` + `commands/`, graph-as-truth, Playwright journeys) and is
proven by the same gates. Evidence gathered 2026-12-09 (file sizes,
importer greps, store overlap counts, matrix timings).

### U1. Delete dead code (S)
`optimize/src/uisg/cli.ts` is 1,858 lines with **zero importers**
(verified by grep across src/scripts/manifests; live path is
`cli2.ts` + 41 files in `commands/`). `codegenFromYaml.ts` likewise
zero importers; `commandRegistry.ts` probable (name collides with an
unrelated registry in `optimize/src/cli/` — verify precisely).
Action: importer-audit the whole `uisg/` tree (107 .ts files), delete
the zero-importer set, keep the audit as a `check` rule or script so
dead modules fail CI instead of accumulating.
**Exit:** dead set deleted; `uisg check` + optimize tests green;
importer audit reports zero orphans. **[done #20, §2c]**

### U2. Single variant store (M)
Today: `graph.json` carries 49 surface variants; `variants.json`
carries 26 records — 29 graph-only, 6 file-only with stale surface ids
(`surface.describe-it-promo`, `surface.empty-state-actionable` — not in
the graph). Two stores caused #19 finding 5 and will again.
Action: make `graph.json` `surface.variants{}` canonical (the
`SurfaceVariant` type already carries `promotedAt`/`metrics`);
`variants.ts` reads/writes the graph only; `variants.json` becomes a
generated export or is deleted (commands keep their CLI shape).
**Exit:** one store; `uisg variants list/promote` work from graph;
dual-write code deleted; check green. §3.4's prune then happens in one
place only. **[done #20, §2c]**

### U3. Command-surface diet (S–M)
~35 commands; several have ~zero footprint outside their own file
(`ai-generate`, `pr-bot`, `predict`, `visual-diff`, `auto-demote`:
no README/script/test references found 2026-12-09; `predict` has unit
tests, `adopt`/`auto-promote` are documented and used). Action:
usage audit per command with keep/merge/delete criteria — keep =
documented or tested or in a §5 workflow; delete = none of those, with
the capability disposition recorded here (e.g. pr-bot capability =
post a PR comment; if deleted, note revival cost = 1 command file in
git history). No capability silently dropped: each deletion gets a line.
**Exit:** README command list == live command list; every deletion
dispositioned in this section. **[partial #20, §2c: deletions
pre-dispositioned in §2b; keepers recorded; README is curated workflow set;
full list = `uisg --help`] [completed #31, §2n: post-nightly footprint
audit; ai-generate + auto-demote deleted, keepers re-evidenced (predict
tested, reducer/baselines/adopt live-footprint)]**

### U4. Stop committing run artifacts (S)
`runs.jsonl`, `matrix-cache.json`, `metrics.json` are tracked, but
bundles live in `~/.notention/evidence` (never in-repo) — so records
dangle on fresh clones and a past commit existed solely to clean them.
Action: `git rm --cached` all three (+ `quality-cache.json` if tracked
later), gitignore them, make `check` tolerate absence (it already
tolerates missing bundles per-record; verify missing-file case).
**Exit:** fresh-clone `uisg check` green with no run artifacts;
no cleanup commits ever again. **[done #20, §2c]**

### U5. One-command promotion (S)
#19's promotion ritual (decide → auto-promote → `types` → `skeleton
--write` → check → commit-together) is 6 manual steps with two
forgettable regens. Action: `uisg promote <surface>/<variant>
--decision <ts>` (target; §5 stays manual until it lands) wrapping
promoteVariant + both regens + check, printing the graph/generated
diff summary. New decision files named `decision-<ts>.json` (stop the
double prefix; old files untouched, §4.7 superseded for new files).
**Exit:** a promotion is one command + one commit; forgetting a regen
fails inside the command, not at the next `check`. **[done #20, §2c]**

### U6. Evidence quality floor (S)
Soft scores are noise: targets assume ≤3s skeleton tasks; real journeys
take 7–32s, so every #19 PASS scored 0.20–0.32 and the score decided
nothing. Synthetic promotions rested on n=1 (match-card). Action:
recalibrate soft gates for hand-built journeys (or drop soft-score
from PASS/FAIL entirely and keep it as reporting only); synthetic
promotion requires ≥2 passed cells spanning ≥2 contexts unless a
waiver is recorded in the decision file; privacy gate upgraded per
§3.7/§4.6 (console/network capture).
**Exit:** decide scores discriminate (a deliberately slowed variant
scores worse and can REGRESS); no n=1 synthetic promotions. **[done
#20, §2c; privacy observation-capture still §3.7]**

### U7. Flake elimination (S–M)
Every desktop organize-notes matrix run in #19 flake-failed first
attempt (`browserContext.close: ENOENT …trace`), passing on retry —
masked in metrics by reporter dedupe, but it doubles matrix wall time
and would poison a nightly. Action: root-cause (retain-on-failure
traces × retries × parallel artifact dirs is the prime suspect),
fix in `playwright.config.ts` (per-worker outputDir, or traces off for
journeys project — video is already off), keep retries as seatbelt.
**Exit:** 3 consecutive organize-notes matrix runs, zero flakes.
**[met #23, §2f: traces off (journeys/mobile) + mobile workers:1;
3 consecutive post-fix organize matrices 4/4 clean]**

### U8. Matrix run cost (M)
The runner spawns `pnpm test:e2e` per cell (`runner.ts`): process +
Playwright startup per cell, dev-server reuse only via
`reuseExistingServer`. A 2-cell matrix took ~3–4 min in #19.
Action: measure first (report already carries per-cell durations; add
wall time), then batch cells sharing (project, testFile) into one
Playwright invocation with per-test grep/env where safe, or accept
and document the budget. Target: 2-cell matrix ≤90s excluding first
server boot.
**Exit:** before/after timings recorded here; budget met or waived
with reasons.
**[measured #24, §2g: `wallMs` in matrix reports; warm 2-cell walls
17–50s meet ≤90s excl. first boot; batching waived — per-invocation
env read at module load + per-invocation bundle attribution;
reporter splitting is the prerequisite]**

### U9. User-visible resolution proof — milestone M1 (M, depends §3.1)
The engine's vision (context → different default, per user) has never
been visible in a normal app load — only via URL params in dev.
Action: pick one context-dependent default during the §3.1 pilot
(e.g. reduced-motion or mobile board-fit) that activates from
emulation/settings alone, no URL hacking; journey (per §3.5 method)
asserts the difference at two contexts in the shipped UI path.
**Exit:** M1 demonstrated (journey + screenshots). Until M1 and §3.9's
caution promotion land, the breadth freeze (header rule 5) holds:
the engine earns new surface area by proving value, not by adding more.
**[M1 done #21, §2d; freeze lifted — §3.9 still pending]**

## 2c. Continuation #20 — §2b U1/U2/U4/U5/U6 landed, U3 partial (2026-12-09)

- [x] **U4:** `runs.jsonl`, `matrix-cache.json`, `metrics.json`
      untracked (`git rm --cached`) + gitignored (incl.
      `quality-cache.json` prophylactically). Proven: `uisg check` green
      with all three absent. No cleanup commits needed again.
- [x] **U1:** importer audit (transitive reachability from `cli2.ts`,
      `index.ts`, `*.test.ts`, external importers); deleted
      `cli.ts` (1,858 lines, zero importers), `commandRegistry.ts`,
      `codegenFromYaml.ts` + `optimize/uisg.yaml` (stale second truth
      source — origin of the stale variant surface ids in U2),
      `templates/types.ts`. Audit is now a `check` rule
      (`deadModules.ts` + test; `dead modules: 0`). Script repoints:
      `optimize:generate` → `pnpm uisg generate --target=react --all`,
      `optimize:validate` → `pnpm uisg validate`, `optimize:sync-docs`
      deleted (capability = yaml→markdown docs; revival = restore
      `codegenFromYaml.ts` from git history), `optimize:ci` →
      validate + `uisg check` + `check:ui`.
- [x] **U2:** `graph.json` `surface.variants{}` is the single variant
      store. `variants.ts` rewritten graph-only (create/promote/
      archive/rollback mutate the graph only; `createVariant` now
      requires the surface to exist in the graph — file-only records
      with stale surface ids were the #19 split-brain). `variants.json`
      regenerated as a deterministic export (49 records) and
      freshness-checked by `check`. Canonical migration rulings
      (graph wins): help-system ×4, describeitcomposer ×3, emptystate
      ×3 `promoted` (file) → `experimental` (graph); stale surfaces
      `surface.describe-it-promo` / `surface.empty-state-actionable`
      dropped (their variants exist under `describeitcomposer` /
      `emptystate`). `createdAt`/`updatedAt` added to `SurfaceVariant`
      (optional; legacy graph variants carry none). Graph testing via
      `NOTENTION_UISG_GRAPH` env (temp-graph fixtures).
- [x] **U5:** `uisg promote <surfaceId>/<variantId> [--decision <ts>]`
      = promoteVariant + types regen + skeleton write + check in one
      command (proven end-to-end on timeline-undated-lane, then proof
      churn reverted). New decision files are `decision-<ts>.json`
      (no double prefix); `decisionFileFor()` resolves bare ts and
      legacy spellings for auto-promote/auto-demote/promote.
- [x] **U6:** soft score is reporting-only — it no longer decides
      PASS/FAIL/REGRESS (journey path absolute-slowness REGRESS
      removed); with a baseline it scores relative to baseline
      (2× slower = 0.5 component), without one against recalibrated
      targets (taskTimeMs 3000 → 30000 in `DEFAULT_POLICY` and
      `doc/uisg/policy.json`). REGRESS now fires only on hard-gate
      failure, visual regression vs baseline, or >2× baseline task
      time. Synthetic floor: run-synthesized evidence promotes only
      at ≥2 passed cells spanning ≥2 contexts; manifest evidence
      (waiver field added to `VariantEvidence`) exempt. Tests cover
      floor, relative scoring, slowed-variant REGRESS. Privacy gate
      remains the zero-failed-assertions proxy until §3.7 capture.
- [~] **U3 (partial):** deleted duplicate `skeleton` registry entry;
      deleted `seam-props`/`component-map` commands (capability folded
      into `types`, which generates all three artifacts); deleted
      `pr-bot`/`visual-diff` thin spawn wrappers (capability intact as
      `tsx scripts/pr-bot.ts` / `scripts/visual-diff.ts`; usage strings
      updated; revival = 1 wrapper file each). Live commands: 36 unique
      (was 39). **Kept, with reasons:** `predict` (unit-tested,
      `predict.test.ts`), `ai-generate` (TODO46 §3.10 accelerant 4,
      evidence-gated by §1 discipline), `auto-demote` (§4.1 drift
      story; rides §3.7 nightly). README command list is the curated
      §5 workflow set (+promote/types lines added), not exhaustive —
      full list is `pnpm uisg --help`. Remaining U3 work: revisit
      keepers only if still zero-footprint after §3.7 nightly lands.

Remaining after #20, in order: §3.1 dimension-scoped defaults (pilot,
unfreezes notesview promotions) → U9/M1 per-context default proof →
§3.4 label-only prune + legacy-promoted inventory (12 graph-promoted
without decision records: editormanager/ontologyview/matchitem
`dense`, mobile-property-editor ×2, settings-directory ×2, mapview
`map-pin-first`, propertyeditor `value-raw`, notesview
`sidebar-docked`+`board-scroll`, timeline `timeline-dated-only` —
grandfather-or-demote per §4.4, then check-enforced) → §3.2/§3.3 →
U7/U8 matrix flake/cost → §3.5 → §3.6–3.11. U7/U8 still untouched.


## 2d. Continuation #21 — §3.1 dimension-scoped defaults + U9/M1 (2026-12-09)

- [x] **§3.1 pilot (notesview):** `variantDimensions` side-map on the
      surface node — `sidebar` [docked/collapsed/tabs], `board`
      [scroll/fit], `density` [dense/compact/dense-ai/ai-dense-v2]
      (disjoint partition of all 9 notesview variants). Legacy
      `defaultVariant` = first dimension's default, unchanged.
      `validate` enforces: dimension variants declared + disjoint,
      defaults/contextDefaults in-dimension, legacy default in first
      dimension. Canonicalize preserves declared dimension order.
- [x] `board-fit-columns` **promoted** via `uisg promote` on the #19
      decision (`decision-decision-1796846070673`): board-dimension
      default = fit, legacy default stays `sidebar-docked`, initial
      mode unchanged (list). `promoteVariant`/rollback/archive are
      dimension-aware (`syncLegacyDefault`); unit-tested incl. the
      promoted-without-promotedAt legacy case.
- [x] **U9/M1:** board dimension carries `contextDefaults: {desktop:
      board-scroll}` — the promoted fit default applies at mobile/
      tablet widths from viewport alone (resolver mirrors
      LiveContext device thresholds: <600 mobile, <900 tablet;
      `reduced-motion` key also supported), desktop keeps scroll.
      No URL params: organize-notes mobile journey clicks Board in
      the shipped UI and asserts `[data-board-fit="true"]`; desktop
      spec asserts the contrary default. Unit tests stub innerWidth.
- [x] Runtime: `getSelectedVariant(surfaceId, dimension?)`,
      `getSelectedVariants`, `hasExplicitVariant`, per-dimension
      defaults in `getDefaultVariant(surfaceId, dimension?)`.
      Precedence per dimension: `variant.<surface>.<dim>` URL >
      legacy surface/global params (when in-dimension) > per-dimension
      env > surface env > contextDefault > dimension default.
      Legacy no-dimension resolution byte-identical;
      `data-uisg-variant` preserved (additive
      `data-uisg-sidebar/board-variant` attrs). ViewNavigation init
      split into sidebar/board/density appliers (board sets mode
      only when explicitly selected). NotesView renders from
      per-dimension reads. FlagsPanel/GraphEditor display dimensions;
      GraphEditor default-setting is dimension-aware. Dead duplicate
      hook `useUisgSurfaceVariant.ts` deleted (zero consumers).
- [x] Seam split: core `notesViewParamSpec.variant` →
      `sidebarVariant`/`boardVariant`/`densityVariant`; regenerated
      seam-definitions + `seamProps.ts` (merged enum gone) + skeleton.
- [x] Evidence survives: organize-notes desktop journey passes with
      `board-fit-columns` and `sidebar-collapsed` env variants.
      sidebar-collapsed remains candidate — promotion needs a fresh
      ≥2-context matrix under the U6 floor (queued §3.2/§3.4).

Remaining after #21, in order: §3.4 label-only prune + legacy-promoted
inventory (12 named in §2c; cap + decision-record check rules) →
§3.2 audit dimensions → §3.3 catalogue modelling → §3.5 context
cells → U7 flake / U8 matrix cost → §3.6–3.11. Caution tier (§3.9)
still blocked on a simulated-evidence producer.

## 2e. Continuation #22 — §3.4 label-only prune + legacy-promoted inventory (2026-12-09)

Rule used for every variant: live = resolver-read by a shipped
component, or a §3.2/§3.3-owned candidate; otherwise archived
(records stay in the graph as history; the runtime resolver treats
archived as undeclared). 49 records: 15 promoted / 5 candidate /
8 experimental / 21 archived.

- [x] **Check rules (§3.4 exit):** `analyzeGraph` now emits
      `variant-cap-exceeded` (>4 live experimental+candidate variants
      per surface, unconditional) and `promoted-without-decision`
      (every promoted variant needs a `decisions.jsonl`
      variant-promotion record; opt-in via `decisionRecords`, wired
      in `check` + `analyze --strict` so they agree). Two seeded
      regressions added (9/9): `promote-undocumented-variant`,
      `exceed-variant-cap`. `check` prints a `variant audit:` line;
      `validate` rejects dimensions listing archived variants;
      `archiveVariant` removes the variant from its dimension (empty
      dimension deleted).
- [x] **Legacy-promoted inventory (§4.4 decided: grandfather):**
      bulk records appended for the 12 named in §2c
      (editormanager/matchitem/ontologyview `dense`, mapview
      `map-pin-first`, mobile-property-editor ×2, settings-directory
      ×2, propertyeditor `value-raw`, notesview `sidebar-docked` +
      `board-scroll`, timeline `timeline-dated-only`), each marked
      `evidenceClass: grandfathered`, provisional, sampleCount 0,
      with the §3.4/§4.4 reason — they claim no evidence; records
      are required henceforth, check-enforced. Demotion rejected:
      several are sole defaults of generated surfaces.
- [x] **Archived as label-only (21):** notesview density four
      (`dense/compact/dense-ai/ai-dense-v2` — all mapped to the same
      app density; density dimension removed, `densityVariant`
      removed from core `notesViewParamSpec`, `applyDensityVariant`
      deleted; startup no longer force-sets compact density),
      help-system `contextual` (the other four render via
      `HelpSystemWrapper` branches — §1.6 corrected above; the
      unread localStorage help-variant write deleted),
      notecontextrail `dense` (single-variant label; its
      density-setting effect deleted), mobile-arrange-menu /
      mobile-context-rail / mobile-header / mobile-map `default`
      (planned-surface placeholders), describeitcomposer ×3
      (component renders per-prop but no shipped caller passes it;
      revival = wire + resolver-read, then unarchive),
      confirmationmodal `dense` (single-variant label; §3.3 models
      inline/typed), propertyeditor `dense` (copy-paste template
      label, no reader; `value-*` pair stays for §3.2), emptystate
      ×6 (`notes-search/map/timeline/chat/ontology/skills`; kept
      `notes-all/network/matches` — the three flow-backed contexts).
- [x] **Kept live, by the rule:** notesview sidebar ×3 + board ×2
      (render + §3.2 owns tabs/collapsed-promotion), match-card
      `compact` (baseline branch of MatchItem) + `popover-reason`
      (§3.2), mapview `map-list-first` (§3.2), propertyeditor
      `value-humanized` (§3.2), help-system ×4, emptystate ×3,
      all 15 promoted (3 with #19/#21 evidence records, 12
      grandfathered above).
- [x] **Verified:** `pnpm uisg check` CHECK OK (variant audit OK,
      seeded 9/9); `analyze --strict` 0 findings, exit 0; optimize
      291 tests; UI batched suites pass; tsc 0 (optimize/UI/core);
      core 1185/1186 (FaultInjection AI-timeout flake under parallel
      load; passes standalone, unrelated to this change);
      organize-notes desktop + mobile journeys pass, and desktop
      passes again with `sidebar-collapsed` env variant (evidence
      survives the density removal). Regenerated: variants export,
      seam-definitions, seamProps, selectionData, skeleton.

Remaining after #22, in order: §3.2 audit dimensions (sidebar-tabs
design note → map-list-first re-audit → value-humanized target-site
audit → popover-reason disposition) → §3.3 catalogue modelling →
§3.5 context cells → U7 flake / U8 matrix cost → §3.6–3.11. Caution
tier (§3.9) still blocked on a simulated-evidence producer.

## 2f. Continuation #23 — §3.2 audit dimensions done + U7 pulled forward (2026-12-10)

- [x] **sidebar-tabs: rendered + journey + decide PASS.** ADR 021
      (`doc/decisions/021-notesview-sidebar-tabs.md`): no
      `NoteHistoryRail` API change; `NotesView` renders a section
      tab bar (+ `ArrangeMenu`) in canvas modes instead of the rail.
      Journey env assertions desktop+mobile (rail absent, tabs bar
      visible, Trash tab returns rail in list mode). Matrix pair
      4/4 + 4/4 (candidate `matrix_00MXGT3J2KGQOQI7LA0K`, baseline
      docked `…00MXGT41KVRTBS34SS9G`) → decide PASS n=4
      (`decision-1796861808968`). Stays `candidate` — promotion is a
      separate step, queued with sidebar-collapsed.
- [x] **map-list-first: archived.** Premise re-audit: shipped
      `MapView` DOM-orders the empty-state overlay before the map
      container and renders Drop Pin only when points exist — defect
      already fixed. New journey test (no-location seed) asserts
      empty-first DOM order + zero Drop Pin. Archive record in
      `decisions.jsonl` (`variant-archive`); do not re-model.
- [x] **value-humanized: rendered + journey + decide PASS.** Audit:
      primary detail sites already format via `formatPropertyValue`
      (chips/cards/previews/badges); remaining raw dumps were the
      match detail lines in the hand `MatchItem` and — the shipped
      rail path — the generated `MatchCard` from the item template.
      Gated all nine template joins + hand twin on
      `surface.propertyeditor` (`data-uisg-value-variant` marker;
      editor inputs untouched). Unit proof (raw `2026-10-24` footer
      vs humanized `24 Oct 2026`); journey asserts formatted
      coordinates (`52.52, 13.405`, no raw dump) on the first card.
      Matrix pair 2/2 + 2/2 (candidate `matrix_00MXGTOZDRH0GIZ3LBTR`,
      baseline `…00MXGTQEGXD2EP5836BN`) → decide PASS n=2
      (`decision-1796862838510`). Stays `candidate`.
      Caution: `uisg generate --all` overwrites hand-edited
      panel/status components — regen per-surface, revert spill.
- [x] **popover-reason: archived.** Prune rule (§3.2): expanded-reason
      promoted/settled; popover never rendered, no later round
      unsettled it. Archive record in `decisions.jsonl`.
- [x] **U7 pulled forward (blocked §3.2 matrices twice).** Root
      causes: retain-on-failure traces race under parallel workers +
      retries (`browserContext.close: ENOENT …trace` — the exact #19
      flake, now triggered by the second organize test) → traces off
      for journeys/mobile projects; mobile specs hardcode relay
      `ws://localhost:7000` in settings → parallel workers
      contaminate each other → mobile project `workers: 1`.
      **Exit met:** 3 consecutive post-fix organize-notes matrix
      runs 4/4 clean, zero flakes.
- [x] **Verified:** `uisg check` OK (variant audit OK); optimize
      291 tests; UI batched suites pass; UI tsc 0. Variant store:
      49 records = 15 promoted / 3 candidate / 8 experimental /
      23 archived.

Remaining after #23, in order: §3.3 catalogue modelling → §3.5
context cells → U8 matrix cost → §3.6–3.11. Caution tier (§3.9)
still blocked on a simulated-evidence producer. Candidate
promotions pending separate ≥2-context promote steps:
sidebar-collapsed, sidebar-tabs, value-humanized (all decide-PASS).

## 2g. Continuation #24 — §3.3 catalogue, 2 promotions, §3.5 cells, §3.6 seams, §3.7 metrics+capture, §3.8 explain, §3.9 producer, U8 measured (2026-12-10)

- [x] **§3.3 catalogue complete.** 10 graph-only `experimental`
      variants modelled: confirmationmodal `inline-confirm`/
      `typed-confirm`, sharereviewmodal `side-panel`/`diff-review`,
      mobile-header `bottom-bar`/`palette`, ontologyview `merge`/
      `defer`, networkview `npub-display-name`/`trust-signals` (feed
      identity; rendering gated on §3.11 Tier-2 trust). Capture row
      corrected: `DescribeItComposer` has shipped caller
      (`TiptapEditor`) + resolver entry, but its promo variants
      (`pulse`/`tooltip`/`contextual-hint`) still render nowhere —
      stay archived until the component gates on variant (deferral
      recorded in §3.3 table). Every other row modelled or deferred
      with owner.
- [x] **Promotions landed (one-command each, `CHECK OK` in-command):**
      `notesview/sidebar-tabs` (decision-1796861808968, n=4,
      desktop+mobile — sidebar-dimension default now tabs) and
      `propertyeditor/value-humanized` (decision-1796862838510, n=2,
      desktop+mobile — plain default now humanized).
      `sidebar-collapsed` NOT promoted: its PASS predates U6 (2 cells,
      both desktop — 1 context) and tabs supersedes it as sidebar
      default; it stays the sole `candidate` variant, now also the
      §3.9 caution candidate (notesview `risk: caution`, below).
      Organize-notes desktop journey updated to the tabs default
      (effective-variant branch); mobile journey green unchanged.
- [x] **§3.5 context cells (3 of 5 dimensions proven).** Env-gated
      `NOTENTION_CONTEXT` assertions in existing specs (no new specs):
      RTL (`desktop-rtl`: ar locale → `dir=rtl`, rail right of list),
      reduced-motion (`desktop-a11y-high-contrast`: computed
      animation ≈0), keyboard-only (`desktop-expert-light`: real Tab
      → skip-link focus indicator; assert-free keyboard-navigation
      test fixed). Matrix runs serial (`--parallelism 1`; parallel
      mobile cells flake on shared relay — U7 class):
      `matrix_00MXGV1ISOAKP4RDOGTP` (rtl 2/2),
      `matrix_00MXGV8AOOOXHPL9UW37` (a11y 2/2),
      `matrix_00MXGV91T0UPRQHZG9A8` (expert-light 2/2); keyboard spec
      direct run 8 passed. Deferred with blockers: screen-reader
      (profile unreachable — array-condition matcher bug +
      identical profile strategies in `profileDefaults.ts`),
      low-bandwidth (no light variants exist to select).
- [x] **§3.6 seam refs.** New `seamRefs` validation in `uisg check`
      (`seam refs: OK`): every seam `components[]` resolves to a graph
      surface component or strategy component; every strategy
      `seamId` names a real seam and lists its component. Two
      unresolved components (`ArrangeMenu`, `MetaphorRenderer`) became
      planned surface nodes. Ontology side: `boolean`→new `toggle`
      widget (`BooleanWidget`), `relationship`→`contact-selector` in
      `WIDGET_MAPPING`; `uisg sync` now warns on attribute types with
      no widget mapping (0 today). Tests: seamRefs 6, core widgets 3.
- [x] **§3.7 nightly + metrics + capture.** Nightly recipe documented
      in `doc/uisg/README.md` (`--affected --shard i/4 --skip-cached`;
      verified shard arithmetic 168→42/shard in `--plan`; no CI
      workflow yet — cron/manual). All 13 planned metric nodes
      DELETED (zero edges, no producer data path — help/settings
      JSONL key sets verified; revival cost per metric in §3.7):
      graph metrics now 13, all implemented+wired, zero planned.
      Console/network capture: `seed()` listeners → per-run
      `capture.jsonl` → `bundleReporter` merge into `bundle.json`
      (proven: 70 console / 1740 network entries on a live cell);
      cell metrics carry `consoleErrorCount`/`networkFailureCount`;
      decide synth privacy gate is observation-backed when counts
      present (legacy bundles keep the proxy). `wallMs` added to
      matrix reports (U8).
- [x] **§3.8 explain + changelog landed.** `decide` writes
      `summary{contexts, cellCount, passedCellCount, per-surface
      variants/contexts}` into new decision files (legacy files
      unaffected). `uisg explain <surfaceId> [--json]` answers
      defaults (dimension-aware + contextDefaults), promotion
      records, latest-per-variant decisions, almost-won, missing
      evidence from graph + decision-*.json + decisions.jsonl only
      (verified on `surface.match-card` from committed artifacts).
      `uisg changelog [--out]` renders decisions.jsonl variant notes.
      Tests: explain 7 (+ decide summary), commands untested per
      house convention.
- [x] **§3.9 producer landed; promotion deferred (honest partial).**
      Surface `risk` added to type+zod schema; `surface.notesview`
      set `risk: caution` (organize-notes invokes caution
      `capability.note.trash-restore`). `simEvidence.ts` aggregates
      completed simulated runs → `decide --evidence` manifest;
      `manualA11yReview` recorded only from explicit attestation.
      `promoteVariant` now persists `simulated` provenance in
      decisions.jsonl. Gate tests prove: caution + simulated(2
      contexts) + attestation → promotable/provisional; without
      attestation → candidate; 1 context → not promotable.
      Remaining: first real emission needs a simulator relay run
      (ScenarioRunner is networked; no completions fabricated here),
      and promoting `sidebar-collapsed` flips the sidebar default
      away from tabs — a product call (§4.10), not an evidence step.
- [x] **U8 measured; batching waived with reasons.** Warm 2-cell
      walls from reports: 17s (parallel) – 50s (serial), within the
      ≤90s budget excluding first server boot; cold #19-era ~100s
      included pre-U7 flake retries. Batching cells into one
      Playwright invocation deferred: per-invocation env is read at
      module load by specs and bundles are attributed per invocation
      (reporter splitting is prerequisite work). `wallMs` now
      reported per matrix run.
- [x] **§3.11 audit table appended** (README2 Tier 0–3, 21 items +
      TODO45 §4.4 six): per item graph anchor or recorded gap with
      owner. Kernel-shaped items stay recorded gaps sequenced per
      TODO41 (§3.10 gates) — no blind graph-only nodes minted.
- [x] **Verified:** `uisg check` OK (incl. new `seam refs: OK`);
      optimize tests green (see §5 counts at commit); core widgets
      tests; UI tsc; organize-notes/keyboard journeys green;
      matrix context cells 2/2 ×3. Variant store: 59 records =
      17 promoted / 1 candidate / 18 experimental / 23 archived.
      Graph: 256 nodes (45 surfaces, 29 flows, 13 metrics).

Remaining after #24: §3.5 screen-reader + low-bandwidth cells
(needs matcher fix + distinct profile behavior / light variants) →
§3.9 first real simulated emission + caution promotion (product
call §4.10) → §3.7 CI workflow for the nightly recipe. §3.10
gated items unchanged. Caution surfaces stay candidate until the
promotion lands — stated, not faked.

## 2h. Continuation #25 — §3.5 cells complete, §3.7 CI workflow, §3.9 disposition decided (2026-12-10)

- [x] **§3.5 array-condition matcher fixed.** `conditionMatches` in
      `core/src/utils/resolutionUtils.ts`: array condition = subset test,
      scalar-vs-array = membership. Reference equality made the
      `a11yConstraints: ['screen-reader']` policy rule unmatchable in both
      live and static branches. Tests: direct semantics + live/static
      branches + DEFAULT_POLICY resolution in
      `ProfileRegistry.precedence.test.ts` (13/13; note: core tests import
      `@notention/core` from `dist` — rebuild core after src edits).
- [x] **Distinct, real profile selections.** Screen-reader profile:
      capture `quick-capture`→`property-form` (real capture-0 strategy,
      structured form), match `local-match-preview`→`match-card` (real
      match-0; the old id is registered nowhere). Low-bandwidth: match→
      `match-card`, capture stays `quick-capture` (local parse, no AI
      extraction payload). Resolver proof: SR live context → property-form
      via `rule-screen-reader`; degraded → `rule-low-bandwidth`; neither →
      policy fallback. Recorded gap: other profiles/experiment still name
      the phantom `local-match-preview`/`dashboard-local-match` ids and
      `StrategyResolver` has no component consumers, so profile selection
      is resolver-level only today (see Remaining).
- [x] **LiveContext emits `screen-reader`.** `LiveContextContext` reads
      `useAccessibility().settings.screenReaderOptimized` into
      `a11yConstraints` (previously "would go here"); provider is mounted
      above `LiveContextProvider` in App, settings UI mock covers tests.
- [x] **AccessibilityProvider startup race fixed (found by the SR cell).**
      The provider ignored `useLocalForage`'s loading flag and wrote
      defaults back before the async read resolved, clobbering stored
      accessibility settings on every load. Gated the hydrate effect on
      `!loading`. Debug spec (deleted) proved seeded storage now survives
      (`screen-reader-optimized` + `high-contrast` classes applied).
- [x] **§3.5 screen-reader cell.** `axe-audit.spec.ts` env-gated for the
      four contexts carrying `screen-reader` (desktop-a11y-high-contrast,
      desktop-novice-dark, mobile-novice-dark, tablet-multilingual):
      seeds the `notention-accessibility` store, asserts
      `screen-reader-optimized` on `<html>`, axe critical/serious stay 0.
      Direct Playwright run (matrix has no axe-audit flow: journey
      resolution errors `Cannot read properties of undefined (reading
      'journey')`; same direct-run precedent as #24 keyboard):
      NOTENTION_CONTEXT=desktop-a11y-high-contrast → **10/10 passed**.
- [x] **§3.5 low-bandwidth cell.** `organize-notes.spec.ts` env-gated
      `mobile-expert-degraded`: dispatches the app's own `sync-failed`
      event, asserts shipped `degraded-sync-failed` banner visible, journey
      continues behind it. Matrix run `matrix_00MXH4ZBFUQ9I20EX10Q`
      **2/2 passed** (desktop-spec cell executes the assertion; mobile-spec
      cell passed as-is), wallMs 34906. All 5 §3.5 dimensions now proven.
- [x] **§3.7 CI workflow landed.** `.github/workflows/nightly.yml`: cron
      03:23 UTC + workflow_dispatch, 4 parallel shard jobs running the
      documented recipe (`--affected --shard i/4 --skip-cached`), reports +
      bundles uploaded (14d retention), concurrency-protected. README
      nightly section updated (no longer "no workflow yet"). Local check:
      YAML parses; `--affected --shard 0/4 --skip-cached --plan` runs
      (40 cells). First scheduled run is GitHub-side; not executed here.
- [x] **§3.9/§4.10 disposition decided — no promotion, honestly.**
      First real simulated emission was assessed and NOT fabricated: the
      simulator (ScenarioRunner over relay) exercises note protocol, not
      rendered surface variants, so no run can attest
      `notesview/sidebar-collapsed` per-context; mapping scenario outcomes
      onto variant evidence would be invented data. `sidebar-collapsed`
      also lacks the human `manualA11yReview` attestation and its last
      PASS predates the U6 ≥2-context floor. Decision (§4.10): tabs stays
      sidebar default, collapsed stays sole candidate; §6 caution-tier
      alternative (honest candidate-only record) is the met criterion.
      Revisit only with a variant-rendering simulator + attestation.
- [x] **Verified:** `uisg check` CHECK OK; UI tsc 0; core precedence
      13/13 + profile 10/10; UI App + naturalLanguageCapture 8/8;
      direct axe+organize-notes 12/12 (non-context regression); matrix
      degraded cell 2/2. No graph/variant mutations in #25 (counts
      unchanged: 17 promoted / 1 candidate / 18 experimental / 23 archived).

Remaining after #25: §3.10 gated items unchanged (Gate-3-blocked flows).
Ungated-but-deferred: §3.3 Capture row (wire DescribeItComposer variant
gating, then render+assert to unarchive); phantom strategy ids in remaining
profiles/experiment + StrategyResolver consumer wiring (resolver-level
only until a component consumes it); §3.9 revisit needs variant-rendering
simulator + human attestation. §3.5/§3.7/§3.8 closed.

## 2i. Continuation #26 — §3.3 Capture wired+promoted, phantom strategy ids purged, legacy-12 partially paid (2026-12-10)
- [x] **§3.3 Capture row closed.** `DescribeItComposer` gates on
      `surface.describeitcomposer` via `useSurfaceVariant`:
      `contextual-hint` (unarchived, redefined from the dead promo
      claim) renders ontology-derived hint chips in the empty state —
      click inserts `<label>: ` into the draft; `static-hint` (new
      `experimental` baseline) keeps the prior static text. Root
      carries `data-uisg-variant`. Unit proof in
      `naturalLanguageCapture.test.tsx` (chips render+insert; static
      keeps prior text; 9/9). Host journey: orphaned
      `describe-it.spec.ts` renamed to `capture-and-edit.spec.ts` —
      `flow.capture-and-edit` now resolves a hand-built journey in
      matrix instead of the skeleton fallback (skeleton file deleted).
      The orphan had rotted: entry click targeted the sidebar
      `New note` button, which no longer opens an editor from the
      empty workspace; spec now clicks the empty-state
      `Create your first note` CTA. Env-gated variant assertions
      added (marker + chips visible / static text, no chips).
      Matrix pair 2/2 + 2/2 (candidate
      `matrix_00MXHEZL892SEKMRZW0J`, baseline static-hint
      `…00MXHEW89ZOZJBN1MCQ`, desktop+mobile contexts) → decide PASS
      n=2 (`decision-1796898532653`, score 1.00) → promoted
      one-command (`CHECK OK` in-command); `contextual-hint` is now
      the surface default, `static-hint` stays selectable baseline.
      `pulse`/`tooltip` stay archived: they are `DescribeItPromo`
      variants mis-attached to this surface; the promo component
      remains unmounted (recorded, not wired — see Remaining).
- [x] **Phantom strategy ids purged (§2h Remaining).** `match-0`
      registers exactly one strategy (`match-card`); every
      `DEFAULT_PROFILES` MATCH selection now names it (core
      `profileDefaults.ts`: default/compact/guided/accessible/
      keyboard-only/rtl/reduced-motion). `match-display-v1`
      experiment: both arms → `match-card`, descriptions record the
      arms are inert until variant-param experiments exist (the old
      detailed/compact arms named unregistered strategies and could
      never resolve intentionally). Core rebuilt (tests import
      `dist`); `profile.test.ts` expectation + dedupe-by-strategyId,
      precedence test asserts every profile MATCH selection is
      registered (24/24). Dead duplicates deleted:
      `ui/src/constants/profiles.ts` (zero importers; barrel export
      removed) and `ui/src/components/StrategyResolver.tsx` (zero
      importers — hooks `useStrategy`/`useSurfaceVariant` remain the
      consumed API). Optimizer integration fixture ids renamed off
      the phantoms (`match-card` / `match-card-compact`).
      StrategyResolver *component* consumer wiring stays deferred
      with reason: no seam renders multiple strategies today
      (match has one registered strategy), so profile selection
      remains resolver-level by structure, not by omission.
- [x] **Legacy-12 debt partially paid (§6).** Audit per variant
      (component gate present?): gate-or-archive applied to the
      four sole live variants no component reads —
      `ontologyview/dense`, `editormanager/dense`,
      `matchitem/dense`, `mapview/map-pin-first` archived with
      `variant-archive` records (§4.4 grandfathering superseded for
      these four only; records state revival = gate then
      render+assert). Remaining 8 grandfathered, now recorded with
      reasons: `mobile-property-editor` ×2 (surface+flow planned,
      §3.10 gated — nothing renders to evidence yet),
      `settings-directory` grouped+wizard (generated surface;
      wizard flow planned/gated §3.10), and four baseline variants
      whose evidence already exists as the baseline cells of their
      surfaces' decision files — `notesview/sidebar-docked`,
      `notesview/board-scroll`, `timelineview/timeline-dated-only`,
      `propertyeditor/value-raw` (the last gates rendering in
      `MatchItem`/`MatchCard`, unit-proven since #23).
- [x] **Verified:** `uisg check` CHECK OK (incl. in-promote);
      optimize 311 tests; core profile+precedence 24/24; UI tsc 0;
      composer unit 9/9; ProfileSettings+paramFlow+App 12/12;
      capture-and-edit direct (default now contextual-hint) +
      organize-notes 3/3. Variant store: 60 records = 14 promoted /
      1 candidate / 19 experimental / 26 archived. `uisg explain
      surface.describeitcomposer` reconstructs default + PASS from
      committed artifacts alone.

Remaining after #26: §3.10 gated items unchanged (Gate-3-blocked
flows; legacy mobile-property-editor + settings wizard evidence
rides them). Ungated-but-deferred: orphan-spec remapping audit
(`publish.spec`↔`publish-gate`, `settings.spec`, `mobile.mobile`
vs mobile flows — capture-and-edit was the first; the rest are
skeleton-fallback flows in matrix today); `DescribeItPromo`
unmounted dead surface (mount decision or delete with its
generated test); StrategyResolver component consumer (needs a
multi-strategy seam to consume). §3.9 revisit unchanged (§4.10).

## 2j. Continuation #27 — orphan-spec remapping audit closed, publish confirmation plumbing fixed, DescribeItPromo deleted (2026-12-10)
- [x] **Orphan-spec remapping audit closed (§2i Remaining).** Per-spec
      disposition, verified by direct runs + matrix:
  - `publish.spec.ts` → `publish-gate.spec.ts` (git rename; copy rot
    repaired against current UI: "Review this share" heading,
    "Share with the Nostr network" button, non-exact dialog content,
    `Published` button no longer header-scoped). Direct PASS;
    matrix hand-built 1/1 (`matrix_00MXHHJFRT8VWCXX2BB8`,
    desktop/default/desktop-1440). No variant assertions added:
    sharereviewmodal `side-panel`/`diff-review` stay graph-only
    experimental and the component carries no variant gate/marker —
    env assertions would fabricate a rendering difference.
  - `settings.spec.ts` split by flow: `settings-task.spec.ts`
    (relay persist + theme/developer persist) and
    `settings-wizard.spec.ts` (no-hijack + Skip). Flows stay
    `planned` (§3.10 gated); files now match flow journey names, so
    matrix preview cells resolve hand-built (`--plan` verified).
    Direct 4/4.
  - `mobile.mobile.spec.ts` split where tests honestly map:
    `mobile-context-rail.mobile.spec.ts` (detail test strengthened
    with select-tab: Matches tab selected + `Respond` visible — the
    rail renders no `tabpanel` role) and
    `capture-and-edit.mobile.spec.ts` (capture test repaired:
    empty-state `Create your first note` CTA, same entry rot as
    #26 desktop). The remainder (header chrome; canvas-mode return)
    stays in `mobile.mobile.spec.ts` as a direct-only orphan
    recorded here: no 1:1 flow exists — `flow.mobile-header` steps
    (tap-hamburger/sidebar-opens) are unexercised (no hamburger in
    the current mobile header) and canvas mode is not
    `flow.mobile-map` (open-map/tap-fab/geolocation). Canvas
    assertion scoped to `notesview-tabs-bar` (sidebar-tabs added a
    second exact "Canvas" label). Mobile direct PASS (2/2 + 1/1 +
    1/1 across the three files).
  - Hand-built coverage: implemented flows 10/17 (was 8/17).
    Skeleton-only remainder recorded under Remaining below.
- [x] **Publish confirmation plumbing bug fixed** (blocked the
      publish-gate success path above). Reproduced:
      `PrivacyError: Publication cancelled - share not confirmed`.
      Root cause: the review modal confirmed, but
      `usePublish.publishNote` minted a fresh unconfirmed
      `ShareRequest` and `NostrNetworkProvider.sendShare` called
      `publishNoteToNostr` with no prompt callback, so the gate
      re-cancelled every private→public UI publish. Fix threads
      `confirmed` through `ShareRequest`/`createShareRequest` →
      registry → provider → `PublishOptions` (prompt skipped only
      when the caller confirmed); `useEditorPublishing` passes
      `{confirmed: true}` only after `reviewShare` resolves true
      (its sole `publishNote` callsite). Core `publish.test.ts`
      +2 (unconfirmed rejects; confirmed publishes); core network
      177/177; core dist rebuilt.
- [x] **DescribeItPromo deleted** (§2i Remaining). Generated
      component + props + `useDescribeItPromo` hook + generated
      test removed: zero mount importers, source surface
      `surface.describe-it-promo` absent from the graph since
      #20/U2, its variants (`pulse`/`tooltip`) already archived
      #26. Barrel export removed; `uisg check` generated-surfaces
      rule green post-deletion. Note: `doc/uisg/scan.json` still
      references it — the file is stale in many respects since
      2026-12-03 and regen is ~2.3k lines of churn, not
      check-enforced; deferred (see Remaining).
- [x] **StrategyResolver component consumer re-verified**
      deferred-by-structure (§2i): one `createComponentStrategy`
      callsite (match seam), no multi-strategy seam exists, so
      profile selection stays resolver-level. No code change.
- [x] **Verified:** `uisg check` CHECK OK; optimize 311 tests;
      core network 177/177; UI tsc 0; UI batched suites all pass;
      publish-gate direct 1/1 + matrix 1/1; settings direct 4/4;
      mobile direct 4/4 (3 files); matrix `--plan` shows
      settings-task/settings-wizard/mobile-context-rail/
      capture-and-edit(.mobile) hand-built. Variant store
      unchanged: 60 = 14 promoted / 1 candidate / 19 experimental
      / 26 archived.

Remaining after #27: §3.10 gated items unchanged (legacy
mobile-property-editor ×2 + settings-directory grouped/wizard
variant evidence still rides gated surfaces/flows — the settings
*journeys* are hand-built files now, the flows/surfaces remain
planned). Implemented skeleton-only flows (7): help-system-
completion, mobile-arrange-menu, mobile-map, mobile-header,
capture-and-edit-keyboard, capture-and-edit-palette,
ontology-conflict — the last three have a single degenerate
`seed` step; hand-built journeys are owed when steps are modelled
honestly. `mobile.mobile.spec.ts` direct-only (above). `scan.json`
stale-regen deferred (not check-enforced). StrategyResolver
component consumer (needs a multi-strategy seam). §3.9 revisit
unchanged (§4.10).

## 2k. Continuation #28 — 4 skeleton-only flows hand-built (help/ontology/keyboard/palette), help selection plumbing fixed, scan regenerated (2026-12-10)
- [x] **Four implemented skeleton-only flows hand-built:**
  - `flow.ontology-conflict`: seed a type-mismatched property
    (`employees='many'` vs the number-typed ontology attribute) →
    Conflicts tab lists it ('Not a number'). Direct + matrix PASS.
  - `flow.capture-and-edit-palette`: the palette registers no plain
    New Note action (`useCommands` has zero callers; registered
    capture actions are Focus Capture/New Task/New Journal Entry),
    so the journey runs Ctrl+K → New Task → title → Add detail
    (`employees=12`) → property saved. Direct + matrix PASS.
  - `flow.capture-and-edit-keyboard`: capture test extracted from
    `keyboard-navigation.spec.ts` (that file stays the §3.5 cell)
    and extended with a keyboard-only property add (Tab-loop to
    Add detail, Enter, Tab to key/value inputs, Enter submits;
    zero mouse targets). Direct + matrix PASS.
  - `flow.help-system-completion` (partial, honest): open → browse
    → select rendered step 1 → rate. Reaching this required three
    shipped-UI fixes: (1) `useHelp` `currentTopicId` was per-hook
    state, so sidebar/renderer/card each owned disconnected
    copies — now module-level external store
    (`useSyncExternalStore`); (2) `HelpSidebar` topic clicks called
    only an `onTopicSelect` prop no parent passes — now calls
    `setCurrentTopic`; (3) `TopicLoader.loadTopic` cached under
    `en:<id>` while readers key by `<id>`, so full topics never
    cached and `getTopic` returned step-less index entries
    (crashing `HelpTopicCard` on `steps[0]`) — cache key unified,
    card access optional-chained. **Complete-steps remains
    blocked:** `StepExecutor` auto-clicks guided-tour targets
    (`quick-capture-button/-editor/-save`, validation
    `note-item-0`) that exist in no shipped view, so action steps
    fail and Continue stays disabled; completing a topic awaits
    executor navigation/spotlight redesign (product work).
- [x] **Mobile-3 flows audited, remain skeleton-only with per-flow
      blockers:** `mobile-header` tap-hamburger targets only the
      unmounted generated `HeaderMobile` (shipped `Header` has no
      hamburger); `mobile-map` tap-fab/use-geolocation have no
      shipped targets (`MapView` contains no FAB or geolocation);
      `mobile-arrange-menu` open step is feasible (`arrange-trigger`
      in shipped `ArrangeMenu`) but swipe-to-reorder has no shipped
      equivalent (the menu selects mode/sort). Surfaces stay
      `planned` with generated components unmounted while flows say
      `implemented` — journeys owed with graph steps remodelled to
      shipped interactions.
- [x] **scan.json regenerated** (#27 deferral closed; writers only,
      no readers; `DescribeItPromo` refs now 0). Also fixed
      malformed `ui/public/topics/en/metaphor-plugins.json`
      (trailing comma; the only unparseable topic file — its fetch
      failure spammed help-init console errors).
- [x] **Matrix parallel-dev-server race recorded:** default
      parallelism against the Vite dev server fails every cell but
      the first at ~2s (strictPort webServer spawn race; solo and
      `--parallelism=1` pass). Nightly CI runs the preview build
      and is unaffected; local fix = sequential cells or a warm
      server. Pre-existing, not introduced by the new journeys.
- [x] **Verified:** `uisg check` CHECK OK; optimize 311; UI tsc 0;
      UI batched suites all pass; core publish tests (post-rebuild
      dist) pass; direct PASS for all 4 new journeys
      (+ trimmed keyboard-navigation 8 passed/1 skipped);
      matrix `--parallelism=1` 4/4 PASS
      (`matrix_00MXHM3J2SVCJOK0NLCD`); `--plan` hand-built for all
      4. Implemented hand-built coverage now 14/17 (was 10/17).

Remaining after #28: §3.10 gated items unchanged (legacy
mobile-property-editor ×2 + settings-directory grouped/wizard
evidence still rides gated surfaces/flows). Skeleton-only
implemented flows (3): mobile-header, mobile-map,
mobile-arrange-menu — step remodelling to shipped interactions
owed (above). Help complete-steps blocked on StepExecutor
target/navigation redesign. Graph steps for keyboard/palette/
ontology flows remain seed-only stubs (graph modelling debt;
journeys prove the outcomes). `mobile.mobile.spec.ts`
direct-only. StrategyResolver component consumer (needs a
multi-strategy seam). §3.9 revisit unchanged (§4.10).

## 2l. Continuation #29 — mobile-3 remodelled to shipped interactions (17/17 hand-built), graph steps for 9 flows remodelled (2026-12-10)
- [x] **Mobile-3 hand-built against shipped UI (premise corrections recorded):**
  - `flow.mobile-header`: no hamburger exists in shipped mobile UI (the
    note list/rail is the mobile home; a mode surface carries its own
    `lg:hidden` bar). Journey extracted from `mobile.mobile.spec.ts`:
    canvas fills screen → tap `Notes` → rail visible, grid gone. Flow
    renamed/outcome remodelled to the back-navigation. Direct + matrix PASS.
  - `flow.mobile-map`: no FAB/geolocation in shipped `MapView`; the
    shipped interaction is marker → popup → View Note. Journey seeds a
    `location` property in parseable `lat,lng` form, opens
    `#/notes?mode=map`, clicks the Leaflet marker, follows `View Note →`,
    asserts the located note opens. Direct + matrix PASS. Observed:
    `MapView`'s Drop Pin button dispatches `drop-pin`, which has no
    listener anywhere in `ui/src` (dead control; journey asserts its
    visibility only — product fix owed, see Remaining).
  - `flow.mobile-arrange-menu`: no swipe-to-reorder; shipped arranging
    is the `ArrangeMenu` popover. Journey seeds two notes (newer first
    under default Updated-desc), opens the menu, picks `Title A–Z`,
    asserts trigger label and rail order flip. Direct + matrix PASS.
- [x] **Graph steps remodelled for 9 flows** (nodes 256→268, edges
      276→301; skeleton + README counts regenerated via `uisg skeleton
      --write` + `sync --apply`; dead-end/unasserted-result findings
      raised during the remodel fixed by modelling terminal steps as
      results with renders/state assertions): mobile-header/map/
      arrange-menu/context-rail (planned bogus targets → shipped
      targets from the hand-built specs), `capture-and-edit` (steps now
      mirror the describe-it spec, superseding the page-add-detail
      modelling), `help-system-completion` (`complete-steps` →
      `track-guided-progress`; guided-step completion itself remains
      blocked, §2k), and the seed-stub flows `ontology-conflict`,
      `capture-and-edit-palette`, `capture-and-edit-keyboard` (single
      `registered` seed steps replaced with the specs' real steps).
      Every implemented flow's steps are now `implemented` with real
      targets — graph modelling debt from #28 paid.
- [x] **`mobile.mobile.spec.ts` trimmed** to its one remaining
      direct-only test (composer/no-bottom-bar); its mode-surface test
      moved to the `mobile-header` journey (no duplication).
- [x] **Verified:** `uisg check` CHECK OK; optimize 311 passed; UI tsc
      0; UI batched suites pass; direct PASS for the 3 new mobile
      journeys (+ trimmed `mobile.mobile.spec.ts` 1/1); matrix mobile
      4/4 PASS (`matrix_00MXHOD2RDFXEYBJU5FH`, incl. context-rail
      post-remodel); matrix desktop remodelled flows 6/6 PASS
      (`matrix_00MXHO9IJGMM5WVLAK61`). Implemented hand-built coverage
      now **17/17** (was 14/17); skeleton-only implemented flows: 0.

Remaining after #29: help complete-steps still blocked on StepExecutor
target/navigation redesign (§2k). `mobile.mobile.spec.ts` direct-only
(1 test, orphan-by-design). Registered DevBridge journey specs in
`optimize/src/journeys.ts` for the remodelled flows still encode
pre-remodel interactions (e.g. `hamburger-menu`, `map-fab`); no gate
executes them (check/matrix run graph + hand-built specs) — sync or
retire owed. MapView Drop Pin `drop-pin` event has no listener (dead
control). StrategyResolver component consumer (needs multi-strategy
seam). §3.10 gated items unchanged; §3.9 revisit unchanged (§4.10).

## 2m. Continuation #30 — help completion unblocked, drop-pin capture wired, registered-journey debt closed (2026-12-10)
- [x] **Help dead-end fixed (`HelpStepRenderer` + `ProgressStore.advanceStep`):**
      a failed action step previously disabled its own button (labelled
      Skip but `disabled`, with `handleSkip` defined yet unreachable) and
      validation failure offered only Try Again. Executor lifecycle was
      also broken: `startTopic` was never called (every step failed
      "No topic started"), topic switches never restarted the executor,
      an auto-execute effect double-executed steps, and the displayed
      index read `useHelp` progress while navigation mutated only the
      executor. Now the executor owns navigation (display index from
      executor context, seeded/resumed from progress, persisted via
      `advanceStep` on skip without marking completed; core test added),
      failed steps expose working Skip, and manual Continue/Skip
      replaces the broken `autoAdvance`. The journey proves open →
      browse → select → advance all 4 steps → `Topic Completed!` →
      rate (direct + matrix PASS); graph steps updated
      (`track-guided-progress`, `complete-topic-steps`, `rate-topic`;
      nodes 271, edges 309). **Honest boundary:** guided-action targets
      (`quick-capture-*`, `note-item-0`) exist in no shipped view, so
      those steps skip (recorded abandonment) — performing the guided
      actions (spotlight + user action + shipped-UI validation) remains
      product redesign.
- [x] **Drop-pin capture wired:** `useMapView` attaches the Leaflet
      click → `drop-pin(lat,lng)` at map init; the Drop Pin button
      captures at the current map center (was a fake `{0,0}` dispatch);
      `MapView`'s dead `useCallback`/`mapRef` removed. `NotesView`
      listens and creates a located note (`location` property) opened
      in the editor. `mobile-map` journey extended: map-click capture →
      editor, captured note renders as a second marker, Drop Pin center
      capture (direct + matrix PASS); graph capture steps added.
- [x] **Registered-journey debt closed:**
  - File-backed specs synced to graph steps and verified via the
    optimize project (serial runs; parallel optimize specs interfere —
    pre-existing): `ontology-conflict` fixed by removing the
    `route.view` wait (DevBridge state has no such transition; the
    conflicts paths were already correct); `capture-and-edit` rewritten
    to the describe-it flow (`Accept budget` role target;
    `note.propertyIndex.budget` = `["900"]`); `capture-and-edit-palette`
    rewritten (New Task option click → Add detail dialog,
    `employees=12`). golden-path/publish-gate regression PASS.
  - No-file stale registered specs **retired** (mobile-header/map/
    arrange-menu/context-rail, help-system-completion,
    capture-and-edit-keyboard): their targets and state paths
    (`hamburger-menu`, `map-fab`, `view.active`, `help.currentTopic`…)
    exist in no shipped UI or DevBridge state (`SemanticState`:
    route/note/matches/conflicts only), and hand-built specs + graph
    steps are the record. Deletion required updating the journey-link
    invariant: new `journeyLinks` helper (registered ∪ hand-built
    `ui/test/journeys` basenames) satisfies flow links in check/
    analyze/sync, with `scanJourneys` counting linked graph journeys;
    unit tests added (optimize 313 = 311 + 2).
- [x] **Verified:** `uisg check` CHECK OK; optimize 313 passed; core
      1198 passed; UI tsc 0; UI batched suites pass; direct PASS help +
      mobile-map; matrix help 1/1 (`matrix_00MXHSCQMXRZNGXZVASP`),
      mobile-map 1/1 (`matrix_00MXHSD3F2YQU5FXWOF2`); optimize project
      serial PASS for the 5 file-backed registered journeys.

Remaining after #30: performing guided help actions (spotlight/user
action redesign; completion now works via honest skips).
`mobile.mobile.spec.ts` direct-only (1 test, orphan-by-design).
Registered specs for planned flows (settings ×2, help ×5,
mobile-property-editor) still encode fictional targets — draft executor
candidates with no runner files; sync-or-retire when those flows
unblock (§3.10). StrategyResolver component consumer (needs a
multi-strategy seam). §3.10 gated items unchanged; §3.9 unchanged.

## 2n. Continuation #31 — planned-flow registered specs synced/retired, help search+video plumbing fixed, U3 completed, mobile orphan folded (2026-12-10)
- [x] **Registered planned-flow specs closed (§2m Remaining): sync 5,
      retire 4.** Per-spec audit of every target/state path against
      shipped UI + DevBridge (`SemanticState`: route/note/editor/
      matches/conflicts only — no `help.*`/`settings.*` paths exist, so
      fictional state waits became `assertVisible` consequents; new
      `JourneyBuilder.assertVisible` in `journeyFactory.ts`):
  - **Synced + serial PASS** (new file-backed runners
    `ui/test/optimize/<id>.journey.ts`, optimize project `--workers=1`):
    `help-search` (fill `first note` → `search-result-create-first-note`
    → `step-next` visible), `help-video` (sidebar topic →
    `topic-video-play` → `help-video-player`), `help-progress`,
    `settings-task` (deep link `#/settings/appearance` — the landing
    route is hijacked by the first-run wizard; role-button Dark),
    `settings-wizard` (fresh seed mounts wizard; 5× `wizard-next` +
    `wizard-finish` on step 6).
  - **Retired** (registration deleted; graph `journey` link removed so
    no stale-link finding; flows stay `planned` per §3.10):
    `help-interactive` (no topic JSON carries `interactiveDemo`, so
    `topic-demo-start` renders for no topic), `help-contextual` (draft;
    no contextual-prompt UI or state exists), `mobile-property-editor`
    (targets fictional; `PropertyEditorMobile` is unmounted shipped),
    `help-video-captions` (sync attempted: captions button renders only
    when `metadata.captionsUrl` exists and no `/videos/*.json` assets
    ship, so it can never render — revival = ship video metadata
    assets, then restore spec + link).
  - Untouched, same procedure owed: `empty-state-*` ×3 registered specs
    (targets real — `empty-state-primary-cta` ships in `EmptyState`;
    `note.title` state plausible) when §3.10 empty-state flows unblock;
    registered specs for implemented flows with hand-built specs
    (match-and-respond, next-steps, organize-notes, network-discover,
    backup-and-restore, skill-approval) still have no runner files.
- [x] **Help search/video plumbing fixed** (dead ends found by the sync
      runs; the synced specs were their first executors):
  - `HelpSearch` selection never opened a topic: live
    `HelpSystemWithVariant` rendered `<HelpSearch />` without
    `onResultSelect` (click only filled the query with the title). Now
    wired to `useHelp.openTopic` (`HelpSystemWrapper.tsx`).
  - `HelpVideoPlayer` never mounted: `topicId ? currentTopic : undefined`
    gated on a prop no caller passes (now defaults to the open topic);
    mount effect deps `[player]` missed the `<video>` element appearing
    after topic selection (now `[player, videoId]`); missing-metadata
    `loadVideo` rejection no longer `console.error`s (no video assets
    ship; `fetchMetadata` already treats absence as null).
  - Boundary: player + controls render; actual playback needs shipped
    `/videos/<id>.json` + media (none exist — see captions retirement).
- [x] **U3 completed (§2b).** Footprint audit of all 38 live commands;
      §2c's revisit trigger met (nightly landed #25 and invokes neither
      keeper). Deleted `ai-generate` (command + `ai-generate.ts`
      module; accelerant-4 revival = restore from git history) and
      `auto-demote` (command only; `decide`/`variants` modules remain;
      revival = 1 file). Kept on evidence: `predict` (unit-tested),
      `reducer` (generated `ui/src/hooks/reducers/*` consumed by
      `useFlowState`), `baselines` (`decide` reads
      `doc/uisg/baselines`), `adopt` (documented in `doc/uisg/README`).
      Live commands 38 → 36; README stays the curated §5 set (§2c).
- [x] **`mobile.mobile.spec.ts` folded:** its sole test (mobile home
      chrome) is now the second test in `mobile-header.mobile.spec.ts`;
      orphan file deleted (`mobile` journey id had no graph link;
      check green, direct 2/2).
- [x] **Dispositions made precise (no code):**
  - StrategyResolver consumer: the capture seam *has* two same-seam
    strategies (`quick-capture`, `property-form`) but incompatible
    props (capture-shaped vs editor-shaped) and `QuickCapture` is
    unmounted shipped; elicit's second strategy (`inline-detail`) is a
    `() => null` placeholder. Revival = unify one seam's props contract
    + shipped mount (or an adapter component). `useSeamStrategy`/
    `useResolvedStrategy` remain unconsumed by shipped components
    (`ProfileSettings`/`useFeedbackNote` consume `useStrategy` for
    profile/settings, not variant rendering).
  - Guided help actions: blocker refined — `HelpView` is a
    route-replacing view, so executor DOM actions run in a document
    where target views are unmounted. Redesign = overlay help mount or
    navigate-and-return executor support (unchanged from #30).
- [x] **Verified:** `uisg check` CHECK OK (skeleton regen after link
      removals; dead modules 0); optimize 313 passed; UI tsc 0; UI
      batched suites pass; optimize serial PASS ×5 (help-search,
      help-video, help-progress, settings-task, settings-wizard);
      direct PASS mobile-header 2/2 + help-system-completion 1/1.
      Core untouched.

Remaining after #31: guided help actions (overlay/navigate-return
redesign, above). Registered-spec sync-or-retire for empty-state ×3
and for implemented flows' runner-less specs (same procedure; §3.10
gates the flows). StrategyResolver revival conditions above.
`mobile-header` folded test is matrix-selectable via its flow.
§3.10 gated items unchanged; §3.9 unchanged.

## 2o. Continuation #32 — runner-less registered specs closed (sync 4, retire 5), skeleton-preview failure observed (2026-12-10)
- [x] **Last runner-less registered specs closed (§2n Remaining).**
      Audit vs shipped UI + `SemanticState` (route/note/editor/review/
      validation/dialogs/pendingConfirmations/matches/conflicts — no
      `nextSteps`/`networkFeed`/`notes`/`arrange-dialog`/`notesMode`/
      `notesSection`/`exportBlob`/`skill*` paths exist):
  - **Synced + serial PASS** (new file-backed runners): `next-steps`
    (strip visible → exact-name `Add` (avoids Add-detail strict-mode
    collision) → `Edit detail` dialog consequent; missing-property
    apply *opens the editor*, it does not apply — `useNextSteps`
    handler), `empty-state-notes-all` (firstNote preset CTA → Note
    title editor; `createNote` title is `''`, not `'New Note'`),
    `empty-state-network` (rewritten to shipped semantics:
    `network-empty-shortcuts` → `Create a note to publish` →
    `first-note-shortcuts`; the real CTA carries no
    `empty-state-primary-cta` testid), `backup-and-restore`
    (`#/settings/data` deep link; `Export JSON` click).
  - **Retired** (registration deleted; hand-built specs remain the
    matrix record so graph journey links stay satisfied):
    `match-and-respond` (sync attempted: seed-geometry `matches.length`
    is real and `Show explanation` (Matches-tab label; `Why this
    match?` is the rail `MatchItem` variant) + `Respond` work, but
    respond creates+selects a response note whose status stays `open`
    — `note.status='matched'` never lands within 15 s; golden-path
    executor spec + hand-built mobile spec already prove respond),
    `organize-notes` (`arrange-dialog`/`notesMode`/`notesSection`
    fictional ×5; hand-built + remodelled graph steps are the record),
    `network-discover` (`networkFeed`/`notes` fictional; premise needs
    a post-seed relay publish the executor cannot perform),
    `skill-approval` (`skillDialogOpen`/`Complete` fictional;
    `skill-test-run` ×N cards ambiguous under executor `Target`
    semantics; hand-built proves the full path),
    `empty-state-matches` (no `matches` view exists — `View` union is
    notes/settings/uisg-dev/help; graph journey link removed, flow
    stays planned §3.10).
  - Zero runner-less registrations remain: all 14 `journeys.ts`
    registrations have file-backed runners (16 non-skeleton runner
    files incl. mcp-contract/replay).
- [x] **Observed, not fixed (pre-existing since #29):** skeleton
      preview execution for remodelled flows fails serially
      (`match-and-respond`: skeleton journey expects
      `skeleton-run-step.*` testids the `GeneratedSkeleton` preview
      never renders). Evidence unaffected (matrix resolves hand-built
      first); fix = preview run-step support — separate scope.
- [x] **Verified:** `uisg check` CHECK OK (skeleton regen); optimize
      313 passed; UI tsc 0; optimize serial PASS ×4 (next-steps,
      empty-state-notes-all, empty-state-network, backup-and-restore).
      No ui/src logic changes (GeneratedSkeleton regen only) —
      batched UI suites not re-run; core untouched.

Remaining after #32: guided help actions (overlay/navigate-return
redesign). Skeleton-preview run-step support (above). StrategyResolver
revival conditions (§2n). Registered-spec debt category closed.
§3.10 gated items unchanged; §3.9 unchanged.

## 2p. Continuation #33 — skeleton-preview run-steps fixed, guided help actions performable (create-first-note), StrategyResolver disposition re-verified (2026-12-10)
- [x] **Skeleton-preview run-step support (§2o observed failure).**
      Root cause: graph steps remodelled in #29 carry `target`, not
      `action`, so `SkeletonRenderer` rendered no run button for any
      effect step (all 6 effect steps verified action-less), while the
      journey compiler clicks `skeleton-run-${step.id}` for the first
      effect step. Fix: renderer renders the run button when the step
      has an action *or* an effect (label falls back to `run`);
      confirmation routing unchanged. Unit proof
      (`ui/src/tests/dev/SkeletonRenderer.test.tsx`, 2/2: action-less
      effect step fires; confirmation-required step routes through the
      modal before firing). Serial optimize PASS 7/7 (match-and-respond,
      next-steps, network-discover, organize-notes, backup-and-restore,
      skill-approval, publish-gate guard-only). #32 observation closed.
- [x] **Guided help actions performable — overlay mount (§2m Remaining).**
      `MainView` help branch now mounts `NotesView` underneath a fixed
      right help panel (`help-overlay`, scrollable), so executor targets
      in shipped views stay in the document; route/testids unchanged
      (help-search/video/progress optimize runners pass serially 3/3,
      axe-audit 10/10). `Header.createNote` no longer flips
      `activeView` to notes while help is open (it unmounted the
      overlay mid-tour; the note still creates+selects underneath).
      Topic `create-first-note` (en+es, core + `ui/public` copies)
      remodelled from fictional `quick-capture-*` targets to shipped
      interactions: click `new-note-button` (Header testid added) →
      fill `note-title-input` (PageTitle testid added) → validate
      `note-item-selected` (selected `NoteListItem` testid added).
      Executor `fill` fixed for React controlled inputs: native
      prototype setter bypasses React's value tracker before the
      input/change dispatch (core tests 2/2). The hand-built journey
      now proves the guided actions with **zero skips**: title filled
      in the shipped editor, created note selected in the list with
      that title (direct PASS 9.6s; matrix 1/1
      `matrix_00MXI3AID9NITQHUYE6B`). Boundary recorded honestly: only
      `create-first-note` is performable — every other topic's action
      targets (chat, settings tabs, automations, `match-card-0`, …)
      exist in no shipped view; per-topic remodel to shipped
      interactions is owed when those surfaces land. Overlay + fill
      machinery is the reusable half.
- [x] **StrategyResolver disposition re-verified (no code).** Seam
      inventory re-checked against generated seam-definitions: only
      `capture-0` (quick-capture vs property-form — incompatible props,
      QuickCapture unmounted shipped) and `elicit-0` (tag-input vs
      `inline-detail` `() => null` placeholder) carry two strategies;
      `useSeamStrategy`/`useResolvedStrategy` still have zero shipped
      consumers. Revival conditions unchanged from §2n: unify one
      seam's props contract + shipped mount (or an adapter component).
      Mounting QuickCapture as a second capture surface is a product
      decision, not evidence-engine work.
- [x] **Verified:** `uisg check` CHECK OK; optimize 313 passed; core
      1200 passed (1198 + 2 StepExecutor); UI tsc 0; UI batched suites
      pass (incl. new SkeletonRenderer tests); direct PASS
      help-system-completion (no skips) + golden-path/capture-and-edit/
      organize-notes/settings-task/settings-wizard 24/24; matrix
      help-system-completion 1/1 (`matrix_00MXI3AID9NITQHUYE6B`);
      skeleton journeys 7/7 serial; help optimize runners 3/3 serial;
      axe-audit 10/10. Core rebuilt locally (dist gitignored).

Remaining after #33: per-topic guided-action remodels for topics
whose surfaces have landed (overlay machinery ready; targets still
fictional elsewhere). StrategyResolver revival conditions above.
Legacy-4 promoted evidence (mobile-property-editor ×2,
settings-directory grouped+wizard) still rides §3.10 gated
surfaces/flows — re-verified unchanged (mobile surface planned +
component unmounted; settings-directory does not gate on variant).
§3.10 gated items unchanged; §3.9 unchanged.

## 2q. Continuation #34 — four more guided topics performable, legacy-4 archived (gate-or-archive completed) (2026-12-10)
- [x] **Guided topics remodelled ×4 (§2p Remaining).** Audit of every
      topic action target vs shipped UI left four topics mappable to
      shipped interactions (rest target surfaces that do not exist:
      chat, automations, settings tabs, skills registry, smart views —
      recorded below, not remodelled):
  - `describe-it-basics` (en+es): fictional `describe-it-button`/
    `describe-it-submit` → shipped `describe-it`/`describe-it-suggest`;
    fill text changed to the capture-proven extraction sentence;
    accept step targets real `describe-it-accept`. Inserted step-0
    (open first history note via rail selector) — the topic presupposed
    an open note. es step-5 validation `extracted-properties` →
    `describe-it-suggestion`, step-6 apply → accept (es is dormant:
    `supportedLocales` is `['en']`).
  - `edit-note-properties` (en+es): `note-add-detail-button` →
    `page-add-detail`; role-target submit → new `property-submit`
    testid (PropertyEditor); `stateEquals` validation (executor
    `getState` is undefined — could never pass) → elementExists on the
    rendered chip (`[aria-label^="Edit detail mood"]`). Key/value are
    free-form `mood`/`great`: `status` resolves to whichever enum def
    the ontology finds first, and the topic's `active` value was not
    universally valid (submit stayed disabled — observed, then fixed
    by the free-form pair). Journey asserts submit enabled + modal
    closed + chip visible.
  - `search-basics` (en+es): `search-input` (exists only in HelpSearch)
    → `command-palette-input`; step-1 `search-button` testid added to
    the Header search IconButton (topic already named it).
  - `property-types-reference` (en only): final step now clicks
    `search-button` to open the Command Palette (was `command-palette`,
    unmounted when closed — could never be clicked).
  - Machinery fix: help panel z-40 → z-[600] (above Modal z-500 and
    palette z-50). Guided steps open fullscreen modals; under the old
    z the panel's Continue button was covered and unreachable — for
    real users, not just tests. Proof: new
    `ui/test/journeys/help-guided-actions.spec.ts` (4 tests, each
    asserts the shipped effect per action step — editor opened,
    composer filled, suggestion accepted (Apply enabled), detail
    modal saved, palette queries filled) 4/4 PASS.
- [x] **Legacy-4 paid by archive (§2p Remaining / §6).** #33 re-verified
      the rationale for keeping them; #34 applies #26's own
      gate-or-archive rule: no shipped component reads
      `surface.settings-directory` (SettingsView imports the hand-built
      `patterns/SettingsDirectory`, not the generated item) or
      `surface.mobile-property-editor` (component unmounted), so all
      four were label-only promoted claims. Archived via
      `uisg variants archive` ×4 (wizard→grouped, fullscreen→bottom-sheet
      order so defaults clear cleanly) + manually appended
      `variant-archive` decision records with reasons/revivals (the
      archive CLI writes graph+export only; promote appends records,
      archive doesn't — gap noted). Types+skeleton regenerated; check
      OK. §4.4 grandfathering superseded for these four. Store now
      60 = 10 promoted / 1 candidate / 19 experimental / 30 archived.
      All 12 legacy-promoted are now dispositioned (4 archived #26,
      4 baseline-evidenced, 4 archived #34).
- [x] **Verified:** `uisg check` CHECK OK; optimize 313 passed; UI tsc
      0; UI batched suites pass; help-guided-actions 4/4 direct PASS;
      help-system-completion direct PASS + matrix 1/1
      (`matrix_00MXI5AJIUUGID1A37ZJ`, post-z-change); help optimize
      runners 3/3 serial. Core untouched (topic JSON only).

Remaining after #34: guided remodels for topics whose surfaces land
(templates/semantic-matching/use-map/use-timeline still fictional or
partial — use-map/use-timeline chains need the add-detail flow plus
marker/timeline targets that don't exist as testids; semantic-matching
needs an open-composer step its topic never had). StrategyResolver
revival conditions (§2p). §3.10 gated items unchanged; §3.9 unchanged.
Legacy-promoted inventory fully dispositioned — §6 debt closed.

## 2r. Continuation #35 — four more guided topics performable (use-map/use-timeline/semantic-matching/match-explanations), keyboard prose corrected, archive records land (2026-12-11)
- [x] **Guided topics remodelled ×4 + keyboard prose (§2q Remaining).**
      Full 24-topic target audit against shipped UI (testid/selector/
      role existence in `ui/src` + interaction semantics), then:
  - `use-map` (en): fictional `sidebar-map-button`/`note-add-detail-button`/
    role-submit/`map-marker-0` → create a fresh note (`new-note-button` →
    `note-title-input`, the create-first-note pattern — the first history
    note already carries a parseable Berlin location, so adding location
    there cannot produce a new marker; a new note makes the marker
    causal) → `page-add-detail` → key `location` → value
    `52.5200,13.4050` (place names do not parse: `parseGeoFromValues`
    needs numeric lat,lng — premise corrected, not remodelled around) →
    `property-submit` → chip validation → `editor-back-button` (new
    testid) → `arrange-trigger` → `arrange-layout-map` (new testid) →
    `.leaflet-marker-icon` validation.
  - `use-timeline` (en): same spine with `dueDate`/`2028-01-15` (far-future
    so the calendar anchors to the new event's month; demo 2026 events
    are past) → `arrange-layout-timeline` → `.rbc-event` validation.
  - `semantic-matching` (en): `sidebar-matches-button` fictional → open
    note, then Matches tab directly. Probe proved the context pane
    AUTO-OPENS beside a note with context (`EditorManager` contextCount
    effect) — a toggle step would close it, so no toggle step exists;
    tab target is new `tab-{id}` testid in kit `Tabs`. Describe-half
    remodelled: `describe-it` → fill → `describe-it-suggest` (fictional
    `describe-it-submit` gone) → `describe-it-suggestion` validation.
  - `match-explanations` (en): open note → Matches tab →
    `match-card-explanation-toggle` → `match-card-explanation-details`
    validation ("How this match works"). Generated MatchCard is the
    seeded default; receipt-chain notes render MatchItem (different
    toggle testid) — that path skips honestly. Fictional feedback
    steps dropped (no shipped feedback control); fictional spotlights
    removed, first retargeted to `tab-matches`.
  - `keyboard-shortcuts-reference` (en): prose lists rewritten to the
    shipped `useKeyboardShortcuts` bindings (Ctrl+N/K, Ctrl+Shift+P//,
    Alt+1/2/,, Alt+arrows, Ctrl+S/Enter/Z/V, Ctrl+B/\\, Ctrl+Alt+S;
    fictional Ctrl+1..7/Ctrl+D... gone). Action was already wait-only.
  - Machinery fixes proven by probe (temporary probe spec, deleted):
    ArrangeMenu outside-close pointerdown→click + deferred (macrotask)
    listener registration — pointerdown closed the dialog before the
    executor's layout click; naive click-close let the opening click's
    bubble close the just-opened dialog. Testids added:
    `arrange-layout-{id}`, `editor-back-button`, `tab-{id}` (collision
    check: `sidebar/ContextRailMobile` uses the same scheme but is an
    unmounted generated component). A context-toggle testid was added
    then reverted when the probe showed auto-open (no unused hooks).
  - Proof: `help-guided-actions.spec.ts` 9/9 direct (4 prior + use-map
    marker baseline+1, use-timeline `.rbc-event` with the opened note's
    title, semantic match-card + suggestion, match-explanations details
    text, keyboard exact shipped paragraphs — region-scoped, the live
    announcement duplicates fragments into strict-mode violations).
- [x] **Remaining 14 topics audited, dispositions recorded (not
      remodelled — no fabricated interactions):** `templates` (no
      built-in template data ships: TemplateSelector is empty on
      DEFAULT_ONTOLOGY, slash templates come only from empty
      customTemplates; Save-as-template creation exists but insertion
      needs slash-menu typing the executor fill cannot perform on the
      TipTap contenteditable); `chat-basics`/`encrypted-chat`
      (ChatPanel exists in the context Chat tab but is identity-gated —
      seeded privkey null shows ConnectIdentityPrompt — and every
      target is fictional); settings-targeting ×8 (agent-capabilities,
      automation-basics, connect-network, metaphor-plugins, nostr-keys,
      relay-management, skill-management, skills-and-ontology — tabs
      exist, but the help overlay mounts NotesView only (#33), so
      SettingsView targets are unmounted mid-tour; revival = overlay
      mount/navigation design, a §3.10 architecture call);
      `smart-views`/`tags-and-filters` (save-view premise absent;
      TagInput tag-add and palette `tag:` query ship but do not save
      views); `quick-capture-shortcuts` (wait-only action performs
      nothing; Ctrl+Shift+N premise dead since QuickCapture unmounted —
      delete-or-rewrite decision owed, rewriting into new-note
      shortcuts would duplicate create-first-note). Performable topics
      now 10/24.
- [x] **Archive decision records land (§2q noted gap).** `archiveVariant`
      now appends a `variant-archive` record (same shape as the manual
      #34 records) with optional `--reason`; promote already did.
      Registry usage updated; variants test asserts the record. CLI
      probe on a tmp graph copy appended correctly (real graph
      untouched — no variant mutations this round; store still
      60 = 10/1/19/30).
- [x] **StrategyResolver disposition re-verified (no code).**
      `useSeamStrategy`/`useResolvedStrategy` still defined only in
      `hooks/useStrategyResolver.tsx` with zero shipped consumers.
      Revival unchanged (§2p): unify one seam's props contract + shipped
      mount/adapter; mounting QuickCapture is a product decision.
- [x] **Verified:** `uisg check` OK (0 findings) + `analyze --strict`
      0; optimize 313 passed (archive assertions inside existing
      variants test) + build tsc OK; core help tests 5 passed; UI tsc
      0; UI batched suites pass; help-guided-actions 9/9 direct;
      help-system-completion direct PASS + matrix 1/1
      (`matrix_00MXI8OJNHBK4A5HR64C`); organize-notes direct PASS +
      mobile arrange PASS + mobile-map PASS (ArrangeMenu listener
      regression cover). Observed, not fixed: `ui typecheck:test`
      fails pre-existing in untouched `test/utils/stateMatrix.spec.ts`
      (syntax errors at HEAD; 0 errors in changed files — §5 gate is
      src tsc).

Remaining after #35: guided remodels when surfaces/data land —
templates (built-in template data + selector targets), chat
(identity-gated panel; needs key/contact seed path), settings topics
(notes-only overlay mount is the blocker — architecture decision owed),
smart-views/tags-and-filters (save-view surface absent),
quick-capture-shortcuts (delete-or-rewrite decision). Mobile tours are
uncovered (desktop overlay; the mobile mode bar has no ArrangeMenu).
StrategyResolver revival conditions unchanged (§2p). §3.10 gated items
unchanged; §3.9 unchanged.

## 2s. Continuation #36 — dead topics deleted, tags/templates/chat/connect remodelled to shipped spines, settings-underlay architecture landed, typecheck:test parse blocker deleted (2026-12-11)
- [x] **Dead-premise topics deleted (the §2r delete-or-rewrite calls).**
      `quick-capture-shortcuts` (Ctrl+Shift+N premise dead since
      QuickCapture unmounted; shipped equivalents already taught by
      create-first-note + keyboard-shortcuts-reference — rewrite would
      duplicate) and `smart-views` (saved-views feature absent entirely)
      deleted from core + ui/public (en + es where present), index
      entries removed (24 → 22 topics), `relatedTopics` refs stripped
      in 20 files. storybook-static copies left stale per #34/#35
      precedent (generated artifact; regeneration decision recorded in
      Remaining).
- [x] **tags-and-filters remodelled to shipped TagInput + palette.**
      #tag-in-content and save-view steps were fictional. New spine:
      create note → `tag-add-button` → fill `tag-input` → executor
      `key` Enter → `tag-chip` validation → `editor-back-button`
      (probe: Header unmounts while a note is open, `Header.tsx:39`,
      so search-button does not exist in the editor) → palette fill
      finds the note by tag scoring; closing step states honestly
      that no saved views exist. Machinery: StepExecutor gains a
      generic `key` action (keydown/keyup dispatch; HelpAction union
      + unit test); TagInput no longer blur-collapses (a tour's
      Continue click defocused the input and unmounted it before the
      fill step — probe-proven; input now stays until Enter/Escape)
      and gains `tag-add-button`/`tag-input`/`tag-chip` testids.
- [x] **templates remodelled to the shipped save-as-template spine.**
      Built-in-library claim corrected (none ship; TemplateSelector
      reads ontology templates only). Spine: open first note →
      `editor-more-actions` → `editor-save-template` → name →
      `template-save-button` → toast assertion. Slash insertion stays
      prose (executor still cannot type into TipTap — unchanged from
      #35). Machinery: DropdownMenuItem optional `testId`;
      DropdownMenu outside-close mousedown → deferred click
      (macrotask registration, the #35 ArrangeMenu pattern — the
      tour Continue mousedown closed the menu before the executor's
      item click); testids on EditorControls items/trigger,
      SaveTemplateModal input/button.
- [x] **chat-basics + encrypted-chat remodelled to the identity-gate
      spine; protocol claims corrected.** Every old target was
      fictional. Shipped: context Chat tab (`tab-chat`) →
      ChatPanel identity gate → `connect-identity-prompt` validation
      (new testid). Encrypted-chat claims corrected against shipped
      code: NIP-04 kind-4 (`nip04.encrypt`, `ChatWindow.tsx:69`), NOT
      NIP-44; no forward secrecy, no group chats, no safety numbers —
      limits now stated in-topic. Identified-user steps (add contact,
      send) are prose: seeded tours have no keypair and no identity
      seed path exists yet.
- [x] **Settings-underlay architecture landed + connect-network
      remodelled as proof.** The §2r architecture call: `MainView`
      help branch now mounts the topic's view — SettingsView
      `embedded` (new prop: directory tab clicks change only the tab,
      never `setActiveView('settings')`, which would unmount the
      tour) for the 8 settings-topic ids, NotesView otherwise;
      `useHelp` is module-state so MainView reads `currentTopicId`
      directly. connect-network remodelled: `setting-nostr` tab →
      `nostr-generate-keys` → `nostr-npub-field` validation
      (CopyableField gained optional `testId`); es copy remodelled
      in the same commit (precedent #33). The other 7 settings
      topics keep fictional targets until their remodel batch —
      their steps now fail honestly against a mounted SettingsView
      instead of an absent one.
- [x] **stateMatrix.spec.ts deleted (the #35 typecheck:test
      observation, paid).** Dead hybrid: Playwright `test` +
      testing-library `render` in one file, JSX in a `.ts` file
      (parse error aborting typecheck:test at HEAD), excluded from
      vitest include, imports a non-exported `seed`, imported by
      nothing. Deletion unblocks the file-level error signal:
      typecheck:test now enumerates 45 pre-existing errors in 18
      untouched files (audit/captions/fixtures/next-steps/optimize/
      playwright.config/profileRegistry/showcase/support/template —
      several are dead specs importing removed exports, e.g. THEMES);
      none in #36-touched files. Fix-or-delete hygiene batch owed.
- [x] **Verified:** `uisg check` OK (0 findings, sync 0) +
      `analyze --strict` 0; optimize 313 passed (+4 skipped); core
      1201 passed (95 files; StepExecutor `key` covered in-unit);
      UI tsc 0; UI batched suites pass; help-guided-actions 13/13
      direct (4 new shipped-effect tests: tag chip + palette finds
      tagged note, template toast, chat identity prompt, embedded
      settings generate→npub); help-system-completion direct PASS +
      matrix 1/1 (`matrix_00MXIB790Q4TNK17FRZX`); organize-notes
      direct PASS + mobile PASS.

Remaining after #36: 7 settings-topic remodels (agent-capabilities,
automation-basics, metaphor-plugins, nostr-keys, relay-management,
skill-management, skills-and-ontology) — architecture unblocked,
per-topic shipped-spine audit owed (`metaphor-plugins` premises a
metaphors/plugins settings tab pair that SETTINGS_GROUPS does not
contain — remap or delete); typecheck:test hygiene (45 errors/18
files, fix-or-delete per file); templates slash-insertion and chat
identified-user paths remain prose-only (executor TipTap typing /
identity seed path are the blockers); mobile tours uncovered
(unchanged); storybook-static topic copies are stale generated
artifacts (regenerate-or-untrack decision); StrategyResolver revival
conditions unchanged (§2p). Performable guided topics now 15/22.
§3.10 gated items unchanged; §3.9 unchanged.

## 2t. Continuation #37 — remaining 7 settings topics remodelled to shipped spines (performable 22/22), metaphor remapped to the editor, testid contracts added (2026-12-10)
- [x] **agent-capabilities remodelled to the shipped AI tab.**
      Fictional premises removed (Settings, AI, Agent tab with
      model/temperature/tools; palette `Agent: Chat`). Shipped spine:
      `setting-ai` → fill `ai-provider-select` = `webllm` (executor
      fill on `<select>` probe-proven) → `ai-local-model-select`
      validation → click `ai-enable-toggle` (aria-checked asserted)
      → `ai-local-processing` validation. Privacy step corrected to
      the shipped remote controls (consent off default, PII redaction
      on default, unredacted override); no token budgets/agent chat.
- [x] **automation-basics remodelled to the master-switch tab.**
      Fictional trigger/schedule/create-note/Run-Now builder removed.
      Spine: `setting-automation` → click `automation-enable-toggle`
      → `automation-active-banner` validation → click
      `automation-advanced-button` → `automation-advanced-section`
      validation. Closing step states rules live in the Actions view
      (the Manage Rules buttons switch views, so they stay prose).
- [x] **metaphor-plugins REMAPPED (not deleted) to the shipped editor
      spine and retitled `UI Metaphors`.** No metaphors/plugins
      settings tabs exist (`SETTINGS_GROUPS` has neither), so the
      settings-tab premise was dead; metaphor *rendering* ships.
      Removed from `SETTINGS_TOPIC_IDS` (underlay = NotesView again).
      Spine: open first history note → add `if` detail → add `then`
      detail (the #35 property-modal pattern) → `metaphor-renderer`
      validation (Conditional Automation card, `MetaphorMapper`
      condition+action match). Closing step corrects the record: no
      metaphor editor, no plugin browser; registry is code-side.
- [x] **nostr-keys remodelled (generate → both fields).**
      Spine: `setting-nostr` → `nostr-generate-keys` →
      `nostr-npub-field` validation → `nostr-nsec-field` validation
      (new testId on the secret CopyableField). Backup step corrected:
      copy buttons exist, no Export Keys file button ships. Rotation
      stays prose (the destructive Log Out button is never clicked
      by a tour).
- [x] **relay-management remodelled to the Network Relays section.**
      The manual list lives inside NostrTab, not a relays tab. Spine:
      `setting-nostr` → fill `relay-new-input` →
      `relay-add-button` → validation by selector
      `[data-relay-url="wss://relay.example.com"]`. Test-icon probe
      (live WebSocket) and read/write-list claims corrected to prose
      (single health-sorted list ships).
- [x] **skill-management remodelled to the approval gate.**
      Spine: `setting-skills` → click first `skill-test-run` →
      `skill-approval-dialog` validation (`elementExists`: the fixed
      dialog's `offsetParent` is null, so `elementVisible` would
      false-negative). Journey resolves the pending approval via
      forced Reject (help panel z-600 sits above the modal).
      Registry-install/configure/create-custom claims corrected: the
      shipped page lists built-in registered skills only.
- [x] **skills-and-ontology remodelled (ontology edit mode + skills).**
      Spine: `setting-ontology` → click `ontology-edit-toggle` →
      `ontology-add-root-button` validation → `setting-skills` →
      `skill-card` validation. Import-schema/example-file and
      skill-registry claims corrected in-topic; Update Ontology is
      prose (gardener syncs learned attributes; behavior depends on
      the configured AI provider).
- [x] **Machinery (testid contracts, precedents #35/#36):** `Toggle`
      gained optional `testId` (button `data-testid`);
      `ai-provider-select`/`ai-local-model-select`/
      `ai-api-key-input`/`ai-save-key`/`ai-enable-toggle`/
      `ai-local-processing` (AITab); `automation-enable-toggle`/
      `automation-active-banner`/`automation-advanced-button`/
      `automation-advanced-section` (AutomationTab);
      `nostr-nsec-field` (NostrTab); `relay-row` (+`data-relay-url`)/
      `relay-new-input`/`relay-add-button` (RelayManagementSection);
      `ontology-view`/`ontology-edit-toggle`/
      `ontology-add-root-button` (OntologyView); `metaphor-renderer`
      (MetaphorRenderer root); `Modal` optional `testId` threaded
      from `SkillApprovalDialog` (`skill-approval-dialog`). Topic
      index (`ui/public/topics/en/index.json`) synced for the 7
      (title/description). Dangling `relatedTopics` in the rewritten
      topics fixed to existing ids (6 untouched topics still dangle,
      see Remaining).
- [x] **Brittleness mitigation for the new tests (per review concern):**
      the 7 new journey tests assert step *numbers* by regex
      (`Step N of \d+`, no exact totals) and shipped effects via
      testids/aria-checked/field formats (`^npub1`/`^nsec1`,
      `aria-checked=true`, last `relay-row`), not step copy. A topic
      wording edit or inserted explanation step fails at the nearest
      effect assertion instead of cascading through every step label.
      Pre-existing #34–#36 tests keep their exact-string style.
- [x] **Verified:** `uisg check` OK (0 findings, sync 0, seeded 9/9) +
      `analyze --strict` 0; optimize 313 passed (+4 skipped); core
      1201 passed (95 files); UI tsc 0; UI batched suites pass;
      help-guided-actions 20/20 direct (7 new shipped-effect tests:
      webllm switch + enable toggle, automation banner + advanced
      section, npub/nsec formats, relay row appended, approval
      dialog raised+rejected, Add Root Node + skill cards, metaphor
      renderer); help-system-completion direct PASS + matrix 1/1
      (`matrix_00MXICNYGMTZLXKWJ927`); `typecheck:test` unchanged at
      45 errors / 18 files, none in #37-touched files.

Remaining after #37: performable guided topics 22/22 — the §2s
settings-remodel debt is closed. Owed now: typecheck:test hygiene
(45 errors/18 files, fix-or-delete per file: support/bundleReporter 6,
optimize/replay.journey 5, optimize/support/journeyTest 5, uisg/
template.spec 5, help/captions 5, playwright.config 4, showcase/
gallery.scene 3, support/seed 2, and 10 files with 1 each —
several are dead specs importing removed exports); dangling
`relatedTopics` stripped or retargeted in 6 untouched topics
(keyboard-shortcuts-reference → command-palette/help-system-overview,
property-types-reference → ontology-basics, search-basics/templates →
command-palette, use-map ×4, use-timeline ×4); templates
slash-insertion and chat identified-user paths remain prose-only
(executor TipTap typing / identity seed path are the blockers);
mobile tours uncovered (unchanged); storybook-static topic copies
are stale generated artifacts (regenerate-or-untrack decision);
StrategyResolver revival conditions unchanged (§2p). §3.10 gated
items unchanged; §3.9 unchanged.

## 3. Remaining work (in dependency order; size + exit gate per item)

### 3.1 Dimension-scoped defaults — pilot on notesview (M, ~1 d)

`defaultVariant` is one slot; notesview has two dimensions (sidebar ×
board), so promoting `board-fit-columns` would make Board the load
default via `applyVariantToView(default)`. Smallest design: add optional
`variantDimensions: { sidebar: {variants:[…], default}, board: {…} }`
side-map on the surface node (legacy `defaultVariant` = first dimension's
default; single-dimension surfaces unchanged). Emit per-dimension defaults
in `selectionData.ts`; split the merged zod enum in `seamProps.ts` per
dimension; `getSelectedVariant(surfaceId, dimension?)`; update
`applyVariantToView`, FlagsPanel/GraphEditor display. Generalize schema
only after notesview promotes through it.
**Exit:** `board-fit-columns` promoted without changing initial mode;
collapsed evidence survives; `uisg check` OK; unit tests for per-dimension
resolution. Unfreezes §4.2. **[done #21, §2d]**

### 3.2 Remaining P1.4 audit dimensions (S–M each)

Render-first or archive, per dimension:
- `sidebar-tabs`: needs a `NoteHistoryRail` API decision (tabs switch rail
  content) — design note in `doc/decisions/` first, then render+assert.
- `map-list-first`: premise re-audit with a fresh screenshot (current
  MapView already DOM-orders empty-state before map container). If the
  defect is gone, archive the candidate with a decision record — do not
  re-model a fixed bug.
- `value-humanized`: target-site audit first (audited surface is an
  editor form, not the detail renderer; find raw-value rendering in
  property widgets/detail views), then format there.
- `popover-reason`: implement only if expanded-reason leaves the
  dimension unsettled in a later matrix round; else archive (prune rule).
**Exit per dimension:** rendering difference + journey assertion +
decide PASS, or an archive decision record. No fifth state.
**[done #23, §2f: tabs rendered+PASS (candidate), map-list-first
archived (premise fixed), value-humanized rendered+PASS
(candidate), popover-reason archived (prune rule)]**

### 3.3 Variant catalogue completeness (TODO45 §Catalogue, 13 rows)

Graph-only modelling now (efficiency rule 2); rendering when un-gated.
Current state → action:

| Dimension | State today | Action |
|---|---|---|
| Notes layout | modelled (notesview) | §3.1 dimensions |
| Sidebar in canvas | modelled; tabs label-only | §3.2 |
| Match explanation | expanded promoted | §3.2 popover |
| Confirmation style | `dense` archived #22 (single-variant label) | model inline/typed candidates (graph-only) **[done #24: `inline-confirm`/`typed-confirm` experimental on confirmationmodal]** |
| Onboarding | help-system ×4 render live; `contextual` archived #22 (corrects §1.6) | §3.10 help flows when surfaces land |
| Empty states | `emptystate` ×3 live (flow-backed), ×6 archived #22 | evidence per kept context when flows unblock (§3.10) |
| Capture | `contextual-hint` promoted #26 (ontology chips, decide PASS n=2); `static-hint` experimental baseline; `pulse`/`tooltip` archived (DescribeItPromo variants, promo unmounted) | **[done #26, §2i: component gates via `useSurfaceVariant`, hand-built `capture-and-edit` journey (renamed orphan) asserts both renderings; promo deleted #27 (§2j)]** |
| Detail entry | propertyeditor `dense` archived #22; `value-*` remain | §3.2 audit **[done #23/#24: value-humanized promoted]** |
| Publish | no variants modelled | model side-panel/diff candidates (graph-only) **[done #24: `side-panel`/`diff-review` experimental on sharereviewmodal]** |
| Theme/density | themes+profiles live (P2.2), not surface variants | §3.5 cells |
| Navigation | `mobile-header` `default` archived #22 (×4 mobile placeholders) | model bottom-bar/palette candidates (graph-only) **[done #24: `bottom-bar`/`palette` experimental on mobile-header]** |
| Feed identity | unmodelled (needs P4 trust) | §3.11 tier audit **[done #24: `npub-display-name`/`trust-signals` experimental on networkview; rendering gated on Tier-2 trust]** |
| Conflict handling | flow exists (`flow.ontology-conflict`), no surface variants | model merge/defer candidates (graph-only) **[done #24: `merge`/`defer` experimental on ontologyview]** |

**Exit:** every row is modelled-as-variants (any status) or has a
recorded deferral reason in this table.
**[done #24, §2g: 10 graph-only variants modelled; Capture row
deferral corrected + recorded above]**

### 3.4 Label-only re-audit + prune + legacy-promoted inventory (M, ~1 d)

Sweep every surface with variants (19 surfaces). Per variant:
render-or-archive. Known label-only: help-system (5), notecontextrail
(1), notesview legacy `dense/compact/dense-ai/ai-dense-v2` (never
evidenced; archive), mobile-* `default`-only entries, describeitcomposer
(3), emptystate (9 → prune to ≤4 live per cap). Inventory legacy
`promoted` statuses lacking `decisions.jsonl` entries (mobile-property-
editor ×2, settings-directory ×2, timeline dated-only, map pin-first,
propertyeditor value-raw, editormanager/matchitem/ontologyview dense,
notesview docked/board-scroll): grandfather with a bulk decision record
naming this inventory, or demote to candidate — decide once, record it
(§4.4). Add a `check` rule: >4 live candidate variants per surface fails;
every `promoted` variant has a decision record (seeded regression).
**Exit:** `pnpm uisg check` enforces cap + decision-record rule, green.
**[done #22, §2e: cap + record rules check-enforced (seeded 9/9);
21 label-only variants archived; 12 legacy promoted grandfathered
per §4.4]**

### 3.5 P2.2 context re-resolution matrix cells (S, ~½ d)

Profiles exist (keyboard-only, screen-reader, low-bandwidth, rtl,
reduced-motion) and `LiveContextProvider` feeds the resolver, but no cell
proves re-resolution. Extend existing specs (keyboard-navigation,
axe-audit, organize-notes) with env-gated assertions — no new specs:
RTL flips rail side, reduced-motion drops animation, keyboard-only shows
focus chrome, low-bandwidth picks light variants. One dimension per cell.
**Exit:** ≥1 passing matrix cell per new dimension, recorded in a
decision file (no promotion required — this proves P2.2, feeds §6).
**[partial #24, §2g: RTL / reduced-motion / keyboard cells proven
(matrix runIds in §2g; recorded there + in gitignored matrix
reports, not a decision-*.json — context cells carry no variant
decision). Remaining: screen-reader (needs array-condition matcher
fix in resolutionUtils + a distinct profile behavior; all profiles
currently select identical strategies) and low-bandwidth (no light
variants exist).]**
**[done #25, §2h: matcher subset semantics + distinct real selections
(SR property-form/match-card, LB match-card) + LiveContext SR constraint;
SR cell axe-audit direct 10/10 (desktop-a11y-high-contrast), degraded
cell matrix_00MXH4ZBFUQ9I20EX10Q 2/2. All 5 dimensions proven. Caveat
recorded in §2h: profile selection is resolver-level (no StrategyResolver
consumers); journey cells prove context signals reach shipped UI.]**

### 3.6 Seam-layer registry of record (S)

Already true: generated outputs carry generator headers (`seamProps.ts`,
`componentMap.ts`, `selectionData.ts` regenerated with promotions in #19;
stale-selectionData footgun closed by process §5). Remaining: validate
seam definitions reference real surface ids (check rule), ontology UI
hints reference property-widget variants (audit `PropertyEditor`/
ontology components, then a sync warning). 
**Exit:** `uisg sync` warnings still 0 with the new refs validated;
adding a surface = 1 graph node + 1 component.
**[done #24, §2g: `seam refs` check rule green; ArrangeMenu +
MetaphorRenderer nodes added; boolean/relationship widget mapping +
sync warning for unmapped attribute types]**

### 3.7 Nightly matrix + metric completeness (M)

Define the nightly recipe in `doc/uisg/README.md` (exists; currently only
mentions matrix in passing): affected-first + sharded, not the full grid
bluntly — implemented flows are journeys × {desktop-1440, mobile-390} ×
{dark, light} × {default, a11y-high-contrast} would be ~136 cells;
nightly = `--affected` subset + 4 shards + `--skip-cached`, full grid
weekly/manual. Store bundles; `compare` vs baselines; drift = finding.
Fold `ui/test/audit/*` into `doc/uisg/metrics.json` producers (axe totals
already feed decide). Metric nodes: 13 planned — wire collector or delete
each (no orphans, TODO45 §3.2). Reporter: capture console/network into
bundles so the privacy gate is observation-backed (§4.6).
**Exit:** documented command reproduces a sharded nightly run green;
zero planned metric nodes without a collector-or-deletion decision.
**[done #24, §2g: nightly recipe in doc/uisg/README.md (shard
arithmetic verified; no CI workflow yet — cron/manual remains).
All 13 planned metrics DELETED (orphans: 0 edges, no producer):
describe-it-discovery/acceptance/time-to-first-use (needs composer
analytics events), shortcut-usage-rate + command-palette-usage-rate
(needs usage analytics), empty-state-cta/help-click-rate (needs
empty-state click events in help analytics), mobile-touch-target-
compliance (space audit emits utilization only) + mobile-task-
completion-rate (needs mobile journey completion feed),
settings-search-usage-rate + settings-wizard-completion-rate +
settings-diff-view-rate (surfaces/flows planned, §3.10),
token-consistency-score (theme-matrix audit emits nothing).
Revival = emit producer data + collector + node, in that order.
Console/network capture landed: seed listeners → bundleReporter
merge → cell counts → observation-backed privacy gate.]**
**[CI landed #25, §2h: `.github/workflows/nightly.yml` (cron + dispatch,
4 shards, artifact upload); README updated; `--plan` verified locally.]**

### 3.8 Evidence legibility: explain + changelog (S–M)

`decide` writes a summary (`contexts`, cell count, per-surface metrics
already present) into the committed decision file so reconstruction never
depends on gitignored matrix reports. Then: `uisg explain <surfaceId>` —
why this default for this context, what almost won, what evidence is
missing (accelerant 10; dimension-aware after §3.1) — and a
decisions→changelog generator (`decisions.jsonl` → promotion notes,
accelerant 8, now feasible since #19 records real promotions).
**Exit:** `uisg explain surface.match-card` answers from committed
artifacts alone on a fresh clone.
**[done #24, §2g: decide summary + explain + changelog landed;
verified on surface.match-card]**

### 3.9 Caution-tier simulated evidence producer (M)

Caution-tier promotion needs simulator personas in ≥2 contexts
(`evidenceGate` simulated record exists; no producer). Wire the #17
graph-based scenario generator (17 scenarios) to emit manifest entries
(simulated sampleCount/contexts) per flow, consumed by `decide --evidence`.
Until this lands, caution surfaces stay candidate — state it, don't fake it.
**Exit:** one caution-risk surface promoted end-to-end with zero human
evidence, labeled simulated/provisional.
**[partial #24, §2g: producer landed (simEvidence aggregator +
surface risk schema + notesview caution + simulated provenance in
promotion records; gate tests prove promotable/provisional with
attestation). Remaining: first real emission needs a simulator
relay run (ScenarioRunner is networked — no completions fabricated);
promotion of sidebar-collapsed needs the manual-a11y attestation
and the §4.10 product call (tabs vs collapsed sidebar default).]**
**[disposition #25, §2h/§4.10: decided NOT to promote — simulator runs
cannot attest a rendered variant (no completions fabricated), no human
attestation exists, tabs (promoted #24) stays default. Candidate-only
record is the §6 criterion met.]**

### 3.10 Gate-3-blocked items (do not start; dispositions recorded)

Gate 3 (Unified) blocked (TODO41). Carried, not forgotten:
- P2.3 skeleton fallback → production-importable (TODO45 §2.3; needs §3.1
  input). Acceptance tension noted: TODO45 claims "generated fallback
  renders any candidate flow" — true only as dev preview until Gate 3.
- 12 planned flows (help ×6, empty-state ×3, mobile-property-editor,
  settings-task/wizard): journeys land with their surfaces; help ×6 waits
  on §3.4 help-system reality. **[#33 (§2p): guided actions are
  performable for `create-first-note` via the help overlay; other
  topics' action targets remain fictional pending their surfaces —
  per-topic remodel owed]** **[#34 (§2q): describe-it-basics,
  edit-note-properties, search-basics, property-types-reference also
  performable (5 topics total); templates/semantic-matching/use-map/
  use-timeline/chat/settings topics still fictional pending surfaces]**
  **[#35 (§2r): use-map/use-timeline/semantic-matching/
  match-explanations remodelled + keyboard-shortcuts prose corrected
  (10 topics performable); remaining 14 audited with per-topic
  dispositions in §2r — templates has no shipped template data, chat is
  identity-gated, settings topics are blocked by the notes-only overlay
  mount, smart-views/tags save-view premise absent,
  quick-capture-shortcuts premise dead]**
  **[#36 (§2s): dispositions executed — quick-capture-shortcuts +
  smart-views deleted (24 → 22 topics); tags-and-filters/templates/
  chat-basics/encrypted-chat/connect-network remodelled to shipped
  spines (15 topics performable); settings-underlay architecture
  landed (embedded SettingsView keyed by topic id, proven by
  connect-network); remaining 7 settings topics architecture-ready,
  remodels owed; typecheck:test parse blocker (stateMatrix.spec.ts)
  deleted, 45 pre-existing errors in 18 untouched files enumerated
  as hygiene debt]**
  **[#37 (§2t): remaining 7 settings topics remodelled to shipped
  spines under the embedded-settings architecture (agent-capabilities,
  automation-basics, nostr-keys, relay-management, skill-management,
  skills-and-ontology); metaphor-plugins remapped off settings to
  the editor if/then metaphor spine and retitled UI Metaphors.
  All 22 topics performable (guided spec 20/20); typecheck:test count
  re-verified unchanged (45/18, none in touched files)]**
- Accelerants 1/2/3/6/10 (TODO41 waiver required): one-spec compiler,
  `uisg impact`, journey recorder, testId codemod, explain (explain pulled
  forward to §3.8 — read-only, no new harness) **[landed #24]**. Accelerant 5 (watch-mode
  regen) and 7 (nightly mutation fuzz; seeded regressions now 7) ride
  §3.7's nightly. Accelerant 4 (AI-drafted variants) exists, evidence-gated
  by §1 discipline. **[#31: ai-generate command+module deleted under U3
  (§2n) — revival = restore from git history, still evidence-gated]**
  Accelerant 9 (864-note corpus fixture) is a §3.11 input.

### 3.11 P4 frontier coverage + P5 prerequisites (audit first, M)

Procedure: extract README2 Tier 0–3 items → per item query graph
(intent → capability/effect risk-classified → candidate flow → simulated
journey) → coverage table appended to this section. Fill gaps graph-only.
Carry TODO45 §4.4 explicitly: ontology convergence (39.1% → corpus-driven
audit, corpus = accelerant-9 fixture), LM intent pipeline (flows +
injection predicate), keys/encryption/recovery flows, relay
centralization, i18n/RTL cells (→§3.5), corpus-scale perf cells (§3.7).
Kernel work stays sequenced per TODO41 (§3.10 gates).
P5 prerequisites (no separate P5 tasks): intent composer ← this audit;
adaptive home ← §3.5; agent co-presence ← simulator multi-agent (#17,
done); self-governing ontology ← `flow.ontology-conflict` (exists);
shareable UI profiles ← #13 settings persistence (done; export/import UI
rides settings); every modality ← §3.5.
**Exit:** coverage table complete; every Tier item has graph coverage or
a recorded gap with an owner section above.
**[audit done #24, §2g: table below from README2 Tier 0–3
(`README2.md:1799-1826`, 21 items) + TODO45 §4.4 (6 items), each
queried against graph id/name/summary/source. "Gap" = no graph node;
kernel sequencing stays per TODO41 (§3.10 gates) — gaps are recorded
with owners, not filled with blind nodes.]**

| # | Tier item | Graph anchor | Status / owner |
|---|---|---|---|
| 1 | Deterministic CBOR canonicalization | — | gap — kernel, TODO41 |
| 2 | Content-addressed NoteID (SHA-256 CBOR) | — | gap — kernel, TODO41 |
| 3 | Protocol signing digest + verification (DSN1) | — | gap — kernel, TODO41 |
| 4 | Typed property values | `surface.propertyeditor` variants, ontology widgets (§3.6) | partial: rendering modelled; kernel typing is code-side |
| 5 | Operators `approx,in,inter,exists` | — (core operators exist in code) | gap — graph node owed, TODO41 |
| 6 | SealedNote publish integration | `flow.publish-gate`, `effect.publish-public` | partial: publish flow exists, sealed aspect absent |
| 7 | Transition Note type + workflow engine | — | gap — kernel, TODO41 |
| 8 | Tombstone Note type | `effect.trash-note` | partial: trash ≠ tombstone semantics |
| 9 | Native PeerID + alias resolution | — | gap — kernel, TODO41 |
| 10 | Trust Network (endorsements) | `intent.publish-and-discover`, networkview `trust-signals` variant (#24) | modelled graph-only; rendering gated on this item |
| 11 | Payment objects + state machine | — | gap — P4, TODO41 |
| 12 | Service registration + capability advertisement | `capability.network.discover` | partial: discovery only, advertisement absent |
| 13 | Mesh transport integration | — | gap — kernel, TODO41 |
| 14 | HTTP client binding | — | gap — kernel, TODO41 |
| 15 | Revocation Notes | — | gap — kernel, TODO41 |
| 16 | CRDT real-time sync | — | gap — kernel, TODO41 |
| 17 | libp2p transport | — | gap — kernel, TODO41 |
| 18 | Hardware device attestation | — | gap — kernel, TODO41 |
| 19 | Governance workflow | `intent.govern-ontology`, `flow.ontology-conflict` | partial: single seed step; variants modelled #24 (§3.3) |
| 20 | Sybil resistance signals | — | gap — P4, TODO41 |
| 21 | Extension sandbox | `flow.skill-approval` | partial: approval flow exists, sandbox absent |
| §4.4 | Ontology convergence 39.1% (corpus audit) | `flow.ontology-conflict` | gap: accelerant-9 corpus fixture not built (§3.10) |
| §4.4 | LM intent pipeline + injection predicate | 12 `intent.*` nodes | partial: intents modelled; injection predicate gap |
| §4.4 | Keys/encryption/recovery flows | `effect.encrypt-workspace` (destructive) | partial: effect exists, unlock/recover/rotate flows gap |
| §4.4 | Relay centralization | degraded contexts (§3.5) | gap: one connection provider not modelled |
| §4.4 | i18n/RTL cells | §3.5 cells (#24 RTL/motion/keyboard; #25 screen-reader/low-bandwidth) | done #25: all 5 dimensions proven (§3.5) |
| §4.4 | Corpus-scale perf cells | §3.7 nightly recipe | gap: needs accelerant-9 fixture (§3.10) |

## 4. Open decisions

1. **Presentation-surface risk default.** Surfaces without graph `risk`
   default to `normal` (reversible; synthetic promotes provisionally,
   auto-demotion on drift). Set `risk` on the node to dissent. Ratify or
   amend per surface during §3.2/§3.4.
2. **Notesview promotion freeze** until §3.1 lands (evidence yes,
   default flips no). **[lifted #21: board-fit promoted as board-dim
   default; sidebar-collapsed promotion still needs ≥2-context
   evidence under the U6 floor]**
3. **Bundle size in dev-server runs.** Absent `ui/dist`, reporter omits
   `bundleSize` and the bundle-delta gate is inert; CI/preview runs are
   that gate's source of truth.
4. **Legacy `promoted` grandfathering** (§3.4): bulk decision record vs
   demotion — decide in §3.4, default recommendation: grandfather named
   inventory, require records henceforth (check-enforced).
   **[decided #22: grandfathered — 12 bulk records appended
   (evidenceClass grandfathered, claims no evidence); demotion
   rejected (sole defaults of generated surfaces); check-enforced
   henceforth via promoted-without-decision]**
   **[partially superseded #26 (§2i): the 4 sole variants no
   component gates on (ontologyview/dense, editormanager/dense,
   matchitem/dense, mapview/map-pin-first) archived with records —
   gate-or-archive paid those debts by removing the claims.
   Remaining 8 grandfathered with per-variant reasons in §2i.]**
   **[superseded #34 (§2q) for the remaining gated four
   (settings-directory grouped+wizard, mobile-property-editor ×2):
   archived under the same gate-or-archive rule — no shipped component
   reads either surface. The 4 baseline-evidenced grandfathered
   variants (notesview sidebar-docked/board-scroll, timeline-dated-only,
   value-raw) stand.]**
5. **Catalogue modelling depth** (§3.3): graph-only candidates now
   (recommended, P4 rule) vs defer modelling until surfaces are built.
6. **Privacy-gate backing.** Currently zero-failed-assertions proxy;
   reporter console/network capture (§3.7) upgrades it to observation.
   Until then, privacy= true in synth evidence means "no failed
   assertions recorded", nothing more.
   **[upgraded #24: hand-built bundles carry captured console/network
   (seed listeners → reporter merge); synth privacy requires zero
   console errors + zero network failures when counts are present.
   Legacy bundles without capture keep the proxy — the counts'
   presence is what distinguishes observation from proxy.]**
7. **Decision-file naming.** `decide` writes `decision-decision-<ts>.json`
   (runId already prefixed). Rename breaks tracked history; leave it,
   document flag usage (§5). **[superseded for new files by #20/U5:
   `decision-<ts>.json`; legacy files still resolvable]**
8. **Graph-canonical variant statuses (#20/U2).** Where `variants.json`
   and `graph.json` disagreed, graph won (help-system/describeitcomposer/
   emptystate file-`promoted` → graph `experimental`). Legacy
   graph-`promoted` inventory without decision records (12, listed in
   §2c) stays grandfathered-in-place pending the §3.4 ruling (§4.4).
   **[ruled #22 (§2e): bulk grandfather records appended; (§4.4)]**
9. **Soft score reporting-only (#20/U6).** Relative-to-baseline scoring;
   status decided by hard gates, evidence verdict, visual baseline, and
   >2x baseline task time only. Synthetic floor ≥2 cells/≥2 contexts
   unless manifest evidence carries a waiver.
10. **Caution promotion candidate (§3.9, #24).** `surface.notesview`
    is the caution surface (`risk: caution`); its only candidate
    variant is `sidebar-collapsed`. Promoting it flips the sidebar
    default from `sidebar-tabs` (promoted #24) to collapsed — product
    call, not evidence. Also requires: a real simulator relay run
    emitting the first manifest, plus a human `manualA11yReview`
    attestation (producer never infers it). Until decided, collapsed
    stays candidate and tabs stays default.
    **[decided #25 (§2h): keep `sidebar-tabs` as sidebar default;
    `sidebar-collapsed` stays candidate. A real simulator relay run cannot
    attest a rendered variant (ScenarioRunner is protocol-level, renders
    nothing), so no simulated manifest for this variant can be emitted
    honestly; mapping scenario outcomes to variant evidence would fabricate
    completions. No human manualA11yReview attestation exists either, and
    collapsed's last PASS predates the U6 floor. Revisit only with a
    variant-rendering simulator + attestation + evidence ≥2 contexts.]**

## 5. Verification commands

```sh
pnpm uisg check                                # the gate (0 findings, sync 0)
pnpm uisg analyze --strict                     # must agree with check
pnpm --filter @notention/optimize test         # 311 tests (decide/matrix/variants/explain/seamRefs/simEvidence/…)
pnpm --filter @notention/ui test               # batched UI suites
pnpm --filter @notention/ui exec tsc --noEmit  # UI typecheck 0

# One P1.4 dimension end-to-end (baseline run first, then candidate):
pnpm uisg matrix --journeys organize-notes --contexts desktop \
  --themes default --viewports desktop-1440 \
  --surface-variant=surface.notesview=sidebar-docked        # baseline
pnpm uisg matrix --journeys organize-notes --contexts desktop \
  --themes default --viewports desktop-1440 \
  --surface-variant=surface.notesview=board-fit-columns     # candidate
pnpm uisg decide --matrix doc/uisg/matrix-<candidateRunId>.json \
                 --baseline doc/uisg/matrix-<baselineRunId>.json
pnpm uisg auto-promote   # latest decision; or --decision <ts>
                         # (bare ts resolves new decision-<ts>.json and
                         #  legacy decision-decision-<ts>.json, §4.7)
pnpm uisg promote surface.notesview/board-fit-columns --decision <ts>
                         # one-command promotion (U5): promote + types +
                         # skeleton regen + check; --dry previews
```

After any promotion, regenerate **both** (learned in #19):
`pnpm uisg types` and `pnpm uisg skeleton --write`, then `pnpm uisg check`,
committing graph + generated outputs + decision file + `decisions.jsonl`
together — or use `uisg promote` (U5), which does all of it in one command
and fails inside the command if a regen is forgotten. Run records
(`runs.jsonl`, `matrix-cache.json`, `metrics.json`) and matrix reports are
gitignored local artifacts (U4) — never commit them; bundles live in
`~/.notention/evidence`, never in-repo. `variants.json` is a generated
export of the graph variant store: regenerate it via any variants mutation
(check fails when stale, U2).

## 6. Acceptance criteria (this plan; numbers current at #37)

- **Promotion integrity:** every `promoted` variant has a rendering
  difference, a journey assertion, a matrix cell, and a
  `decisions.jsonl` record (§1 discipline, §3.4 check-enforced).
  Legacy promoted inventory dispositioned (§3.4/§4.4) **[met #22:
  12 grandfathered with no-evidence records; cap ≤4 live candidates
  per surface]; rendering/journey/matrix evidence for the 12 remains
  owed per surface (§3.2/§3.11) — grandfathering records the debt,
  it does not pay it.** **[#26 (§2i): 4 of the 12 paid by archive
  (no component gated on them; claims removed, §4.4 superseded for
  those four); 4 recorded as baseline-evidenced (notesview
  sidebar-docked/board-scroll, timeline-dated-only, value-raw);
  4 remain owed behind §3.10-gated surfaces/flows
  (mobile-property-editor ×2, settings-directory grouped+wizard)]**
  **[#34 (§2q): those 4 paid by archive under the same gate-or-archive
  rule (no shipped component reads either surface; SettingsView uses
  the hand-built directory). All 12 legacy-promoted now dispositioned:
  8 archived (#26+#34), 4 baseline-evidenced. Revival per variant =
  gate → render+assert → decide, recorded in decisions.jsonl]**
- **Legibility:** committed `decision-*.json` + `decisions.jsonl` alone
  reconstruct winner/context/evidence per surface (§3.8); matrix reports
  are never load-bearing (gitignored).
- **Dimensions:** ≥3 catalogue dimensions demonstrated end-to-end —
  already met (notesview board, notesview sidebar, timeline, match-card
  evidence; 2 promoted). Target by plan end: every §3.3 row modelled,
  promoted-or-candidate-with-evidence, none label-only.
  **[#24: all §3.3 rows modelled or deferral recorded; sidebar-tabs +
  value-humanized promoted (17 promoted total)]**
  **[#26: Capture row closed — contextual-hint promoted (decide
  PASS n=2); 14 promoted total after the 4 legacy archives]**
- **Flows:** implemented flows with green journeys 17/29 → 100% of
  *unblocked* flows (§3.10 gates the rest explicitly).
  **[#26: capture-and-edit resolves a hand-built journey in matrix
  (renamed orphan describe-it.spec, entry rot repaired); other
  orphan specs (publish/settings/mobile) remapping audit remains,
  §2i Remaining]**
  **[#27: audit closed (§2j) — publish-gate renamed+repaired
  (matrix 1/1 hand-built), settings split into settings-task/
  settings-wizard (planned flows, hand-built preview cells),
  mobile split (context-rail + capture-and-edit.mobile hand-built;
  remainder direct-only orphan-by-design). Implemented hand-built
  10/17; 7 skeleton-only named in §2j Remaining]**
  **[#28: 4 more hand-built (ontology-conflict, capture-and-edit-
  palette, capture-and-edit-keyboard, help-system-completion
  partial — complete-steps blocked on StepExecutor targets);
  implemented hand-built 14/17, skeleton-only = mobile-3 with
  per-flow blockers in §2k. Matrix local-parallel dev-server race
  recorded (sequential 4/4)]**
  **[#29: mobile-3 remodelled to shipped interactions and hand-built
  (header back-navigation, map marker→popup→note, arrange-menu order
  select); implemented hand-built 17/17, skeleton-only implemented
  flows 0. Graph steps for all 17 implemented flows now modelled
  `implemented` with shipped targets (seed stubs + planned bogus
  targets paid, §2l)]**
  **[#30: help-system-completion proves full step advance to
  `Topic Completed!` (absent guided targets skip honestly, §2m);
  mobile-map proves drop-pin capture; stale registered DevBridge
  specs retired/synced and the journey-link invariant now accepts
  hand-built specs (registered ∪ hand-built)]**
  **[#31: planned-flow registered specs closed — 5 synced+serial-verified
  with file-backed runners (help-search/video/progress, settings-task/
  wizard), 4 retired with graph links removed (help-interactive/
  contextual, mobile-property-editor, help-video-captions); flows stay
  planned per §3.10 (executor-verified specs ≠ implemented flows)]**
  **[#32: runner-less registered specs all closed — 4 synced+verified
  (next-steps, empty-state-notes-all/network, backup-and-restore), 5
  retired to hand-built record (match-and-respond sync attempted,
  seed-geometry status premise false; organize-notes, network-discover,
  skill-approval fictional state paths; empty-state-matches no such
  view). Zero runner-less registrations remain]**
  **[#33: skeleton-preview run-steps fixed (action-less effect steps
  render run buttons; skeleton journeys 7/7 serial PASS); guided help
  actions performable for create-first-note via help overlay mount —
  journey completes with zero skips (direct + matrix 1/1); other
  topics' fictional targets remain owed per §2p Remaining]**
  **[#34: four more topics performable end-to-end (describe-it-basics,
  edit-note-properties, search-basics, property-types-reference;
  help-guided-actions.spec.ts 4/4 with shipped-effect assertions);
  panel z above modals so guided Continue stays reachable]**
  **[#35: use-map/use-timeline/semantic-matching/match-explanations
  performable end-to-end + keyboard-shortcuts-reference prose corrected
  to shipped bindings (10 topics total; guided spec 9/9 with
  shipped-effect assertions — marker baseline+1, timeline event title,
  match-card details, describe suggestion); remaining 14 topics audited
  per-topic in §2r (templates/chat/settings-overlay/smart-views/tags/
  quick-capture dispositions, none fabricated); ArrangeMenu
  outside-close now click-based + deferred registration (probe-proven
  tour race); archive CLI appends variant-archive records]**
  **[#36: dead topics deleted (quick-capture-shortcuts, smart-views);
  tags-and-filters/templates/chat-basics/encrypted-chat/connect-network
  performable (15/22 topics; guided spec 13/13 — tag chip + palette,
  template saved toast, identity prompt, embedded-settings npub);
  settings-underlay architecture landed for the remaining 7 settings
  topics (remodels owed, §2s Remaining); executor `key` action +
  TagInput blur-collapse removal + DropdownMenu deferred click-close
  (probe-proven tour races); stateMatrix.spec.ts deleted —
  typecheck:test parse blocker paid, 45 pre-existing errors in 18
  untouched files now enumerated]**
  **[#37: all 7 remaining settings topics remodelled to shipped
  spines (22/22 topics performable; guided spec 20/20 direct) —
  agent-capabilities via webllm provider switch + enable toggle,
  automation-basics via master toggle + advanced section,
  nostr-keys via generate + npub/nsec fields, relay-management via
  added relay row, skill-management via test-run approval dialog,
  skills-and-ontology via edit-mode Add Root Node + skill cards;
  metaphor-plugins remapped to the editor (if/then details →
  Conditional Automation renderer), settings underlay dropped for
  it. New tests use step-number regexes + effect assertions to
  limit brittleness (§2t)]**
- **Metrics:** zero planned metric nodes (§3.7) **[met #24: 13 planned
  deleted with revival costs recorded; 13 implemented+wired]**; axe
  critical/serious 0; typecheck 0; time-to-first-match ≤ golden-path
  baseline (metric exists).
- **Tiers:** README2 Tier 0–3 graph coverage 100% or recorded gaps (§3.11).
- **Caution tier:** ≥1 simulated-evidence promotion (§3.9) or an honest
  "candidate-only" record per caution surface.
  **[#25: decided candidate-only (§4.10) — simulated emission cannot attest
  a rendered variant and no attestation exists; producer + gate tests from
  #24 stand for any future variant-rendering simulator]**
- `pnpm uisg check` green on a fresh tree after every batch; zero
  screenshot findings remain as prose (each is a variant or a default).
- **Usability (§2b):** zero dead modules in `uisg/` by importer audit
  **[met #20]**; one variant store **[met #20]**; promotion is one
  command **[met #20]**; no run artifacts tracked in git **[met #20]**;
  matrix runs flake-free (U7 exit) **[met #23]** within budget (U8)
  **[met #24: warm walls 17–50s ≤90s; batching waived w/ reasons]**;
  M1 demonstrated — a per-context default active in a normal app load
  with no URL params (U9) **[met #21, §2d]**.
