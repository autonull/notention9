# ADR 020: Decide the Six Undefined Seams

**Status:** Accepted
**Date:** 2026-12-08
**Related:** TODO45 P1.3; `core/src/constants/seams.ts` (`BUILTIN_SEAM_SPECS`),
`core/src/ui/strategy.ts` (`Seam.role`), `optimize/src/uisg/constants.ts`
(`SEAM_ROLE_VALUES`), `doc/uisg/graph.json` capabilities

## Context

`SeamRole` promised nine roles; only capture/elicit/layout (and, in the
specs table, match) had seam definitions. Every strategy claim beyond
those was ungrounded prose, and `seam-without-capability` analysis ran
only over the scanned subset — undefined roles were invisible to the gate.

## Decision

Define all nine roles in `BUILTIN_SEAM_SPECS`, grounded in the real
components that already implement them, and bind graph capabilities to
their seam:

| Role | Definition (components) | Graph capability bound |
|---|---|---|
| capture | QuickCapture, DescribeItComposer (existing) | `capability.seam.capture`, 4 strategies |
| elicit | TagInput, InsertPropertyModal (existing) | `capability.seam.elicit`, 2 strategies |
| match | LocalMatchPreview, DashboardLocalMatch (existing) | `capability.match.display`, `capability.match.respond` |
| layout | LocalMatchesPanel (existing) | `capability.seam.layout`, `capability.strategy.local-matches-panel` |
| display | NotesView, ArrangeMenu (arrangement contract) | `capability.display.notes-modes` |
| explain | MatchItem (explanation + correction callbacks) | `capability.match.explain` |
| ontology | OntologyView | `capability.ontology.edit` |
| intent | NextStepCard (inferred next step: apply/dismiss/undo) | `capability.next-steps.apply` |
| render | MetaphorRenderer | `capability.render.metaphor` |

`render` was optimizer-only (`SEAM_ROLE_VALUES`); the core `Seam.role`
union now includes it so the definition can exist in core.

Coverage is over the full enum: `collectFindings` runs with
`requireSeamCoverage: true`, so a role with no implemented capability
fails `uisg check` instead of silently not existing.

Capabilities with no seam role (network, backup, skill execution,
settings, help learning, trash/restore) stay seam-less: they are reached
through flows, not through a UI seam, and remain grounded by `source`.

## Consequences

- Adding a role to `SEAM_ROLE_VALUES` without a spec + capability now
  fails the gate; roles can no longer exist as prose.
- `seam-definitions` generation emits every builtin spec (strategy-less
  seams included), so the generated file is the complete seam registry
  and `scanSeams` sees all nine roles.
