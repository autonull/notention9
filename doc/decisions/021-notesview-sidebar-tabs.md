# ADR 021: Notesview Sidebar-Tabs Variant — NoteHistoryRail API Decision

**Status:** Accepted
**Date:** 2026-12-09
**Related:** TODO46 §3.2 (`sidebar-tabs`), §3.1 dimension-scoped
variants, `surface.notesview` graph node, `NoteHistoryRail`

## Context

In canvas modes (Board/Map/Timeline with no note selected) the
desktop layout renders `NoteHistoryRail` beside the canvas even
though the canvas already shows the same notes: the audit defect
behind the sidebar dimension is a duplicated list taking ~22% of
the width. Two fix candidates were modelled:

- `sidebar-collapsed` — hide the rail in canvas modes, show a slim
  arrange bar (mode/sort/group + mode label). Implemented and
  journey-asserted; promotion queued on a ≥2-context matrix (#19/#21).
- `sidebar-tabs` — “sidebar as switchable tabs instead of a second
  list.” Unimplemented: it was label-only because no API decision
  existed for what the tabs switch or where they live. §3.2 requires
  this note before rendering.

`NoteHistoryRail` already owns the section tablist
(All/Tasks/Tags/Trash with counts, `role=tablist`) plus search and
the note list, driven entirely by props from `NotesView`
(section state lives in `ViewNavigationContext` via `useView`).

## Decision

Implement `sidebar-tabs` in `NotesView`, not in `NoteHistoryRail`:

1. **No `NoteHistoryRail` API change.** The rail is simply not
   rendered in canvas modes under this variant (same gate as
   `sidebar-collapsed`). Its props, tablist semantics, and list
   behaviour in list mode are untouched.
2. **Tabs bar in the canvas column.** Where the collapsed variant
   shows the arrange bar, the tabs variant shows a section tab bar
   (`data-testid="notesview-tabs-bar"`, `role=tablist`) rendering
   the same four sections with the same counts the rail would show,
   plus the same `ArrangeMenu` the collapsed bar carries (mode
   switching must remain reachable in canvas modes).
   Tabs call the existing `setNotesSection`; the note index
   (`selectIndex`) already re-subsets/group canvas items by
   section, and `trash` already forces list mode — so switching
   tabs visibly re-arranges the canvas with no new state.
3. **Scope.** Canvas modes without a selected note only. List mode
   and the selected-note editor layout are unchanged (the rail
   renders there under every sidebar variant, as with collapsed).

Rejected: a `tabs` prop on `NoteHistoryRail` rendering a stripped
rail. The rail list/search/pane-resizer would be dead weight in
canvas modes, and variant branching already lives in `NotesView`
(the collapsed precedent).

## Consequences

### Positive

- The variant renders observably differently from both `docked`
  (second list) and `collapsed` (arrange-only bar): section tabs
  with counts switch the canvas subset.
- Zero new state or props; section state, counts, and index
  filtering are reused as-is.

### Negative

- The tab definitions (ids/labels) are duplicated between
  `NoteHistoryRail` (`SECTIONS`) and `NotesView`. Acceptable while
  the variant is a candidate; extract a shared constant if promoted.

### Neutral

- `sidebar-tabs` stays `candidate` until a matrix round records a
  decide PASS (§3.2 exit); this note does not promote it.

## Verification

- organize-notes journeys (desktop + mobile) with
  `NOTENTION_UISG_VARIANT_SURFACE_NOTESVIEW=sidebar-tabs`: rail
  absent in Board mode, tabs bar visible; clicking Trash forces
  list mode (rail returns on the trash subset).
- Matrix + `decide` PASS recorded in the §3.2 continuation (TODO46 §2f).
