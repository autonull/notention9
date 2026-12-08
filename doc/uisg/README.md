# UI/UX Space Graph

Planning layer over notention's seam/strategy, journey, and optimize-loop systems.
Method: `scripts/melt_ui.skill.md`. The application code remains authoritative;
when graph and code disagree, code wins and the graph is stale.

## Files

- `graph.json` — intents, capabilities, flows, steps, surfaces, predicates, effects, edges.
- `metrics.json` — friction, loop latency, probe, eval, drift, journey failures.
- `priority.json` — ranked candidates with reasons, hard constraints, Pareto front.
- `selection.json` — last selection request, result, and conflict set.
- `contexts.json` — actor/expertise/device/connectivity/locale profiles for experiments.
- `decisions.jsonl` — lifecycle transitions and adoption decisions.
- `findings.jsonl` — open/fixed/verified findings with stable IDs.
- `runs.jsonl` — run records whose `bundlePath` resolves to real evidence.
- `runs.unresolved.jsonl` — quarantined records whose evidence is gone.
- `regressions.json` — seeded regression catalogue, one per analyzer family.
- `manifests/` — compiled flow manifests with content hashes.
- `variants/` — experiment designs for seam alternatives.
- `analysis-2026-11-23.md` — findings from the 2026-11-23 session.
- `analysis-2026-11-24.md` — skeleton matrix, run-selector bug, and comparison.
- `experiments.jsonl` — experiment records (generated vs hand-built comparison).
- `ui/src/dev/GeneratedSkeleton.tsx` — generated preview from this graph.
- `ui/src/dev/SkeletonRenderer.tsx` — hand-built renderer over generated data.
- `ui/test/optimize/uisg.skeleton.*.journey.ts` — generated preview journeys.

## Commands

```bash
pnpm uisg validate                        # schema, references, reachability
pnpm uisg analyze --strict                # findings; non-zero on high severity
pnpm uisg check                           # gate: findings, sync, seeds, run paths, round-trip
pnpm uisg query --type flow               # filter by type/status/text/seam/journey/source
pnpm uisg to-journey flow.capture-and-edit --out /tmp/opencode/capture.json
pnpm uisg to-journey flow.publish-gate --conditions cancelled --emit-test
pnpm uisg run flow.capture-and-edit-palette  # compile, emit, build, run, record
pnpm uisg skeleton --write                # regenerate the preview component + preview journeys
pnpm uisg skeleton --check                # fail when generated artifacts are stale
pnpm uisg simulate flow.publish-gate --conditions pred.can-publish,pred.can-delete,confirmed
                                          # walk guards/effects/branches without a browser
pnpm uisg generate                        # write preview artifacts + flow manifests
pnpm uisg matrix                          # 8 flows x 2 viewports x 2 themes; record dimensions
pnpm uisg run flow.publish-gate --skeleton --viewport mobile-390 --theme light
                                          # run the generated preview instead of the registered journey
pnpm uisg compare <bundleA> <bundleB>     # diff evidence (run dirs or bundle.json)
pnpm uisg inventory                       # coverage: journeys, seams, variants, top priority
pnpm uisg scan                            # scan codebase for surfaces/routes/seams/journeys
pnpm uisg sync                            # propose repairs; never writes
pnpm uisg metrics --days 7                # ingest metrics -> metrics.json
pnpm uisg rank                            # (impact*confidence)/effort -> priority.json
pnpm uisg select capture --context default # constraints -> selection.json + conflicts
pnpm uisg contexts --list                 # context profiles
pnpm uisg adopt <flowId> --baseline <run> --variant <run> --hypothesis <text> --metric <name> --actor <name>
pnpm uisg decide --matrix <file> --evidence <file>  # evidence-gated statuses; no evidence stays candidate
pnpm uisg auto-promote --decision <run>  # promotes PASS decisions that carry human evidence
pnpm uisg variants promote <surfaceId> <variantId> --evidence <file>
pnpm uisg canonicalize --check-roundtrip  # stable hash; unknown-field policy is explicit
pnpm uisg regressions                     # apply seeded damage; every expected finding fires
pnpm uisg diff <baseline> <variant> --semantic
pnpm uisg findings                        # list; --mark-fixed/--verify update status
pnpm uisg runs                            # recent records; --repair relocates or quarantines
```

