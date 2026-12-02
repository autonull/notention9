# ADR-040: UISG runtime boundary

**Status:** Accepted, 2026-12-02
**Context:** `TODO41` Phase 3, P3.2

## Decision

1. Code and registered journeys are authoritative. `doc/uisg/graph.json` is a
   generated planning artifact; when they disagree, the graph is stale.
2. `GeneratedSkeleton` is a development preview. It is not a product route and it
   never replaces a shipped screen.
3. The generated match card is a candidate. It stays behind a dev flag until human
   evidence promotes it.
4. The hand-built match experience remains the default. Enabling the generated card
   must not change the default route or the accepted data shape.
5. `pnpm uisg check --compile` is the only UISG gate. It validates the graph,
   scan, journeys, manifests, skeleton, generated surfaces, and types together.
6. Promotion goes through one evidence gate. `pnpm uisg decide`, `auto-promote`,
   and `variants promote` deny promotion unless `privacyInvariants`, `planValid`,
   `actionEffectsValid`, and `manualA11yReview` pass and at least one human
   session is recorded. Missing human evidence leaves the variant `candidate`.

## Consequences

- A graph edit alone never changes runtime behavior.
- A generated surface can be removed or regenerated without a migration.
- Promotion needs a recorded run and a human decision; code changes alone do not
  promote a candidate.