Playwright resolves `@notention/optimize` through `dist`; `uisg run` rebuilds
it automatically (`--no-build` skips). Journey edits outside `uisg run` need
`pnpm --filter @notention/optimize build` first.

## Conventions

- Stable IDs: `<type>.<domain>.<name>`; never derive from array position.
- Ground every implemented node: `source` paths, `seam`/`strategy`/`skill` IDs,
  `component`/`route`/`configKey`, or a registered `journey` ID.
- Step targets quote journey `Target` shapes (role+name, label, testId).
- Branches: one flow per path (`JourneySpec` steps are linear); connect with
  `alternative` edges and `next` conditions.
- Proposals carry status `planned`/`idea` and explicit `confidence`.
- No colors, pixels, or theme CSS; tokens and kit primitives decide appearance.
- Lifecycle changes go through `transitionLifecycle` so `decisions.jsonl` records
  actor, reason, evidence, and impact.
- Canonicalization preserves unknown fields by default; `strip` and `error` are
  explicit options, never silent.
- Generated previews are deterministic: `uisg skeleton --check` is part of
  `uisg check`. The preview mounts at `?uisg=1` in the dev entry (like the kit
  gallery), never as a product route; guards block actions, and consequential
  effects require the shared confirmation modal.

## Status

<!-- uisg:counts -->
nodes: 267
edges: 276
surfaces: 43
flows: 29
seams: 9
strategies: 10
findings: 0
<!-- /uisg:counts -->

The generated counts above are authoritative (findings computed by the same
pipeline as `analyze`/`check`; `checkReadmeCounts` fails the gate when they go
stale). Every ready journey is linked; seams and strategies match the code scan.

## Runtime boundary

- Code and registered journeys are authoritative. `graph.json` is generated; when the
  two disagree, the graph is stale.
- `GeneratedSkeleton` is a development preview, not a product route.
- The generated match card is a candidate behind `?generated=match-card` or
  `VITE_UISG_GENERATED_SURFACE=1`. The hand-built card remains the default.
- No graph edit changes runtime behavior by itself; promotion needs recorded evidence
  and a human decision. See `doc/decisions/ADR-040-uisg-runtime.md`.

The skeleton generator compiles 12 implemented flows into `GeneratedSkeleton.tsx`.
The latest matrix result lives in `doc/uisg/matrix-*.json`; rerun `pnpm uisg matrix`
to refresh it. Screenshots and evidence bundles are generated artifacts, not hand counts.
Generated versus hand-built publish gate remains scaffolding, rejected as a production
replacement until a human session passes.

## Promotion evidence

`decide`, `auto-promote`, and `variants promote` share one gate in
`optimize/src/uisg/evidenceGate.ts`. A variant is promotable only when all four
hard gates are `true` and at least one human session is recorded:

```json
{
  "evidenceClass": "human",
  "sampleCount": 1,
  "runId": "probe-2026-12-02",
  "gates": {
    "privacyInvariants": true,
    "planValid": true,
    "actionEffectsValid": true,
    "manualA11yReview": true
  }
}
```

`variants promote` reads one record. `decide` reads
`{ "variants": { "surface.notesview/dense": { ... } } }`. Missing gates or a
synthetic class produce `CANDIDATE`; a recorded `false` gate produces `FAIL`.
Promotion appends `variant-promotion` to `decisions.jsonl` with the run id,
sample count, class, and gate results.

Known gaps: human evidence for promotion; manual critical-path a11y review.
