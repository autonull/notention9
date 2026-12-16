# Notention — TODO50: Remaining work, reorganized (successor to TODO49)

**Created:** 2026-12-14 (successor drafted at TODO49 #101).
**This file is the single current plan.** TODO49 is frozen as the
historical record at #101 (continuations #49–#101: gate baselines,
Met records, demo-video track, perf/preload chain #90–#101); do not
append to it. TODO48 remains the preserved Development Opportunity
Catalog (untouched). TODO47/TODO46/TODO45 remain frozen earlier
history.

**Status (#45, 2026-12-15):** All §2.0–§2.7 work is
executed and recorded below: notebook-parity surface +
voice (#1–#6), section rail + quiet cards (#8–#9), icon
disclosures (#12), UI audit (#13), verify + recapture +
gallery/space (#15), hardening (#15), localhost llama.cpp
provider rejected incl. unloaded remeasure (#6/#16).
**§2.8 refinement complete (#17–#22); user T5 re-verdict
#2 on the #22 captures: revise again** (directives in §1
row 6) → executed as §2.9 same day (#23), full screenshot
set refreshed (showcase 48/48, space audit 38/38);
proportional-units pass followed (§2.10, #24 — px→rem,
rendering-identical at default root). **User re-verdict #3
(#25): better, sufficient to continue development, but not
yet the comfortable/iconic feel** → comfort pass as §2.11
(#25). **§2.12 (#26, user-directed continuation): accent
means something — primary Respond only for complete
matches, borderless selected list row.** **§2.13 (#27):
full 48/48 evidence set refreshed post-§2.12; note/detail
capture race fixed.** **§2.14 (#28): look-#4 directive —
Respond buttons (inconsistent blue/grey) replaced by a
uniform icon-only arrow; Chat/Connect likewise.**
**§2.15 (#29): feed-card actions (Apply/Save/Chat) join
the icon-chip language.** **§2.16 (#30): command palette
rows carry per-action icons (was one repeated category
icon per row).** **§2.17 (#31): full verify gate refresh
— L0–L3 must-pass lanes green (no code change).**
**§2.18 (#32): space audit 38/38 + idle strobe clean
(main 0.05% busy).** **§2.19 (#33): full showcase set
refreshed post-§2.14–16 (48/48 serial); note/context +
replies frames now show the uniform arrows (were stale
pre-§2.14 text Respond); map capture race fixed
in-stream (scene waits for leaflet pins).** **§2.20
(#34): icon-only controls that carried title only now
carry `aria-label` + `title` (PropertyBlock ×9,
CopyableField copy, geo map picker, help video play).**
**§2.21 (#35): a11y lanes refreshed post-§2.20 — axe
10/10 (both themes incl. rail-open), next-steps-a11y
4/4, guided-help 42/42 (no code change).** **§2.22
(#36): perf-budget lane measured with preview — TTI
519 ms, INP 30 ms, bundle 305 KB, heuristic 5 ms, all
budgets pass (no code change).** **§2.23 (#37): full
verify refresh post-§2.20 — L0–L3 must-pass lanes
green in chunks, counts at baseline (no code change).**
**§2.24 (#38): full journeys+mobile suite in serial
chunks — 2 stale specs fixed in-stream (export-import,
keyboard-navigation), all 37 spec files green.** **§2.25
(#39): optimize journeys lane — help seed + keyboard
registry journey fixed, 17 orphan skeleton journeys
deleted, suite green (31 files / 29 tests).** **§2.26
(#40): rail action-row consolidation — match-card `?`+chip
ride the title row (no separate action row), NEXT
apply neutral (accent in rail = strength data only);
11 showcase frames refreshed.** **§2.27
(#41): feed + extraction-review bare glyphs become
secondary icon chips (feed actions ride the chip row);
stale suggestions/chat frames refreshed post-§2.26.**
**§2.28 (#42): restore glyph fixed — uturn-left replaces
the rotated copy icon (same glyph as feed Save/fork);
permanent-delete carries error tint at rest; trash
capture refreshed.** **§2.29
(#43): shortcut-card labels wrap instead of truncating
(`Command…`/`Search not…` in explore frame); stale
connect-identity frame refreshed post-§2.27.**
**§2.30 (#44): full verify refresh post-§2.26–29 —
L0–L3 must-pass lanes green, no code change.**
**§2.31 (#45): editor page-header tools (add-detail,
dictate, Describe-it, tag-add, suggest-tags) were bare
h-6 glyphs beside the bordered detail/tag pills —
now secondary chips at rest, same tokens.**
**Open now: user look #4 continues on the #45 captures**
(§3; screenshots-only, #18 — no videos unless asked), then
motion polish only after a positive verdict. Everything
else waits on real-user sessions (§1.6) or a Gate-3
decision (§4).
**Reading guide:** forward truth = this Status + §1 + §2.8
+ §3 + §6. §2.0–§2.7 slice records and the §5 log are the
executed history — statements there are as-of their
continuation (#21 annotates the two stale forward claims).
Verify history: passes at #5 (411 s, 3 latent defects fixed
in-stream), #11, #15 (generateId defect fixed in-stream);
counts in the §5 log, gate baseline in TODO49.

## 1. Usability concerns (queued discussion)

Raised by the user 2026-12-14 ("fundamental usability
concerns"), deferred until this successor was drafted so
decisions land in a lean file. **Discussion open:** ten
concerns are recorded and confirmed below (rows 1–4 executed:
§2.0, §2.3, §2.4, §2.5; row 5 executed: §2.8; row 6 executed:
§2.9; row 7 executed: §2.10; row 8 executed: §2.11; row 9 executed: §2.12; row 10 executed: §2.14);
further concerns are expected and reprioritize §2 first. Record each as raised (date, concern, decision,
affected section) and reprioritize §2 from the outcomes
before starting further engineering.

| Date | Concern | Decision | Affects |
|---|---|---|---|
| 2026-12-14 | System must feel like a regular free-form notebook/notepad/TODO app: at minimum just typing/speaking into it; everything else via careful progressive disclosure. User doubts current UI meets this (screenshots show complexity/noise beyond a simple notebook). | **Confirmed 2026-12-14: UI paradigm is priority 1.** Target: nearly notebook-app parity, especially new-user/empty notebook; just type (and speak, where supported) into it; all other functionality preserved and reorganized behind progressive disclosure — nothing removed. Assessment basis: skeleton already notebook-like (list+editor, empty state, keyboard capture); chrome density (dual search, arrange control, filter tabs/counts, status line, row metadata, permanent context rail) and missing voice input are the gaps. | New §2.0 candidate ahead of §2.1 (llama.cpp provider demoted); §3 rows unchanged; slice 1 executed as TODO50 #1 |
| 2026-12-14 | The right sidebar (note context rail: matches, actions, etc.) is a total clusterfuck and needs drastic redesign. | **Confirmed 2026-12-14 (user-directed shape): one list with expanding sections.** All top-level items visible at once; selective individual drill-down into sections/items; sections may lead to popups/modals. Chat is summarized as such an item, opening a modal containing the chat. No tabs. Audit basis (#8): 4 permanent tabs with counts hide 3 of 4 surfaces; the Matches tab stacks a status card, receipt timeline, and missing-detail banner above the matches; each match card repeats score/summary/receipt/chips (four styles) with expanded details restating the chips; a full ChatPanel is squeezed into the narrow rail. | New §2.3 rail redesign at priority 1; §3 rows unchanged (T5 cuts predate the redesign — recapture owed again after §2.3 before the verdict) |
| 2026-12-14 | Sidebar still awkward after §2.3; needs further streamlining. Directives: don't write "Expand this" — use an icon; don't write "Why…" — use an icon for "Explain". | **Confirmed 2026-12-14 (user-directed): disclosure buttons in the sidebar become icon-only.** Scope: hand + generated match-card explanation toggles ("Why this match?" / "Hide details"), NextStepCard "Why this step?", NextStepStrip "Why" — all become a question-mark icon button with accessible name "Explain", testids/aria-expanded preserved. Section headers keep their text labels (navigation, not disclosures). | New §2.4 at priority 1 (ahead of blocked §3 rows) |
| 2026-12-14 | Complete UI audit before next capture: get the UI looking/feeling good while conserving CPU/battery/screenspace/time. | **Confirmed 2026-12-14: audit-first continuation (§2.5).** Method: static greps (animation/blur/polling/transitions), strobe headless idle recording, fresh showcase captures across surfaces. Fixes bounded to evidence-backed waste; accepted items recorded, not churned. | New §2.5 at priority 1; recapture after audit fixes (still owed, §3) |

| 2026-12-15 | User reviewed the `demo-2026-12-15` cuts (#15): UI still reads half-baked; needs more experimentation and work/refinement toward the ultimate comfortable UI. | **Confirmed 2026-12-15: refinement program at priority 1.** Direction: continue streamlining, consolidating, iconizing, mnemonic styling, font-size varying, and reorganizing — classic, unique but familiar, inspiring, comfortable for everyone. T5 verdict recorded as **revise** (§3); motion polish stays gated on the re-verdict after refinement. Contract unchanged: nothing removed, reorganized behind progressive disclosure. | New §2.8 program ahead of blocked §3 rows; slice 1 executed as TODO50 #17 |
| 2026-12-15 | User T5 re-verdict #2 on the #22 captures: vary font sizes more to focus attention; "New Note" should be icon-only (smaller, less distracting); "Respond" button too tall/wasteful; "Matched … requirements" clunky — consider a small inline bar chart of relative match strength; too few icons/emojis as familiarizable mnemonics; remove unnecessary borders for visual simplicity — variation only to convey visualized data, not arbitrary theming ("form follows function"). | **Confirmed 2026-12-15: executed as §2.9 (#23).** Root cause for Respond found: unconditional `.touch-target-48` in `index.css` forced ≥48px on every Button on desktop (defeating token sizes since forever; theme.css coarse-only rule documented the intent) — scoped to coarse pointers. New-note icon-only everywhere; strength segmented-tick bar replaces the matched-requirements sentence (full sentence sr-only); type hierarchy stepped (list titles 14px, match titles 13px semibold text); mnemonic icons added (rail section tabs, all 18 settings tabs); borders removed where bg already separates (match cards, explanation panels, NEXT strip/card) and kept only where they carry data (stale dashed state, error/warning boxes, chip token edges, search fields). Icons over emojis: the icon set is the consistent mnemonic system; emoji rendering varies by platform. | New §2.9 record; T5 re-verdict #3 owed on #23 captures (§3) |
| 2026-12-15 | Can pixel measurements be eliminated entirely, relying only on proportional sizing? | **Confirmed 2026-12-15: executed as §2.10 (#24).** Answer with one recorded boundary: shipped UI is now px-free as design values — Tailwind spacing was already rem; font sizes move to a `@theme` rem scale (`text-ui-*` utilities), arbitrary lengths and CSS lengths convert px→rem (media queries→em), theme radius tokens/schema likewise. Irreducible px remains only where px is the API, not a design choice: runtime-measured JS values (swipe transform, Toast gap prop, scrollHeight assignment), canvas/leaflet internals, SVG viewBox/attrs, unitless stroke widths; tests/dev/legacy-generated surfaces are not shipped UI (promoted generated surfaces regenerated from swept templates). Rendering is identical at the default 16px root (÷16 conversions are exact); everything now scales with the user's root font-size. | New §2.10 record; T5 re-verdict #3 owed (§3) |
| 2026-12-15 | User re-verdict #3 on the #23/#24 captures: looks better, but still doesn't feel comfortable enough — can't quite pinpoint it. Sufficient for continuing development; feels like an opportunity remains to truly capture the streamlined, classic, iconic Notention experience. | **Confirmed 2026-12-15: development continues; comfort pass executed as §2.11 (#25) from capture audit.** Named discomforts (audit of editor/matching/board/chat/palette frames): editor measure 88ch ≈92 chars/line (not page-like); board/grid cards still boxed while rail cards went borderless (#23) — two card languages; strength ticks timid at capture scale; rail cards cramped (p-2.5) against the airy editor. Fixes: measure 68ch, grid cards borderless (selected=ring, very-low-priority dashed kept as state), ticks h-2/w-3 + fraction stepped up, card padding p-3. Audited-kept: modal borders (elevation is functional), raised-at-rest cards (muddies light theme — padding instead), chat/palette surfaces (already comfortable). Motion polish still waits on the next user look (§3). | New §2.11 record; user look #4 next (§3) |
| 2026-12-15 | User directed continuation of TODO50 implementation while look #4 (§3) pending. | **Confirmed 2026-12-15: §2.12 executed from re-audit of the #25 captures.** Named incoherences: generated match cards made every partial match primary-blue while the hand card never did (accent carried no data); selected list row still boxed while board/rail cards went borderless (#23/#25). Fixes: primary Respond only when complete (matched ≥ required), partial = secondary (hand + generated + template); selected row borderless (raised surface + accent bar carry selection). Motion polish still gated on look #4 (§3). | New §2.12 record; user look #4 on #26 captures next (§3) |
| 2026-12-15 | User look #4 (partial, on #27 captures): the 'Respond' buttons in `matching/results.png` are not fully consistent — each should just be replaced with a '->' arrow indicating the next action; consider other opportunities to replace labels with icons without making it unclear. | **Confirmed 2026-12-15: executed as §2.14 (#28).** Uniform icon-only secondary chips on every match card (hand + generated + template): Respond → arrow, Chat → speech bubble, Connect → person-plus; `aria-label` + `title` carry the verb, testids preserved. §2.12 completeness-colour superseded (the ticks already encode completeness). Audited-kept text where an icon would lose meaning: NEXT-strip verbs (Widen/Add), Publish, receipt follow-through verbs, View in details. | New §2.14 record; user look #4 continues on #28 captures (§3) |


Standing context the discussion inherits (from TODO49, not
prejudged): no real-user latency distribution exists yet (§3,
§1.6 of TODO49); T5 demo-video verdicts are still owed (§3);
provider preference was settled at TODO49 #101 (smallest model
first, Gemini opt-in only); the 0.8B local-model candidate is
§2.1 below.

## 2. Engineering candidates (priority order)

§2.0 slices 1–3, §2.1 recorded rejection, §2.3 slices 1–2,
§2.4 icon disclosures, §2.5 UI audit, §2.6 recapture +
verify gate, and §2.7 hardening/cleanups are all done
(#1–#16). **§2.8 refinement done (#17–#22); §2.9 done
(#23)** from T5 re-verdict #2 (§1 row 6); **§2.10 done
(#24)** proportional units (§1 row 7); **§2.11 done (#25)**
comfort pass from re-verdict #3 (§1 row 8); **§2.12 done
(#26)** accent-means-complete + borderless selected row
(§1 row 9); **§2.13 done (#27)** evidence integrity
(full-set refresh + detail race fix); **§2.14 done (#28)**
icon-only match-action arrows from look #4 (§1 row 10);
**§2.15 done (#29)** feed actions icon-only (§1 row 10 audit);
**§2.16 done (#30)** palette per-action icons; **§2.17
done (#31)** verify gate refresh (no code change); **§2.18 done (#32)**
space/idle audit refresh; **§2.19 done (#33)** full
showcase refresh post-§2.14–16 + map capture race fix;
**§2.20 done (#34)** icon-only aria-label audit fix;
**§2.21 done (#35)** a11y lane refresh (no code change);
**§2.22 done (#36)** perf-budget lane with preview;
**§2.23 done (#37)** full verify refresh (no code change);
**§2.24 done (#38)** full journeys suite + 2 spec fixes;
**§2.25 done (#39)** optimize journeys lane fixes;
**§2.26 done (#40)** rail action-row consolidation +
NEXT accent neutral; **§2.27 done (#41)** feed/extraction
icon chips + stale-frame refresh; **§2.28 done (#42)**
restore glyph semantics (uturn-left) + permanent-delete
tint; **§2.29 done (#43)** shortcut-label wrap + stale
connect-identity refresh; **§2.30 done (#44)** verify
refresh post-§2.26–29 (no code change); **§2.31 done
(#45)** editor-header tool chips (add-detail/dictate/
Describe-it/tag-add/suggest-tags secondary at rest).
**Remaining-work
order:** user look #4 continues on the #45 captures (§3) →
motion polish only after a positive verdict. Everything
else waits until §1 raises a new concern or a §3 row
unblocks on a human/Gate-3 decision.

### 2.0 Notebook-parity default surface (priority 1, from §1)

Target: nearly notebook-app parity, especially new-user/empty
notebook — just type (and speak, §2.0 slice 3) into it; every
other capability preserved behind progressive disclosure.
Nothing is removed; presentation is reorganized.

- **Slice 1 (done, TODO50 #1): empty-notebook parity.** The
  first-note screen (already rail-free) is now capture-first:
  an autofocus field ("Type here — it becomes your first note")
  creates the first note from typed text and opens it in the
  editor; preset copy reframed from knowledge-graph to
  notebook; "Load sample workspace" wired to the real
  `useDemoWorkspace` loader (was a toast-only stub that loaded
  nothing); keyboard-shortcuts card removed from the first
  screen. Optimize journey `empty-state-network` retargeted
  from the removed shortcuts card to `first-note-capture`
  (uisg journey-target-drift finding cleared). Perf harness
  INP setup now clicks the shipped CTA testid instead of blind
  coordinates (the capture field moved into its old spot).
  Proof: `empty-notebook` journey 2/2, `two-client-relay`
  (empty-state CTA consumer) 2/2, optimize journey 1/1,
  `uisg check` CHECK OK after sync.
- **Slice 2a (done, TODO50 #3): slim sidebar chrome.** One View
  disclosure (`sidebar-view-toggle`, session state, no settings
  key) in the history-rail header now carries the Arrange
  control and the filter tabs with counts; the default
  non-empty surface shows search + list only (header
  omni-search and New note unchanged). The counts status line
  is sr-only (`role="status"` live region) and deliberately
  stays mounted outside the disclosure so screen readers keep
  result counts while collapsed. A non-All section starts
  expanded (toggle reads `View · <section>`) so the active
  filter is never hidden. Row metadata de-emphasized: type
  chip is quiet faint text (no box), and chip + relative date
  are hover/focus-revealed on desktop rows (always quiet-
  visible on touch and in Trash); the trash action was already
  hover-revealed on desktop. Board/map/timeline bars
  (`notesview-collapsed-bar` / `notesview-tabs-bar`) unchanged.
  Guided tours keep working: the help executor's `findElement`
  opens the disclosure when a step targets a missing
  `arrange-*` control (poll finds it next pass, #99 pattern).
  Journeys use the idempotent `openSidebarView` support helper
  where the rail is mounted. Proof: organize + mobile-arrange
  4/4 desktop/390px (baseline 4/4 pre-change), new rail unit
  tests 2/2 (+ row tests 4/4), guided file incl. chat topics +
  completion + capture-and-edit + axe-audit all pass in the
  exit batch (65 passed); the 6 golden-path context-rail
  failures in that batch are pre-existing — identical on a
  clean tree (stash baseline) — and move to slice 2b below.
  `uisg check` CHECK OK; tsc/typecheck:test and lint lanes
  clean.
- **Slice 2b (done, TODO50 #4): context rail on invocation.**
  The auto-open effect is removed (root cause of the carried
  golden-path defect: auto-open flipped the rail open after
  the journey's `isVisible()` check, so its toggle click shut
  it again). The rail now opens only via the labelled Context
  toggle (`context-toggle`, functional setter, persisted
  open-preference honored — fresh sessions default closed);
  the toggle's attention badge counts waiting items only
  (matches + replies), no longer next-step/contact noise. Rail
  contents unchanged (Next/Chat/Matches/Replies). Guided tours
  keep working via executor reveal: steps targeting
  rail-internal testids/selectors/tabs open the rail in-page
  (the help overlay covers the toggle for pointer clicks, so
  journeys must not click it mid-tour — semantic-matching and
  match-explanations now assert the closed pane at Step 1 and
  let the tab-matches step reveal it). Journeys invoke via the
  idempotent `openContextRail` helper (reads `aria-pressed`,
  never blind-toggles). Showcase/audit scenes invoke the
  toggle explicitly instead of seeding the persisted key, so
  recaptures show the shipped default surface first.
  Carried defect fixed with invocation + opener together.
  Proof: golden-path 17/17 (was 11/17 with the six context
  tests red on a clean tree), guided full file + completion +
  axe + two-client-relay pass (semantic/match-explanations
  re-run green after the overlay fix), next-steps desktop +
  a11y + mobile and match-and-respond mobile suites 20/20,
  new EditorHeader badge tests 3/3, tsc/typecheck:test clean,
  `uisg check` CHECK OK, lint lanes clean. Demo/showcase cuts
  recaptured after 2b at #7 (below) before any T5 verdict is
  requested (§3).
- **Slice 3 (done, TODO50 #6): voice capture.** One shared
  `useDictation` hook + `DictateButton` (existing
  `MicrophoneIcon`, `aria-pressed` listening state, final
  transcripts only — interim results are not inserted;
  recognizer aborted on unmount, listening cleared on
  error/end). Wired into the first-note capture field
  (dictated phrases append to typed text) and the editor
  (next to Describe it; phrases insert at the cursor via the
  Tiptap ref). The button renders nothing where
  `SpeechRecognition`/`webkitSpeechRecognition` is absent —
  no stub affordance anywhere. **Exit met:** unit proof with
  a fake recognizer 4/4 (`DictateButton.test.tsx`:
  unsupported-hidden, final-only dictation + toggle-off,
  error clears listening, unmount aborts); headless journey
  `voice-capture.spec.ts` 3/3 (control absent with the APIs
  deleted, fake-recognizer dictation fills the capture field
  and creates the note, fake-recognizer dictation inserts
  into the open editor). Regression: `empty-notebook` 2/2,
  golden-path 17/17 (headless Chromium exposes a native
  recognizer, so the editor button now shows there gated by
  the same support check), tsc/typecheck:test clean,
  `uisg check` CHECK OK, tone/fabricated lints clean,
  optimize suite 319/319.

### 2.1 Localhost llama.cpp provider — measured, rejected (#6)

Carried from TODO49 #101. The shipped UI offers heuristic
(`LocalProvider`), in-browser WebLLM (default Llama-3.2-1B since
#101), and remote Gemini (explicit selection only). Optimize
tooling already defaults to an on-disk 0.8B GGUF
(`models/Qwen_Qwen3.5-0.8B-Q4_K_M.gguf`, 580 MB) via
`optimize/src/prompts/providers/llamaCppProvider.ts` —
OpenAI-compatible `http://localhost:8080/v1`.

1. **Measure (zero code):** run the existing canary/perf lanes
   with `LLAMA_MODEL_PATH` pointing at the 0.8B GGUF; record
   extraction accuracy on eval cases and p50/p95 against the
   perf budgets (LLM p50 ≤ 800 ms, p95 ≤ 1500 ms).
2. **If viable:** add a localhost-server provider to the shipped
   UI (`BaseProvider` interface; AI SDK `createOpenAI({baseURL})`
   transport mirroring `RemoteProvider`, TODO49 #97) behind an
   explicit settings opt-in (endpoint field). Rank by measured
   size/latency under the #101 smallest-first principle; Gemini
   remains last and opt-in only.
3. **Exit (met by recorded rejection, TODO50 #6):** measured
   numbers recorded here, then either the provider lands
   with unit + journey proof, or a recorded rejection with
   the numbers that decided it. **Decision: do not land the
   localhost llama.cpp provider now.** Reopen only if a
   remeasure on an unloaded/target machine meets the latency
   budgets below (p50 ≤ 800 ms, p95 ≤ 1500 ms) — or a smaller/
   faster model or trimmed prompt changes the numbers.

   **Measurement record (2026-12-14, this box, load avg ~4 —
   directional per TODO49 #95).** Two latent lane defects
   found and fixed in-stream before numbers meant anything:
   (a) the embedded provider defaulted to a 2048-token
   context, smaller than the ontology system prompt +
   few-shot, so every canary extraction failed context-shift
   compression and silently fell back to deterministic
   extraction (the pre-fix "llamacpp" golden 4/10 was the
   deterministic score) — provider default is now 8192 and
   `eval:canary` accepts `--context-size`; (b) `perf:budget`
   built a bare heuristic pipeline, so with `LLAMA_MODEL_PATH`
   set it still reported heuristic latencies as LLM
   latencies — it now wires `LlamaCppProvider` as the AI
   stage when `LLAMA_MODEL_PATH`/`LLAMA_CPP_SERVER_URL` is
   set (no-env verify behavior unchanged). Accuracy (embedded
   node-llama-cpp, GPU layers offloaded 26/26):
   golden gate llama 9/10 vs deterministic 4/10 (only miss:
   noisy transcript `need contains milk,eggs`); quality
   extraction (100 cases) llama 2/100 exact-match, mean F1
   0.304 vs deterministic 0/100, F1 0.167; 1/100 quality
   cases hit the bridge disposed-session fallback (embedded
   session-reuse fragility, golden 0/10). Latency
   (`perf:budget --runs=20 --skip-browser`, full pipeline
   incl. AI stage, n=20): heuristic p95 38 ms (pass ≤300);
   LLM p50 979 ms (**fail** ≤800), p95 2671 ms (**fail**
   ≤1500); elapsed 38 s incl. model load. The shipped
   transport would be browser→llama-server HTTP (same
   inference, plus HTTP overhead), so these numbers are the
   optimistic side of the latency question. Quality gain
   over deterministic is real but absolute F1 0.304 is
   modest, and the size/latency ranking under #101 does not
   rescue a provider that misses both latency budgets while
   also requiring a separately-run local server. Commands:
   `LLAMA_MODEL_PATH=models/Qwen_Qwen3.5-0.8B-Q4_K_M.gguf
   pnpm exec tsx optimize/src/cli.ts eval:canary
   --provider=llamacpp --golden-only` (9/10, 28 s, no flag
   needed after the default fix); same with `--quality-only`
   (2/100, F1 0.304, 290 s).

   **Unloaded remeasure (2026-12-15, TODO50 #16, load ~1–3):**
   the #6 latency caveat ("load avg ~4 — directional") is now
   retired. Same commands on a quiet box: `perf:budget
   --runs=20 --skip-browser` (n=20, incl. model load) —
   heuristic 28 ms (pass ≤300); LLM **p50 1313 ms (fail
   ≤800), p95 2655 ms (fail ≤1500)** — p50 worse than the
   loaded #6 run (979 ms), i.e. the miss is not load-driven
   (small-n variance, same conclusion). Golden canary
   identical: 9/10 (same noisy-transcript miss). **Decision
   stands:** the localhost llama.cpp provider stays rejected
   on latency; accuracy did not change. Reopen only under
   the original conditions (smaller/faster model, trimmed
   prompt, or budgets revised by a §1 decision).

### 2.2 Full `pnpm verify` (done, TODO50 #5)

**Exit met:** `pnpm verify` exit 0 in 411 s (2026-12-14,
attempt #4; counts below). Attempts #1–#3 each surfaced one
latent lane defect, fixed in-stream and committed separately:
(1) panel/status codegen templates emitted pre-consolidation
components that clobbered the committed Base wrappers and
invalidated pipeline types — templates now emit the wrappers
byte-identically and types emit after generation
(`d8658622`); (2) the optimize runner defaulted to the
`journeys` Playwright project, so every `uisg run` lane found
no tests — defaults to `optimize`, and the golden-path/next-steps
registry journeys invoke the context toggle explicitly with
the match-facet wait retargeted to current matcher output
(`f58d52a9`); (3) `componentMap` scan resolved generator
shadow files in `items/` over real components, and the
pipeline types stage omitted `selectionData` — real dirs now
scan first, types stage writes all three artifacts, and the
golden-path graph flow/skeleton/manifest were synced
(`2bdcc054`). Passing counts (attempt #4): core 1253, agent
29, cli 6, optimize 319 (+4 skipped), UI batched 67 files
(7 batches), match canary pass, uisg check + optimize pass,
L2/L3 flows 6/6 (capture-and-edit, golden-path, publish-gate,
ontology-conflict, capture-and-edit-palette,
capture-and-edit-keyboard), matrix (affected ≤20 cells,
report-only) + decide + auto-promote pass (match-card
`expanded-reason` re-promoted provisional, sampleCount 1;
artifacts `b4169e0f`), perf budgets pass (heuristic 8 ms;
LLM p50/p95 4 ms on the heuristic fallback — no LLM
configured in verify; bundle 302.6 KB; TTI 541 ms; INP
30.1 ms). Generator exhaust (untracked items/editors/test
shadows, scan/summary timestamps) is cleaned/restored after
runs, not committed.

### 2.3 Context-rail redesign (priority 1, from §1 #8)

User-directed shape (§1 row 2): the right sidebar becomes
one list of expanding sections — every top-level item
visible at once, drill-down selective per section/item,
detail-heavy surfaces in popups/modals. Nothing removed;
presentation reorganized (same contract as §2.0).

- **Slice 1 (done, TODO50 #8): sections replace
  tabs; chat becomes a modal item.** `NoteContextRail`
  loses the 4-tab bar: Next / Matches / Replies are
  accordion section headers (`note-section-<id>-toggle`,
  `aria-expanded`, quiet counts) in one scroll; Chat is a
  summary row (`note-chat-open`) opening `ChatPanel` in a
  `Modal` (`note-chat` testid preserved inside). Sections
  with content open by default per note (next steps
  exist / matches > 0 / replies > 0); the `?tab=` deep
  link remains as an initial-open seed (`noteTab`
  plumbing kept) so existing links/journeys keep working.
  The Matches tab's stacked status card + timeline +
  missing-detail banner consolidate into one quiet meta
  line in the Matches section (`note-status` /
  `note-timeline` testids preserved). Help executor
  reveal expands the containing section (or opens the
  chat modal) for guided steps; help topics retarget
  `tab-*` steps to section toggles / `note-chat-open`.
  **Exit met:** rail unit tests 7/7 (headers visible
  collapsed, live default-open until user toggles, `?tab=`
  seed, chat modal open/close); golden-path 17/17,
  next-steps desktop/a11y/mobile + two-client-relay 14/14,
  axe-audit rail case green, guided rail topics 5/5
  (semantic-matching, match-explanations, chat-basics ×2,
  encrypted-chat — executor reveal expands sections/opens
  the chat modal, topic JSONs retargeted), showcase
  matching/note-context/note-replies/note-chat 4/4, audit
  space baseline green (regenerated captures show the new
  rail), optimize registry golden-path + next-steps
  journeys green (`uisg sync --apply` + skeleton + manifest
  re-emitted via `uisg run flow.golden-path`), core
  1252/1253 (1 timing flake in FaultInjection, 17/17 on
  rerun), optimize 319/319, tsc/typecheck:test clean,
  `uisg check` CHECK OK. Live defaults matter: matches and
  next steps can arrive after the rail mounts while
  extraction settles, so defaults recompute until the user
  toggles a section (override sticks; rail keyed by note
  id). Demo/the T5 cuts predate this redesign — recapture
  owed again before the verdict (§3).
- **Slice 2 (done, TODO50 #9): match-card internals are
  quiet rows.** Both the hand `MatchItem`
  (`components/match/MatchItem.tsx`) and the generated
  `MatchCard`/`MatchItem` (item template in
  `optimize/src/uisg/templates/item.ts`, regenerated via
  `uisg generate --surface surface.match-card|surface.matchitem`)
  now collapse to title + one-line why (`match-summary`:
  result summary, else first-match line / stripped content
  excerpt) + one primary action (Respond/Chat/Connect, or
  the receipt follow-through set once a chain exists) +
  the `Why this match?` disclosure. Score/direction/author
  meta, match details, conflicts, missing detail, and
  assumptions live only inside the disclosure; the hand
  card's four collapsed chip styles are gone (`MatchBadge`
  deleted — its `expanded-reason` marker now sits on
  `MatchDetail`), and the generated card's inline
  Matches/Conflicts/Missing lists, avatar, type badge, and
  View button moved behind its disclosure (View renders
  inside the details panel; conflict reasons ride the
  details lines). The hand receipt line stays collapsed
  when present — it is post-action confirmation, not
  explanation, and golden-path/mobile assert it directly.
  Testids preserved throughout (`match-open`, `match-summary`,
  `match-delivery`, `match-explanations` now wraps the
  details content, `match-explanation-toggle`/`-details`,
  `match-correct-<key>` inside details, `match-card`,
  `match-card-explanation-toggle`/`-details`, action
  buttons). Two in-stream latent defects fixed: (1) parity
  axe now audits the opened details and `--app-faint` text
  inside them fails WCAG AA (4.41:1) — detail text in both
  cards switched faint→muted; (2) guided topics
  `match-explanations`/`semantic-matching` failed at the
  "Open Matches" step (reproduced identically on a clean
  tree): the executor's click on the section toggle closed
  the section the slice-1 live defaults had already opened
  — `StepExecutor` now skips re-clicking an already-open
  `note-section-*-toggle` (core unit +1). **Exit met:**
  hand unit 6/6 (new quiet-row test: collapsed has no
  score/chips/correct buttons, details carry them),
  generated MatchCard/MatchItem unit 9/9 each, core
  StepExecutor 18/18 and core full 1254/1254, golden-path
  17/17 (incl. parity: title+Connect collapsed, 92%/
  MISSING after opening both disclosures, axe clean),
  typed-need 1/1, match-and-respond mobile 5/5,
  two-client-relay + axe-audit 12/12 (constraints journey
  opens the disclosure before asserting MISSING keys),
  guided match-explanations + semantic-matching 2/2,
  optimize 319/319 (+4 skipped), tsc/typecheck:test clean,
  `uisg check` CHECK OK, lint lanes (tone, fabricated,
  schemas, optimize:check) clean. Demo scene parity block
  retargeted the same way (runs at recapture). Demo/the T5
  cuts predate this slice too — recapture owed before the
  verdict (§3).

### 2.4 Sidebar icon disclosures (priority 1, from §1 row 3)

**Done (#12): disclosure buttons are icon-only.** User
direction: no "Expand this" / "Why…" text — an icon for
"Explain". All four sidebar Explain disclosures now render
a question-mark icon button (`aria-label`/`title`
"Explain", testids + `aria-expanded` preserved, no visible
text): hand `MatchItem` toggle (was ArrowRight/ChevronDown
+ "Why this match?"/"Hide details"), generated
`MatchCard`/`MatchItem` toggle via the item template
(regenerated both surfaces), `NextStepCard` ("Why this
step?"), and `NextStepStrip` ("Why") — the latter two with
CSS module tweaks (inline-flex icon buttons). Section
header labels stay (navigation text, not disclosures);
the strip's "{n} more" drawer count also stays (count +
chevron, already icon-led). Skeleton flow step
`step.match-and-respond.open-why` retargeted by role name
"Why this match?" → "Explain" in `graph.json` +
`uisg skeleton --write` regen. Demo caption retargeted
to "Explain". **Exit met:** unit 32/32 across hand
MatchItem (new icon-only assertions), generated
MatchCard/MatchItem 9/9 each (a11y test asserts
`aria-label="Explain"`), new NextStepCard test (icon-only,
click expands why text), NoteContextRail 7/7; golden-path
+ next-steps desktop/a11y 29/29, next-steps mobile 1/1,
guided match-explanations + semantic-matching 2/2,
axe-audit 10/10, skeleton `flow.match-and-respond`
PASSED (finds the button by its new name), optimize
319/319, tsc/typecheck:test clean, `uisg check` CHECK OK.
Note: the #10 demo cuts predate this too — recapture owed
again before the T5 verdict (§3).

### 2.5 Complete UI audit + bounded fixes (priority 1, from §1 row 4)

**Done (#13).** Method: static greps over `ui/src`
(animation/blur/shadow/polling/transition counts),
strobe headless idle recording against the dev server
(`rec_b7d3e7`: main thread 0.03% busy, 0 long tasks,
0 restyled elements, insights 0 hits — idle is already
silent; frame metrics refused under SCHED_IDLE/headless),
and fresh showcase captures reviewed across matching,
editor, notes grid/map/timeline/empty, chat modal,
mobile list, settings, help (targeted foreground scenes;
the full showcase project is load-flaky — chat scene
120 s timeout then dev-server crash cascade at load
15–19, pre-existing env fragility, not UI code).

Fixed (evidence-backed waste only):
- **CPU/battery — full-screen backdrop blur removed**
  from modal/overlay backdrops (BaseModal + backdrop
  token, LoadingState, CommandPalette, SettingsWizard,
  MapView loading overlay, HelpVideoPlayer caption bar):
  every open/close/animation frame re-blurred the whole
  viewport; flat `bg-black/50` reads the same in dark.
  Small-area glass (UnifiedSelector sticky header)
  kept.
- **CPU/battery — perpetual pulses stopped**:
  HelpSidebar recency clock icon, HelpTopicCard
  "In Progress" dot, mesh connected dot (settings) are
  now static (transient pulses while syncing/loading
  kept). Dead code deleted: `ConnectionStatus`,
  `AgentStatusIndicator`, `useAgentStatus` — zero
  imports anywhere (settings `AgentStatus` 10 s poller
  is settings-mounted only, kept).
- **CPU — idle re-render guard**: global `ErrorHandler`
  60 s cleanup interval no longer allocates a fresh
  array (provider re-render) when no errors exist.
- **Feel/CPU — list-row transition scoped**:
  `NoteItemSkeleton` row `transition-all` →
  `transition-colors` (no layout-property animation on
  row mount; opacity fade kept).

Accepted after audit (no churn): reduced-motion handling
is thorough (CSS media kill-switch + `html.reduced-motion`
class + settings toggle + OS preference seeding); no
webfonts (system stack); heavy surfaces already lazy
(editor/leaflet/calendar/settings/help, #95–#100);
pollers are settings-scoped or dead (`useHelpContextual`
5 s interval is defined but never called — left, noted);
bundle 302.7 KB / TTI 587 ms / INP 30 ms at #11; grid,
timeline, mobile list, empty-notebook, chat modal, and
quiet rail all read calm in captures. Known artifacts,
not defects: settings capture caught the lazy-chunk
spinner (bare spinner on slow loads — accepted), map
grey tiles are the offline test-env tile failure (real
tiles need network; pins-only fallback is functional).

**Exit met:** tsc/typecheck:test clean, `uisg check`
CHECK OK (dead deletions graph-safe), axe-audit +
parity 11/11, guided chat/match topics 3/3,
SkeletonRenderer unit 2/2. Evidence space captures not
regenerated (full showcase load-flaky; ride the next
recapture). Demo recapture still owed before T5 (§3) —
now first startable item. *(Superseded #21: recapture done
#15, verdict revise #17, screenshots-only #18 — §2.8/§3.)*

### 2.6 Recapture + verify gate (done, TODO50 #15)

**Done (#15).** Step 1: full `pnpm verify` exit 0 at HEAD
(attempt #2; attempt #1 surfaced a latent core defect in-stream
— unseeded `generateId` produced variable-length ids because
base36 fractional strings are unpadded, intermittently breaking
the 20-char snapshot-id contract; `padEnd(10,'0')` + 1000-sample
length test, `0d00c15b`). Counts: core 1255, agent 29, cli 6,
optimize 319 (+4 skipped), UI batched pass, L2 capture-and-edit,
L3 golden-path/publish-gate/ontology-conflict/palette/keyboard/
next-steps (new lane, §2.7) 6/6, matrix + decide + auto-promote
pass (`expanded-reason` re-promoted), perf pass (heuristic
7 ms; LLM fallback 5 ms p50/p95; bundle 302.7 KB; TTI 885 ms;
INP 30.5 ms). Gate artifacts committed incl. regenerated
`doc/uisg/scan.json` (lists `DictateButton`); untracked generator
exhaust cleaned, tracked generated surfaces intact; `uisg check`
CHECK OK after cleanup. Step 2: demo recaptured into
`doc/evidence/demo-2026-12-15/` (local-only mp4s): stitched
50.1 s + clips 41.1/9.0/58.0/75.0 s, all 1440×900@30 (ffprobe);
frame spot-check shows quiet rows, icon-only Explain, collapsed
rail sections, flat caption (no backdrop blur). Capture ran
flaky-retry green (system tour, graph counts "Page crashed"
under load); the combined capture+stitch invocation interleaves
projects (stitch ENOENT before clips exist) — stitch re-run alone
passed, §6 command split accordingly. Step 3: gallery index swap
(48 screenshots into `doc/screenshot/`, single-run provenance
after the §2.7 serial re-run) + audit space spec regenerated
`doc/evidence/space/` + `space-utilization.json` (owed since #13).

Ordered steps (each at its existing gate; no new harness):

1. **Full `pnpm verify` re-run** at HEAD — last end-to-end
   pass was #11, before #12/#13 UI changes (targeted
   suites only since). Exit: exit 0, or in-stream fixes
   for latent lane defects per the #5/#11 pattern; commit
   gate artifacts (matrix/decide/auto-promote) and the
   regenerated `doc/uisg/scan.json` (now lists
   `DictateButton` from #6, restored uncommitted at #11)
   instead of restoring them this time.
2. **Demo recapture**: `demo-video-capture` +
   `demo-video-stitch` projects into
   `doc/evidence/demo-<date>/` (local-only mp4s; #15 used 2026-12-15),
   ffprobe durations/resolution + frame spot-check of the
   icon-toggle + audit-fixed surface (no backdrop blur).
3. **Space captures**: targeted showcase scenes
   (matching/editor/chat/modals/next-steps/mobile) +
   screenshot index swap into `doc/evidence/space/`
   (full project green serial since #15, §2.7).

Then §3 T5 row is blocked only on the user verdict.
*(Superseded #17/#18: verdict = revise; re-verdict rides on
screenshots after §2.8 — §3.)*

### 2.7 Hardening + carried cleanups (all done, TODO50 #15)

- **Showcase project load-hardening — RESOLVED (#15):** full
  `--project=showcase` serial recheck (`SCREENSHOT_WORKERS=1`):
  first run 36 passed / 12 failed — every failure was
  next-steps + suggestions scenes waiting for `next-step-strip`
  visible while the rail is closed by default (stale since #4;
  matching/gallery/audit scenes already invoke
  `openContextRail`). Both scenes now invoke the rail before
  strip waits (`879750c1`); targeted rerun 14/14, then the full
  project green serial in one invocation: **48/48 passed
  (3.5 m)** single-run gallery swap (`f74e8d75`). The #13 chat
  timeout/dev-server cascade did not reproduce serially at
  load 2–6; no timeout/config change was needed.
- **`flow.next-steps` compilation defect — FIXED (#15,
  `cded87f7`):** reproduced on recheck. Root cause: 7
  hand-authored graph action steps lacked `action` (the
  compiler requires target + action): `next-steps.apply`,
  `match-and-respond.open-why`/`respond`,
  `organize-notes.open-trash`, `network-discover.save`,
  `backup-restore.export`, `skill-approval.execute` — all
  button clicks, now `action: click` in `graph.json` +
  skeleton regen + `flow.next-steps` manifest emitted.
  `uisg run flow.next-steps` PASSED (retry; first attempt
  died on box-load dev-server loss, then connection-refused)
  and the flow is added to the verify L3 lane beside its
  siblings (green inside the #15 full verify).
- **Dead-code disposition — DELETED (#15, `cded87f7`):**
  `useHelpContextual` had zero consumers outside its own
  barrel exports; hook + `help.ts`/`index.ts` exports
  deleted, `uisg check` CHECK OK, ui tsc clean.
- **Accepted non-goals** (do not reopen without a new
  §1 concern): bare spinner on lazy SettingsView load
  (#13), offline map grey-tiles/pins-only fallback
  (#13), settings-scoped pollers (AgentStatus 10 s,
  DataTab 60 s — mounted only in settings).

### 2.8 Refinement program — ultimate comfortable UI (priority 1, from §1 row 5)

User direction (#17, after reviewing the demo cuts): the UI
still reads half-baked and needs more experimentation/
refinement — streamlining, consolidating, iconizing,
mnemonic styling, font-size varying, reorganizing — toward
the ultimate Notention UI: classic, unique but familiar,
inspiring, comfortable for everyone. Same contract as
§2.0/§2.3 (nothing removed; reorganized behind progressive
disclosure). Each slice: bounded surface, journey/unit proof
at its gate, fresh captures reviewed before the next slice.
**Feedback medium (2026-12-15): screenshots only — do not
record demo videos unless the user asks.** The T5 re-verdict
rides on captures, not new cuts (§3).

- **Slice 1 (done, TODO50 #17): header + meta-row iconization.**
  The textual chrome controls become classic mnemonic icons,
  matching the row they sit in: new `PanelRightIcon`
  (secondary-sidebar glyph) replaces the "Context" text toggle
  — icon button like Aa/overflow, waiting count as an accent
  badge pill (aria-label `Context (n)`, testid, aria-pressed
  preserved; title tooltip). "Describe it" and "Add detail"
  become icon-only (bulb / plus, uniform h-6 meta-row icons
  beside dictation; aria-label/title/testids preserved).
  Rail section headers + Chat row drop 13px-medium to an
  11px semibold uppercase tracked index style (type hierarchy
  vs 12–13px card content); Chat row gains a leading chat icon
  in the chevron slot. One journey retargeted off incidental
  button text to the shipped Edit-detail dialog. Kept on
  purpose: sidebar "View · <section>" label (active-filter
  visibility contract, #3) and "Aa" (already a mnemonic glyph).
  **Exit met:** EditorHeader unit 3/3 (new badge semantics),
  NoteContextRail 7/7, tsc/typecheck:test clean, `uisg check`
  CHECK OK, lint:fabricated clean, journeys batch 71 passed +
  next-steps rerun 8/8, showcase editor+matching 8/8 with frame
  review (uniform icon header w/ badge, icon meta row,
  NEXT/MATCHES index labels); gallery merged (48).
- **Slice 2 (done, TODO50 #18): tag ghost + overflow mnemonics.**
  TagInput "+ tag" ghost text -> plus icon-only (aria-label/title
  "Add tag", testid preserved; the leading tag icon carries the
  context); the expanded auto-tag sparkle gains the
  `aria-label` its collapsed twin already had. Overflow (⋮)
  menu icons corrected to their classic mnemonics: Copy content
  pencil->clipboard, Save as template duplicate->star, Undo/Redo
  straight arrows->new `ArrowUturnLeft/RightIcon` curves
  (labels/testids unchanged). Notes-list rows audited and kept
  (13px title / 12px preview / hover-revealed meta is already
  the hierarchy #3 intended). **Exit met:** tsc/typecheck:test
  clean, `uisg check` OK, journeys 16/16 (guided
  tags-and-filters + templates, capture-and-edit, axe incl.
  rail-open), showcase editor 6/6 — frame reviewed (tag row is
  now `# chips + sparkle` icons only); gallery merged (48).
- **Slice 3 (done, TODO50 #19): first-run discoverability decided
  with evidence.** Audit: a styled 200 ms hover+focus `Tooltip`
  already exists (`ui/Overlay`, used by `IconButton`), while the
  slice-1/2 hand buttons relied on slow native `title` (no focus
  affordance, inconsistent delay). Decision: migrate those
  controls to the Tooltip component — Context toggle (below),
  Describe it / Add detail / tag-add / Dictate (above) — keeping
  aria-labels/testids; `Aa` keeps its native title (already a
  mnemonic glyph; DropdownMenu trigger composition untouched).
  No coach-mark/hint system: hover/focus labels + aria + guided
  topics carry discoverability; touch relies on mic/bulb/plus
  mnemonics plus topics. **Exit met:** EditorHeader 4/4 (new
  focus-tooltip test) + DictateButton suite, tsc clean,
  `uisg check` OK, journeys 21/21 (voice-capture, golden-path,
  capture-and-edit), showcase editor 6/6, gallery merged (48).
- **Slice 4 (done, TODO50 #20): rail primary-action sizing.**
  Audit: hand `MatchItem` actions are Button xs (28px, matching
  NextStepCard's 28px CSS row), but the generated-card template
  emitted sm (32px/13px) — the chunky outliers in captures.
  Template actions (Connect/Chat/Respond/View) now xs; both
  generated surfaces regenerated (`--target=react`). Coarse-
  pointer targets unaffected (`touch-target-48` media query).
  Board/map/timeline bars audited same slice and kept
  (ArrangeMenu-led, already icon+label). **Exit met:**
  generated unit 18/18, `uisg check` OK, journeys 22/22
  (golden-path + mobile match-and-respond), showcase matching
  2/2 + frame review; gallery merged (48).
- **Slice 5 (done, TODO50 #22): sidebar header consolidation.**
  Header inset px-3→px-2 (aligns with list cards); View
  toggle drops its bordered box for the quiet ghost style
  (hover/open raised, focus ring; `View · <section>` label
  kept — #3 contract); search field gains a clear ×
  (Tooltip + aria "Clear search", testid
  `sidebar-search-clear`, refocuses the field); search icon,
  View chevron, and section-tab counts faint→muted (#9 axe
  precedent). The scoped "New-note row" lives in the global
  Header (already icon+label mnemonic) — audited, kept.
  **Exit met:** rail unit 4/4 (2 new clear-search tests),
  organize + mobile-arrange green, tsc/typecheck:test clean,
  `uisg check` OK, frame reviewed (quiet View, aligned inset).
- **Slice 6 (done, TODO50 #22): empty-notebook first-screen audit.**
  First-note CTA icon sparkle→plus (create mnemonic now
  matches the Header "New note" plus everywhere; sparkle
  stays reserved for extraction/auto-tag). Capture field
  audited and kept (autofocus, DictateButton Tooltip since
  #19, sample-workspace ghost action). **Exit met:**
  `empty-notebook` + voice-capture journeys green, frame
  reviewed.
- **Slice 7 (done, TODO50 #22): settings/help consistency pass.**
  HelpDialog copy named a text "Add detail" control that no
  longer exists (icon-only since #17) → "plus control/button
  at the top of the page" (both spots). SettingsDirectory
  group labels faint→muted (same 11px uppercase index style,
  #9 contrast precedent). Kept: settings text primary
  actions (Publish pattern), directory text navigation
  labels (navigation, not chrome disclosures). Gallery
  settings scenes raced the lazy chunk (`data-ready` is the
  app shell — `settings/general.png` showed only the load
  spinner); scenes now wait for `settings-directory`
  attached. **Exit met:** axe-audit + guided help 52/52,
  frames reviewed (settings/general = real Profile surface).
- **Finish (done, TODO50 #22, except verdict):** full
  screenshot set — showcase 48/48 serial single invocation
  (`SCREENSHOT_WORKERS=1`, gallery swapped) + space audit
  38/38 (space jpgs + utilization/task-first artifacts
  regenerated). Frames reviewed: editor rail header, empty
  first screen, help modal, settings. One latent defect
  fixed in-stream: `lint:tone` was red since #17 (Editor-
  Header badge `text-white`) → `--app-text-on-accent` token;
  lane green at baseline (120). **Next: user T5 re-verdict
  on captures (§3) → motion polish only after a positive
  verdict.** An audit that finds a surface already consistent
  closes that slice as kept (precedent slices 2/4) — no
  churn for its own sake. Each slice reuses existing gates;
  no new harness.

### 2.9 Form-follows-function pass (priority 1, from §1 row 6)

User T5 re-verdict #2 (#23) directives, executed same day:

- **Button heights (root-cause fix):** `ui/src/index.css`
  `.touch-target-48`/`.touch-target` were unconditional
  min-48/44px, overriding the coarse-only rule in
  `theme.css` — every default Button (Respond included) was
  ≥48px on desktop regardless of token size, silently
  defeating #20's xs sizing. Scoped to `@media (pointer:
  coarse)` (theme block governs 44px there; `.touch-target-sm`
  had zero consumers, now coarse-only too). Desktop buttons
  render at token heights again (xs=28px).
- **New-note icon-only:** Header text+plus Button →
  `IconButton` plus-only at all widths (tooltip "New note",
  aria-label/testid preserved; mobile was already icon-only).
- **Match-strength bar:** standard `Matched X of Y
  requirements` summary → segmented ticks (one per requirement,
  accent=met, line=missing, cap 8 proportional) + `X/Y` fraction
  + `missing <keys>` remainder; full sentence sr-only under the
  preserved `match-summary` testid. Shared `MatchStrengthBar`
  for the hand card; template inlines the mirror (codegen
  boundary precedent) — both generated surfaces regenerated
  (`surface.match-card`, `surface.matchitem`). Non-standard
  summaries keep the text line.
- **Type hierarchy:** list-row titles 13→14px; match-card titles
  12px medium secondary → 13px semibold text (both surfaces).
  Tiers now read: page title ≫ editor title > list/match titles
  > body/preview > 11px index/meta labels.
- **Mnemonic icons:** rail section tabs gain icons (All=inbox,
  Tasks=check-circle, Tags=tag, Trash=trash; both tab lists);
  all 18 settings tabs gain config icons rendered in
  `SettingsDirectory`. Icons chosen over emojis (consistent
  set, platform-stable rendering).
- **Borders removed where redundant:** match cards (hand +
  generated; hover raises bg instead), generated explanation
  panel, hand explanation divider, NextStepCard + NextStepStrip
  hint rows. Kept where they carry data: stale/applied dashed
  state borders, conflict/missing semantic boxes, chip token
  edges, search fields. Faint 11px text swept to muted in the
  touched surfaces (NotesView bars, NextStepCard chip/buttons —
  #9 precedent).
- **Exit met:** tsc/typecheck:test clean, units 28/28 (hand +
  generated match cards incl. new bar assertions, rail),
  `uisg check` OK, lint:fabricated/tone clean, journeys 52/52
  (golden-path/organize/empty/settings/capture-and-edit +
  axe/mobile-arrange/match-mobile + next-steps/a11y), full
  showcase 48/48 + space audit 38/38 refreshed, frames reviewed
  (bars at 3/3 and 1/3+missing, compact Respond, icon-only
  New-note, settings tab icons, borderless NEXT). Next: T5
  re-verdict #3 (§3).

### 2.10 Proportional units — px eliminated as design values (priority 1, from §1 row 7)

User direction (#24): eliminate pixel measurements, rely on
proportional sizing. Executed as a mechanical unit conversion
(÷16, exact in binary — rendering identical at the default
16px root, proven by frame review):

- **Type scale tokens:** `@theme` `--text-ui-2xs…2xl` in
  `styles/type.css` (0.625–1.125rem); 287 shipped `text-[Npx]`
  usages → `text-ui-*` utilities. Spacing/sizing utilities were
  already rem (Tailwind scale).
- **Arbitrary + quoted lengths:** 63 bracket lengths
  (`max-w-[840px]`→`max-w-[52.5rem]`, calc/grid spans included)
  and 149 quoted style lengths (`width="80px"`, style objects,
  multi-value shadows/paddings) → rem, across shipped
  components, stories, templates, and tokens.ts.
- **CSS:** 340 lengths → rem in all `ui/src` stylesheets
  (theme vars, modules, calendar/leaflet overrides);
  4 media-query lengths → em; 2 JS `matchMedia` queries → em.
- **Theme source of truth:** `themes.json` radii px→rem, theme
  CSS regenerated to match, `ThemeSchema` radius regex relaxed
  to proportional lengths (`px|rem|em|0`), experimentation test
  updated. One `uisg check` cycle caught this (see log).
- **Recorded remainder (px as API, not design):** 3 dynamic
  measured values (NoteListItem swipe `translateX(${…}px)`,
  Toast `${gap}px` prop, PageSurface `scrollHeight`px
  assignment), canvas/leaflet JS internals, SVG viewBox/attrs,
  tests/dev/legacy-generated surfaces (non-shipped; promoted
  generated surfaces verified current against swept templates).
- **Exit met:** tsc/typecheck:test clean, optimize 319+4 skip,
  units 23/23 (match/rail/header/generated), `uisg check` OK
  (theme css current), lint:fabricated/tone/schemas clean,
  journeys 29/29 (golden-path/axe/organize), matching+editor
  captures frame-identical to #23. Next: T5 re-verdict #3 (§3).

### 2.11 Comfort pass — measure, one card language, data emphasis (priority 1, from §1 row 8)

User re-verdict #3 (#25): better, sufficient to continue
development, not yet comfortable/iconic. Capture audit named
four concrete discomforts; fixed boundedly:

- **Editor measure:** `--page-measure` 88ch → 68ch (the token
  existed; captures ran ~92 chars/line). Prose now breaks at a
  notebook-page measure.
- **One card language:** `NoteGridItem` (board/grid) borders
  removed like rail cards (#23) — surface tiles, hover panel;
  selected = accent ring (was border); very-low-priority keeps
  a dashed border (state signal, same exception as stale NEXT).
- **Data emphasis:** strength ticks h-1.5/w-2.5 → h-2/w-3,
  gap 0.1875rem → gap-1; fraction `X/Y` ui-xs muted → ui-sm
  text-secondary (hand component + template mirror, surfaces
  regenerated).
- **Card rhythm:** match-card padding p-2.5 → p-3 (both
  surfaces) to match the editor's airiness.
- Audited/kept: modal borders (chat/palette elevation is
  functional separation), cards at surface-at-rest (raised
  muddies the light theme; padding carries the rhythm fix).
- **Exit met:** tsc clean, units 24/24 (hand + generated match
  cards), `uisg check` OK, journeys 29/29 (golden-path/
  organize/axe), captures reviewed (68ch page, borderless
  board tiles, stronger ticks). Next: user look #4 (§3) —
  decides iconic feel and unblocks motion polish.

### 2.12 Accent means something — one emphasis language (priority 1, from §1 row 9)

User-directed continuation 2026-12-15 while look #4 (§3)
pending: re-audit of the #25 captures named two remaining
incoherences; fixed boundedly:

- **Match action emphasis = data:** hand MatchItem Respond
  was always secondary; generated MatchCard/MatchItem always
  primary — every 1/3 partial match shouted blue in the rail
  capture. Now primary only when complete
  (`requiredCount > 0 && matchedCount >= requiredCount`, the
  same counts as the strength ticks); partial → secondary.
  Hand component + both generated surfaces + template mirror
  (full `pnpm optimize:generate` is non-idempotent — 106
  stray files on a clean tree, verified this continuation;
  hand-mirror per #23–#25 pattern).
- **Selected list row borderless:** the selected row carried
  a `--app-line` border box while unselected rows are
  borderless (the #23/#25 card-language split, last surface);
  now transparent border on all rows — raised surface +
  accent bar carry selection. Grid-variant row helper
  aligned to `NoteGridItem` (selected = ring, very-low =
  dashed border only).
- Audited/kept: board right-edge column clip (kanban scroll
  convention; the fit variant exists), NEXT-strip primary
  (singular next action — correctly the one blue thing),
  `note/detail` capture (targeted re-runs race editor load
  and shoot "Loading editor…" — prior capture restored; the
  matching capture evidences editor + list).
- **Exit met:** tsc clean, `uisg check` OK, targeted units
  29/29 (hand + generated, incl. 5 new emphasis assertions),
  journeys 35/35 (golden-path/organize/axe + match-and-respond
  and context-rail mobile), matching capture reviewed (only
  the 3/3 match's Respond is blue). Next: user look #4 (§3)
  on #26 captures — decides iconic feel and unblocks motion
  polish.

### 2.13 Evidence integrity — full set refreshed, detail race fixed (priority 1, from §1 row 9 continuation)

User "Continue" 2026-12-15 (look #4 still pending):
the gallery was mostly #23 frames (pre-68ch,
pre-borderless grid, pre-§2.12), so look #4 would judge
stale evidence. Executed:

- **Full showcase recapture 48/48 serial** (gallery 19 +
  editor/matching/modals/chat/trash 12 + next-steps/
  suggestions/network 17, index merged): every frame now
  post-§2.11/§2.12. Fresh audit confirms borderless grid
  cards, 68ch editor, §2.12 match emphasis.
- **`note/detail` race fixed:** the scene snapped the
  lazy editor's "Loading editor…" fallback (`data-ready`
  is on the shell; context/chat frames loaded only by
  rail-open luck). `gallery()` gains `waitForSelector`;
  detail/context/replies wait for `#note-title-input`
  visible — the settings-scene pattern. Recaptured
  loaded at 68ch.
- Audited/kept: board last-column clip at 1440 (recorded
  desktop context default is board-scroll, U9/M1; the fit
  variant exists — changing a recorded context default is
  a decision change, not churned pre-look-#4); editor
  icon row (aria-labels + Add-detail Tooltip present;
  the ⋮ menu carries labeled overflow); chat/palette/
  search frames (already comfortable fresh).
- **Exit met:** showcase 48/48 + 3 editor scenes re-run
  post-fix, frames reviewed (detail/context/replies
  loaded), `typecheck:test` clean, `uisg check` OK.
  Next: user look #4 (§3) on #27 captures — decides
  iconic feel and unblocks motion polish.

### 2.14 Match actions are arrows — labels become icons where they stay clear (priority 1, from §1 row 10)

User look #4 directive 2026-12-15: Respond buttons in
`matching/results.png` not fully consistent (blue primary
on the 3/3 match, grey secondary elsewhere, §2.12);
replace each with a "->" arrow; audit other label→icon
opportunities that stay clear. Executed:

- **Uniform icon-only action chips** on every match card
  (hand + generated + template): Respond → arrow,
  Chat → speech bubble, Connect → person-plus — all
  quiet secondary, `aria-label` + `title` carry the verb
  (journeys key on accessible name `/Respond/`,
  unchanged), testids preserved. §2.12's
  completeness-colour is superseded: the ticks already
  encode completeness, so colour means nothing on these
  buttons — one less thing to misread.
- Audited/kept as text (an icon would lose the meaning):
  NEXT-strip verbs (Widen/Add are specific asks, not
  generic next), Publish (the one primary word), receipt
  follow-through Accept/Decline (consequential verbs),
  View inside explanation details. Already icon-only,
  kept: chat send, New-note +, Explain ?.
- **Exit met:** tsc clean, `uisg check` OK, `lint:tone`
  baseline unchanged, targeted units 29/29 (icon-only
  assertions: aria-label, empty text, uniform secondary
  for complete and partial alike), journeys 24/24
  (golden-path, match-and-respond + context-rail mobile,
  typed-need-match), matching capture reviewed (uniform
  quiet arrows; the 3/3 ticks still read blue). Next:
  user look #4 continues (§3) on #28 captures — decides
  iconic feel and unblocks motion polish.

### 2.15 Feed actions join the icon-chip language (priority 1, from §1 row 10 audit)

Continuation 2026-12-15 ("Continue"; look #4 pending):
the §2.14 audit extended to the remaining card actions.
`NostrEventCard` feed rows carried icon+text ghost
buttons (Apply match / Save / Chat) — the pre-§2.14
pattern. Now icon-only ghosts (merge / copy / bubble),
`aria-label` + `title` on all three (Chat had neither);
accessible names unchanged, so role-based journeys pass
as-is.

- Audited/kept: extraction ✓/× (already carry
  per-proposal `aria-label` + `title`), publish-review
  modal verbs (specific, consequential), NEXT verbs
  (§2.14), `SuggestedMatchItem` (a row, no buttons),
  profile-form Save (form submit).
- **Exit met:** tsc clean, `uisg check` OK, new
  `NostrEventCard` units 3/3 (icon-only names, handler
  wiring, Apply hidden without properties), network
  journeys 3/3 (discover desktop+mobile, two-browser),
  network-feed captures reviewed (quiet icon row under
  chips). Next: user look #4 continues (§3) on #29
  captures — decides iconic feel and unblocks motion
  polish.

### 2.16 Palette rows carry their own icons (priority 1, from §1 row 10 audit)

Continuation 2026-12-15 ("Continue"; look #4 pending):
the command palette repeated one category icon on every
row (Capture = key, Navigation = chevron) — no
familiarizable mnemonic per command (§1 row 6's ask,
palette was the remaining surface). Executed in
`CommandPalette.tsx` (UI layer; core actions stay
icon-free):

- **Per-action icon map** with category fallback:
  capture.focus keyboard, capture.newTask check-circle,
  capture.newJournal book, nav inbox/note/network/gear,
  note.delete trash, note.duplicate copy, search.open
  magnifier, match.accept check / match.reject ×,
  help.shortcuts keyboard. Unknown/plugin actions keep
  their category icon.
- **Group icons corrected:** Capture key→⊕, Navigation
  chevron→map, Note Actions hamburger→note.
- Audited/kept: help modal (already comfortable fresh),
  notes-result rows (uniform note icon is correct —
  one kind), category headers (group markers).
- **Exit met:** tsc clean, `uisg check` OK, palette
  journey 1/1, search-overlay capture reviewed (distinct
  row icons under ⊕/map/sparkle group headers). Next:
  user look #4 continues (§3) on #30 captures — decides
  iconic feel and unblocks motion polish.

### 2.17 Full verify gate refresh (priority 1, no code change)

Continuation 2026-12-15 ("Continue"; look #4 pending):
the last full verify was #15 (§2.6); #26–#30 ran targeted
proofs only. Re-ran the must-pass `pnpm verify` lanes in
chunks (box load rose to ~7.8 mid-run; all lanes below
still green, no latent defect found, nothing fixed
in-stream):

- **L0:** `lint:fabricated` ✓, purity ✓.
- **L1 units:** core 1255/1255, agent 29/29, cli 6/6,
  optimize 319/323 (4 skipped), UI batched 7/7 batches ✓
  (counts match §6 baseline).
- **L1 gates:** `eval:match` exit 0 (F1 threshold held),
  param-visibility exit 0, `uisg check --compile` OK,
  `pnpm uisg optimize` exit 0 — lane leaves 108
  generated-churn entries (pre-existing generate
  non-idempotence, §2.12); cleaned, tree restored.
- **L2/L3 journeys (uisg run):** capture-and-edit,
  golden-path, publish-gate, ontology-conflict,
  capture-and-edit-palette, capture-and-edit-keyboard,
  next-steps — all PASSED. Run-artifact manifests
  restored (not committed).
- **Not run (recorded):** matrix/decide/auto-promote
  lanes (decision machinery that can mutate variant
  promotions — not slipped in pre-look-#4; cf. §3
  Decision-1/5 residuals) and perf budget (preview TTI/
  INP directional-only on this shared box, §6).
- **Exit met:** all must-pass lanes green from a clean
  tree (status verified between lanes). Next: user look
  #4 continues (§3) on #31 captures — decides iconic
  feel and unblocks motion polish.

### 2.18 Space audit + idle CPU refresh (priority 1, audit; no code change)

Continuation 2026-12-15 ("Continue"; look #4 pending):
the §2.5 audit lanes last ran at #23. Re-ran both:

- **Space audit 38/38** (`pnpm space:audit`): ratios
  stable (worst move ≤0.02), refreshed jpgs +
  `space-utilization.json` + `task-first.json` committed
  as evidence.
- **Idle strobe** (dev :4199, headless 10s, rec_1b5439):
  main 0.05% busy, 0 long tasks, CPU 1.16% of one core
  all-processes; insights 0 hits. No idle polling/render
  churn to fix — §2.5 conservation holds post-#28–#30.
- **Exit met:** audit green, evidence committed, dev
  server stopped, tree clean between lanes. Next: user
  look #4 continues (§3) on #32 captures — decides
  iconic feel and unblocks motion polish.

### 2.19 Full showcase refresh post-§2.14–16 (priority 1, evidence; map race fix)

Continuation 2026-12-15 ("Continue implementing
TODO50"; look #4 pending): the §2.14–§2.16 slices
recaptured only their touched scenes, so the full set
last refreshed at #27 (§2.13) still showed pre-§2.14
text Respond buttons (blue/grey) in `note/context.png`
+ `note/replies.png`. Re-ran the full showcase serial
(`SCREENSHOT_WORKERS=1`, 48/48, index rewritten):

- **12 frames changed**, rest byte-identical:
  context/replies/chat now carry the uniform arrows;
  matching/feed/search-overlay pick up §2.14–§2.16;
  settings/chat-thread/next-steps frames re-rendered
  near-identically. Remaining labelled controls were
  re-audited against the §2.14–§2.16 kept list (NEXT
  verbs, Publish, publish-review/extraction modal
  verbs, form submits, filter/view labels) — no
  further iconization slice is owed there; reversing
  a recorded keep needs a new §1 directive.
- **Map race fixed in-stream:** the first full run
  captured `Loading map…` (lazy leaflet chunk, same
  class as the #27 editor race). The `map` scene now
  waits for `.leaflet-marker-icon` (helper takes
  `.first()` — 18 pins resolve, strict mode); targeted
  recapture 1/1 shows pins loaded.
- **Exit met:** showcase 48/48 serial + map targeted
  1/1, `typecheck:test` clean, `uisg check` OK,
  frames reviewed (arrows in context/replies, pins
  in map). Next: user look #4 continues (§3) on #33
  captures — decides iconic feel and unblocks motion
  polish.

### 2.20 Icon-only controls carry accessible names (priority 1, from §1 row 10 audit)

Continuation 2026-12-15 ("Continue"; look #4 pending):
systematic scan for icon-only buttons (regular expression
over shipped `ui/src`, generated/dev excluded) found the
§2.14–§2.16 surfaces clean, but a title-only tail: the
accessible name fell back to `title` alone, against the
§2.14 pattern (`aria-label` + `title` carry the verb).
Fixed, no visual change:

- `PropertyBlock` ×9 (focus-source pin, accept, correct,
  reject, delete — view + editing branches);
  `CopyableField` copy; `EnhancedPropertyValueInput` geo
  map picker; `HelpTopicCard` video play — the last had
  neither, now `Play video: <topic>` + title.
- Audited/kept: MapViewMobile geolocation (generated
  UISG surface, zero shipped consumers — edit belongs to
  a consumer/template decision, cf. §3 Decision-1);
  expression-text buttons (Show/Hide, Add detail now,
  ESC-close, tab labels) already name themselves.
- **Exit met:** tsc + `typecheck:test` clean,
  `uisg check` OK, `lint:tone` baseline unchanged
  (120), new/expanded units 6/6 across 4 files
  (PropertyBlock, CopyableField, HelpTopicCard,
  EnhancedPropertyValueInput geo). No recapture owed
  (labels are non-visual). Next: user look #4
  continues (§3) on #33 captures — decides iconic feel
  and unblocks motion polish.

### 2.21 A11y lane refresh post-§2.20 (priority 1, audit; no code change)

Continuation 2026-12-15 ("Continue"; look #4 pending):
re-ran the accessibility lanes after the §2.20 label
fixes landed on icon-only surfaces the axe views
themselves do not all reach:

- **axe-audit 10/10** (5 views × dark/light incl.
  Note-with-rail-open; serious+critical = 0 every
  cell, evidence lines appended to the gitignored
  `doc/uisg/axe-audit.jsonl`). §2.14 icon-only match
  chips + §2.20 labels hold up in the rail-open cell.
- **next-steps-a11y 4/4**; **guided-help journeys
  42/42** (help-guided-actions +
  help-system-completion — exercises the §2.20
  HelpTopicCard play label in shipped flow).
- **Decision-1 grep obligation re-run:** `resolveStrategy*`
  consumers remain core-only (profile/strategy modules
  + tests), zero shipped UI consumers in `ui/src`;
  keep/no-op unchanged.
- **Exit met:** all three lanes green, tree clean
  after runs (axe evidence gitignored). Next: user
  look #4 continues (§3) on #33 captures — decides
  iconic feel and unblocks motion polish.

### 2.22 Perf-budget lane with preview (priority 1, measurement; no code change)

Continuation 2026-12-15 ("Proceed"; look #4 pending):
the perf lane was explicitly not run at #31
(directional-only on this box). Ran it through the
verify lane's own helper (`runPerfBudgetWithPreview`:
fresh UI build, vite preview on :4173 lifecycle,
then `perf:budget`):

- **All budgets pass, measured (not skipped):**
  TTI 519 ms (≤1500), INP 30 ms (≤200), bundle
  304.9 KB gz (≤2048 KB), heuristic extraction
  p95 5 ms (≤300, 100 runs).
- LLM p50/p95 rows read 4 ms — the no-env fallback
  (warned in-lane: no `LLAMA_MODEL_PATH`/
  `LLAMA_CPP_SERVER_URL` configured, heuristic
  latencies substituted per the #6 fix). The §2.1
  localhost rejection is untouched: with the 0.8B
  model wired, #16 measured p50 1313 ms / p95
  2655 ms against the same budgets.
- Absolute values on this shared box are
  directional (§6); the pass/fail shape is the
  record. Preview stopped by the lane, tree clean.
- **Exit met:** perf lane exit 0 with browser
  TTI/INP measured. Next: user look #4 continues
  (§3) on #33 captures — decides iconic feel and
  unblocks motion polish.

### 2.23 Full verify refresh post-§2.20 (priority 1, no code change)

Continuation 2026-12-15 ("Proceed"; look #4 pending):
the last full verify was #31 (§2.17), before the #34
code change. Re-ran the must-pass `pnpm verify`
lanes in chunks (perf already measured at #36):

- **L0:** `lint:fabricated` ✓, purity ✓.
- **L1 units:** core 1255/1255, agent 29/29, cli 6/6,
  optimize 319/323 (4 skipped), UI batched 7/7 ✓
  (counts match §6 baseline; the #34 suites ride
  the components batch).
- **L1 gates:** `eval:match` exit 0,
  param-visibility exit 0, `uisg check --compile`
  OK, `pnpm uisg optimize` exit 0 — same 108
  generated-churn entries as #31 (pre-existing
  non-idempotence); cleaned, tree restored.
- **L2/L3 journeys (uisg run):** capture-and-edit,
  golden-path, publish-gate, ontology-conflict,
  capture-and-edit-palette, capture-and-edit-keyboard,
  next-steps — all PASSED. Run-artifact manifests
  restored (not committed).
- **Not run (recorded):** matrix/decide/auto-promote
  lanes (same #31 rationale — decision machinery
  that can mutate variant promotions, not slipped
  in pre-look-#4).
- **Exit met:** all must-pass lanes green from a
  clean tree post-§2.20. Next: user look #4
  continues (§3) on #33 captures — decides iconic
  feel and unblocks motion polish.

### 2.24 Full journeys+mobile suite (priority 1, gate; 2 spec fixes)

Continuation 2026-12-15 ("Proceed"; look #4 pending):
since #28–§2.20 only targeted journey subsets ran
(#28–#30, #35, #37's 7 uisg journeys). Ran every
remaining spec (34 files; axe/next-steps-a11y/help
already green at #35) in serial chunks
(`--workers=1`, load ~6): A 6/6, C 10/10, D 12/12,
E 8/8, F 6/6, G 4/4. Chunk B surfaced **2 failures,
both stale specs against intentional shipped
behavior, fixed in-stream**:

- `export-import`: after storage clear the app lands
  on the first-run empty notebook, where the Header
  New-note action is deliberately absent
  (`!isFirstRun` guard, `Header.tsx:107`) — spec now
  asserts the shipped `Create your first note` empty
  state (3/3).
- `keyboard-navigation` skip-link: `blur()` on the
  auto-focused capture field keeps the
  sequential-focus origin there, so Tab landed on
  Dictate; focusing `body` resets the origin
  (7/7). No shipped change: capture autofocus is
  the §2.0 notebook-parity design.
- Chunk B re-ran clean post-fix (32/32).
  `typecheck:test` clean. Totals: 78 chunk tests
  here + 56 at #35 = all 37 journey spec files.
- **Exit met:** full journeys+mobile suite green
  (2 latent stale-spec defects fixed). Next: user
  look #4 continues (§3) on #33 captures — decides
  iconic feel and unblocks motion polish.

### 2.25 Optimize journeys lane (priority 1, gate; registry/orphan fixes)

Continuation 2026-12-15 ("Proceed"; look #4 pending):
the registry-driven optimize suite (`ui/test/optimize`,
48 files) had only targeted runs since the iconization
slices. Ran it whole (rebuild optimize first per §6).
First sweep (workers=2, then serial re-runs): **9
failures in 3 latent classes, all fixed in-stream**:

- **Help journeys ×3** (`help-progress/search/video`):
  registry seed never enabled guided topics, so the
  shipped #57 default (`helpEnabled` absent = off)
  showed the disabled notice instead of the progress
  bar. Seed now sets `helpEnabled: true`
  (`optimize/src/journeys.ts` helpBase).
- **`capture-and-edit-keyboard` missing from registry:**
  the journey file referenced an id never registered.
  Added the registry entry synced to the hand keyboard
  spec (Ctrl+N create, Enter-opened Add detail, Enter
  submit; palette journey as model).
- **17 orphan skeleton journeys deleted:** flows
  absent from both `doc/uisg/graph.json` and the
  shipped 17-flow `GeneratedSkeleton` (a11y ×4,
  describe-it ×3, empty-state ×6, settings-diff,
  settings-export-import, token-consistency) plus
  ontology-conflict, whose file asserts pre-rename
  step/guard testids the current skeleton no longer
  emits (regeneration via `pnpm uisg skeleton --write`
  is content-identical for current flows and no
  longer emits it). `writeSkeletonOutputs` never
  deletes stale files — that is how they accumulated.
- **Exit met:** optimize units 319+4sk unchanged,
  `uisg check` OK post-deletion, full suite green
  serial: 31 files / 29 tests (chunks 11+8+10).
  Next: user look #4 continues (§3) on #33 captures
  — decides iconic feel and unblocks motion polish.

### 2.26 Rail action-row consolidation (priority 1, from §1 rows 4/9/10 audit)

Continuation 2026-12-15 ("Continue implementing
TODO50"; look #4 pending): re-audit of the #33 rail
captures found two incoherences left after §2.14–§2.16:

- **Match cards carried a separate action row:** the
  `?` toggle and the icon chip sat on their own `mt-2`
  row below the strength ticks, so a collapsed card was
  title + ticks + a mostly-empty row (5.5 matches visible
  in the rail viewport). Actions now ride the title row
  (hand `MatchItem` + template → generated
  `MatchCard`/`MatchItem`); the strength row stays
  full-width below it, so ticks/fraction/missing text
  keep their width. Title clamps to 2 lines instead of
  truncating mid-word at the narrower width (hand button
  needed `block w-full` to clamp at all); follow-through
  text verbs (Accept/Decline/…) keep their own row —
  consequential verbs, §2.14 audit unchanged.
- **NEXT apply still wore the accent:** `Widen`/`Add`
  were primary-blue, so in the rail blue meant ticks,
  Publish, and next-step apply at once. Apply is now
  neutral raised/line (strip `.apply` + card
  `.primaryAction` → `.actionButton`, sharing the Undo
  tokens; stale Refresh keeps its amber state style in
  the card). Accent in the rail now means match-strength
  data only; Publish stays the page-level primary.
- **Missing-text clip fixed in-stream:** the missing-keys
  span lacked `min-w-0`, so at narrow widths it clipped
  at the card edge instead of ellipsizing
  (`MatchStrengthBar` + inline template mirror).
- **Exit met:** ui typecheck OK, targeted units
  30/30 (MatchItem hand+generated, NextStepCard),
  `uisg check` OK (template + generated in sync),
  lint:type/tone at baseline, affected journeys green
  20/20 (next-steps ×3, match-and-respond mobile rail,
  typed-need-match), showcase 11/11 refreshed
  (note-context/replies, matching results, next-steps
  ×8; gallery 48). First capture pass exposed the
  title/missing truncation above — fixed before the
  final capture. Next: user look #4 continues (§3) on
  the #40 captures — decides iconic feel and unblocks
  motion polish.

### 2.27 Feed/extraction icon chips (priority 1, from §1 rows 4/10 audit)

Continuation 2026-12-15 ("Proceed"; look #4 pending):
re-audit of the remaining surfaces found the last bare
glyph actions (§2.15 claimed feed actions joined the
icon-chip language, but they shipped `ghost`):

- **Feed actions chipified + inlined:** Apply/Save/Chat
  (`NostrEventCard`) are now secondary xs chips riding
  the property-chip row at the right edge (bare events
  with no chips keep their action row). No more tiny
  transparent glyphs on their own row. `FeedRow` itself
  untouched (shared with contacts/suggested matches).
- **Extraction accept/reject chipified:**
  `DescribeItComposer` ✓/× were bare p-1.5 buttons;
  now secondary xs chips via `Button` (accept keeps
  the success tint). Testids/aria/handlers unchanged.
- **Stale frames refreshed:** suggestions scenes and
  note-chat still showed the pre-§2.26 rail (blue
  NEXT apply, old match rows) in frame backgrounds.
- **Exit met:** ui typecheck OK, targeted units
  15/15 (NostrEventCard ghost→secondary assertion
  updated, naturalLanguageCapture, NetworkFeedHeader),
  `uisg check` OK, lint:type/tone at baseline,
  network-discover journeys + mobile 2/2, showcase
  9/9 refreshed (network feed, extraction review,
  suggestions ×6, note-chat; gallery 48; empty-state
  frame byte-identical). Next: user look #4 continues
  (§3) on the #41 captures — decides iconic feel and
  unblocks motion polish.

### 2.28 Restore glyph means restore (priority 1, from §1 rows 9/10 audit)

Continuation 2026-12-15 ("Continue"; look #4 pending):
audit of the remaining surfaces (settings, editor
detail modals, chat, trash, mobile NEXT) found one
contradictory mnemonic left:

- **Restore wore the copy icon:** `NoteListItem`
  restore was `DocumentDuplicateIcon` rotated 180° —
  the same glyph that means Save/fork in the feed,
  fork-to-notes in chat, and duplicate elsewhere.
  Restore is now `ArrowUturnLeftIcon` (desktop +
  mobile swipe), the undo/restore mnemonic already
  used for applied-step Undo.
- **Permanent delete was indistinguishable at rest:**
  in the trash list, delete-permanently and restore
  were the same muted grey; only hover (`red-400`
  literal) separated them. Permanent delete now
  carries the error token tint at rest (move-to-trash
  on live notes stays muted — it is recoverable).
  Row icons also gained `title` (pin/restore/delete,
  §2.20 lane completion for this row).
- **Same misuse in settings:** DataTab "Deleted
  notes" header/button used the copy icon for the
  trash destination — now `TrashIcon`.
- Audited-kept: chat send (already disabled-when-empty;
  disabled primary is the global 50% token), publish/
  share modal primaries (page/modal-level actions),
  PropertyBlock toolbar glyphs (hover-disclosure row,
  §2.20 names shipped).
- **Exit met:** ui typecheck OK, NoteListItem units
  4/4, `uisg check` OK, trash showcase 1/1 refreshed
  (gallery 48; uturn restore + tinted delete visible
  in list and detail rows). No trash journey spec
  exists; the showcase scene exercises restore/delete
  rendering. Next: user look #4 continues (§3) on the
  #42 captures — decides iconic feel and unblocks
  motion polish.

### 2.29 Shortcut labels wrap; last stale frame (priority 1, from §1 row 4 audit)

Continuation 2026-12-15 ("Continue"; look #4 pending):
audit of the remaining frames (light appearance,
timeline, explore, help modal, template selector,
ontology, connect-identity, applied drawer):

- **Shortcut labels truncated:** `HelpShortcutCard`
  label carried `truncate` in a 3-column grid, so
  "Command palette" / "Search notes" ellipsized to
  `Command…` / `Search not…` in the explore frame
  (and wherever the card renders narrow: notes/
  timeline/map empty states, feed empty). Label now
  wraps (`leading-4`, no truncate); kbd line below
  unchanged.
- **Connect-identity frame was stale:** the #41
  capture pattern (`network feed`) missed the
  `network no identity` scene, which still showed
  pre-§2.27 bare ghost feed actions. Refreshed.
- Audited-kept: light theme (selection = accent-soft,
  preview variants intentional), timeline event bars
  (accent-as-data, §2.12), ontology tree (entity
  names accent = link data), help/applied/template
  modals (primaries are modal-level actions).
- **Exit met:** ui typecheck OK, `uisg check` OK,
  empty-notebook journey 2/2, showcase 2/2 refreshed
  (search-explore, network no identity; gallery 48).
  Remaining #33-era frames audited: backgrounds show
  no surface changed since (editor/list/settings/
  chat-thread/timeline/map/board/grid frames still
  current). Next: user look #4 continues (§3) on the
  #43 captures — decides iconic feel and unblocks
  motion polish.

### 2.30 Full verify refresh post-§2.26–29 (priority 1, no code change)

Continuation 2026-12-15 ("Continue"; look #4 pending):
the last full verify was #37 (§2.23), before the
#40–#43 code changes. Re-ran the must-pass
`pnpm verify` lanes in chunks:

- **L0:** `lint:fabricated` ✓, purity ✓.
- **L1 units:** core 1255/1255, agent 29/29, cli 6/6,
  optimize 319/323 (4 skipped), UI batched 7/7 ✓
  (counts match §6 baseline).
- **L1 gates:** `eval:match` exit 0, param-visibility
  exit 0, `uisg check --compile` OK (0 findings),
  `pnpm uisg optimize` exit 0 — same 108
  generated-churn entries as #31/#37 (pre-existing
  non-idempotence); cleaned, tree restored.
- **L2/L3 journeys (uisg run):** capture-and-edit,
  golden-path, publish-gate, ontology-conflict,
  capture-and-edit-palette, capture-and-edit-keyboard,
  next-steps — all PASSED. Run-artifact manifests
  restored (not committed).
- **Not run (recorded):** matrix/decide/auto-promote
  lanes (same #23/#31 rationale — decision machinery
  that can mutate variant promotions, not slipped in
  pre-look-#4) and perf budget (measured #36; preview
  TTI/INP directional-only on this shared box, §6).
- **Exit met:** all must-pass lanes green from a clean
  tree post-§2.26–29, no latent defect found, nothing
  fixed in-stream. Next: user look #4 continues (§3)
  on the #44 captures — decides iconic feel and
  unblocks motion polish.

### 2.31 Editor-header tools join the chip language (priority 1, from §1 row 10 audit)

Continuation 2026-12-15 ("Continue implementing the
TODO50 plan"; look #4 pending): audit of the #44
captures found one surface still speaking the old
bare-glyph language — the note page-header tool row
under the title (editor/compose frames): add-detail
`+`, dictate mic, Describe-it bulb, tag-add `+`, and
suggest-tags sparkles were bare h-6 glyphs with
hover-only backgrounds, reading as stray characters
beside the bordered raised detail/tag pills they sit
among. Same defect class closed for match (§2.14),
feed (§2.15/§2.27), and extraction (§2.27) actions;
the editor header was missed.

- **Fix (rest-state classes only; testids, aria,
  tooltips, and pointer handlers unchanged):** all
  five become secondary chips at rest —
  `border-[var(--app-line)] bg-[var(--app-raised)]`
  with strong-line/hover on hover, muted glyph at
  rest (was faint on the `+`/sparkles buttons) —
  tokens identical to the adjacent detail pills
  (`PageSurface.tsx` DetailChips add,
  `EditorContent.tsx` Describe-it, `TagInput.tsx`
  tag-add + collapsed suggest-tags,
  `DictateButton.tsx` resting/listening). Chip
  height stays h-6, matching the data pills in the
  same row (Button `xs` is h-7 — two heights in one
  row; IconButton forces `aria-pressed`, wrong for
  plain actions).
- **Audited-kept:** in-input adornments stay bare —
  expanded TagInput suggest-tags sparkles inside the
  tag text field (DictateButton in the first-note
  capture field now reads as an inset chip, accepted
  in the refreshed empty frame); the `#` TagIcon is
  a section marker, not a control; NEXT-strip/card
  `?`/dismiss glyphs stay tertiary inside their
  already-raised strip/card (chip-in-chip noise);
  app top-bar tools (Aa/rail/kebab) are global
  chrome, not this row.
- **Evidence:** showcase 27/27 refreshed (editor ×6,
  note ×5, matching, next-steps ×8, suggestions ×6,
  notes-empty; gallery 48) — header row now shows
  chip tools at pill height in compose/detail frames.
- **Gates:** UI tsc 0; DictateButton units 4/4; UI
  batched 7/7; `pnpm uisg check` OK;
  `lint:fabricated` OK; journeys capture-and-edit
  1/1, capture-and-edit-keyboard + voice-capture
  4/4. No other verify lanes re-run (class-only
  change; full refresh was #44).
- **Exit met:** editor-header tools speak the same
  chip language as every other run surface. Next:
  user look #4 continues (§3) on the #45 captures —
  decides iconic feel and unblocks motion polish.

## 3. Blocked-on summary (externally blocked rows only — §2.8–§2.31 done #22–#45; next startable step is the user look #4 handoff)

| Item | Blocked on | Next action | Exit |
|---|---|---|---|
| §1.6 latency baseline | human real-user sessions (probe path unblocked TODO49 #60) | per user/session: run shipped flows → Data tab export → `pnpm loop import-journal <artifact>` → `pnpm loop latency` | n>1 distribution before any baseline claim (currently seeded n=1, p50 0.7s) |
| §1.7 Gate-3 items | Gate-3 decision (none recorded at #101) | record the decision in §4 first | decided scope, then scoped work |
| §1.8 T5 re-verdict | user re-verdict on fresh **screenshots** (no new videos unless asked, #18) — **verdict #1 2026-12-15 (#17): revise** (demo cuts; §2.8 done #22); **re-verdict #2 (#23): revise again** with directives (§1 row 6: type variation, icon-only New-note, Respond height, match-strength bar, mnemonic icons, fewer borders) — executed as §2.9 (#23), full capture set refreshed (`doc/screenshot/` + `doc/evidence/space/`); §2.10 px→rem (#24, rendering-identical at default root); **re-verdict #3 (#25): better, sufficient to continue development, not yet comfortable/iconic** → comfort pass §2.11 (#25); **§2.12 (#26): primary Respond only when complete + borderless selected row**; **§2.13 (#27): full 48/48 set refreshed post-§2.12 + note/detail race fix**; **look #4 directive (#28): Respond → uniform arrow**; **§2.15 (#29): feed actions icon-only**; **§2.16 (#30): palette per-action icons**; **§2.17 (#31): full verify refresh (L0–L3 green)**; **§2.18 (#32): space 38/38 + idle strobe clean**; **§2.19 (#33): full showcase set refreshed post-§2.14–16 (48/48; context/replies arrows, map pins post race fix)**; **§2.20 (#34): icon-only aria-label audit fix (title-only tail closed)**; **§2.21 (#35): a11y lanes refreshed (axe 10/10, next-steps-a11y 4/4, guided-help 42/42)**; **§2.22 (#36): perf-budget lane with preview green (TTI 519 ms, INP 30 ms, bundle 305 KB)**; **§2.23 (#37): full verify refresh post-§2.20 (L0–L3 green in chunks)**; **§2.24 (#38): full journeys+mobile suite green in serial chunks (2 stale specs fixed: export-import empty-state assert, skip-link body-focus origin)**; **§2.25 (#39): optimize journeys lane green (help seed, keyboard registry entry, 17 orphan skeleton files deleted)**; **§2.26 (#40): rail action-row consolidation (match actions on title row, strength row full-width) + NEXT apply neutral (accent = strength data only), 11 rail frames refreshed**; **§2.27 (#41): feed actions + extraction accept/reject are secondary icon chips (feed rides chip row); stale suggestions/chat frames refreshed post-§2.26**; **§2.28 (#42): restore glyph = uturn-left (was rotated copy icon = Save/fork elsewhere), permanent-delete error tint at rest, DataTab trash icon fixed**; **§2.29 (#43): HelpShortcutCard labels wrap (were truncating in 3-col grid); stale connect-identity frame refreshed post-§2.27**; **§2.30 (#44): full verify refresh post-§2.26–29 (L0–L3 must-pass green, no code change)**; **§2.31 (#45): editor-header tools (add-detail/dictate/Describe-it/tag-add/suggest-tags) secondary chips at rest — bare-glyph row closed, 27 frames refreshed** | user look #4 continues on #45 captures (editor-header frames refreshed #45; rail/feed/extraction/suggestions/trash/explore frames refreshed #40–#43; remaining frames audited current at #33 surfaces) → record verdict + pacing/caption notes (TODO49 §1.8 T5 track); development continues regardless | positive verdict recorded before motion polish |
| §1.8 live second-party coda | T5 verdict on the #81 second-browser coda | record dated verdict: keep / revise / retire the coda | verdict recorded before motion polish |
| Decision-5 layout-fixed residual | a layout change (accepted TODO49 #52/#55) | revisit only with layout work | control reachable in a 390px journey |
| Decision-1 resolver keep | a funded shipped consumer | grep obligation at context/profile continuations (re-run #16: `resolveStrategy*` consumers are tests only, zero shipped UI consumers; keep/no-op unchanged) | named consumer + journey, or expiry decision |

## 4. Gate-3 carried items (do not start)

Unchanged from TODO49 §1.7 / TODO47 §1.8 / TODO46 §3.10–§3.11:
P2.3 skeleton-fallback production import (waits on Gate-3 input),
TODO41 waiver accelerants, 864-note corpus fixture, README2
Tier 0–3 kernel gaps (catalogue in TODO48; graph-only modelling
allowed, kernel work is not). Re-audited at every TODO49
continuation (#50–#101): no Gate-3 decision recorded in
TODO46/TODO47/TODO49/TODO50 (grep). Revisit only when Gate 3 is
decided and the decision is recorded in §3.

## 5. Carried acceptance (not reopened)

Met criteria live in the frozen TODO49 record and are not
reopened here: §1.1–§1.5 executed (#49); grilling decisions 1–9
executed (#52); topics disabled by default (#57); §1.8
engineering exits — simulator movie, prod boot, capture scenes,
video delivery local-only (#60), sim stitch T4 (#61), T5 rebuilds
(#62/#63); extraction/matching fixes — free-text chips (#64),
LM/Editor methods (#65), bidirectional contains (#67),
same-intent exclusion (#69), budget ranges/comparatives
(#72/#73), fragment-chip replacement (#77), explanation layout
(#78), fork titles (#80), feed kinds + matcher priority
(#81/#82); lint lanes restored (#83–#87); manifest idempotence
(#89); perf honesty + lane lifecycle + real TTI (#90–#94); lazy
surfaces — editor/leaflet/calendar/AI-SDK Gemini (#95–#97), mesh
SDK (#98), SettingsView + executor target wait (#99), HelpView
(#100); smallest-model preference (#101). Earlier met criteria
remain in TODO47 §4 / TODO49.

Continuation log (this file):
- #1 (2026-12-14): §1 concern recorded + confirmed; §2.0 slice 1
  empty-notebook parity executed (capture field, real sample
  loader, shortcuts card off first screen, journey retarget,
  perf-harness testid click). Preceded by TODO49 #100/#101 and
  the TODO50 draft (`bab76d07`).
- #2 (2026-12-14, plan audit; no code): completeness audit vs
  TODO49 remaining items (all carried: §3 rows, §4 Gate-3, §5
  acceptance, §6 commands); reconsolidated §2 — slice 2 split
  into 2a (sidebar chrome) / 2b (rail invocation) with separate
  desktop+390px exits, voice slice 3 sharpened (unsupported =
  hidden, no stub actions), full verify sequenced after slice
  2, T5 recapture-before-verdict sequencing, perf/optimize
  journey commands added to §6, §1 discussion marked open.
- #3 (2026-12-14): §2.0 slice 2a slim sidebar chrome executed
  (View disclosure over Arrange + filter tabs; sr-only status
  line stays mounted; non-All section starts expanded; quiet
  hover-revealed row metadata; executor auto-reveal for
  `arrange-*` steps; `openSidebarView` journey helper; demo
  scene clicks the toggle). Proof: unit 6/6 (2 new rail
  tests), tsc + typecheck:test clean, organize/mobile-arrange
  4/4, guided use-map/use-timeline 2/2, exit batch (guided
  incl. chat, completion, capture-and-edit desktop+mobile,
  axe-audit, golden-path) 65 passed / 6 failed — all 6 are
  golden-path context-rail openers, reproduced identically on
  a clean tree via stash baseline (pre-existing, not 2a);
  carried into slice 2b next. `uisg check` CHECK OK; lint
  lanes (tone, fabricated, schemas, optimize:check,
  param-visibility, ui-layers) clean. §2.2 full verify still
  sequenced after 2b.
- #4 (2026-12-14): §2.0 slice 2b context rail on invocation
  executed (auto-open removed, waiting-only badge, functional
  toggle, executor rail reveal, `openContextRail` journey
  helper, showcase/audit scenes invoke explicitly). Carried
  golden-path defect (#3) root-caused to the auto-open race
  and fixed: golden-path 17/17, next-steps/a11y/mobile +
  match-and-respond mobile 20/20, guided + completion + axe +
  two-client-relay green (2 overlay-click timeouts found and
  fixed by relying on executor reveal; re-run 2/2), EditorHeader
  unit tests 3/3, tsc/typecheck:test clean, `uisg check`
  CHECK OK, lint lanes clean. Next: §2.2 full `pnpm verify`,
  then slice 3 voice / §2.1 provider measurement; demo
  recapture still owed before T5 verdict (§3).
- #5 (2026-12-14): §2.2 full `pnpm verify` executed — exit 0,
  411 s (attempt #4), first end-to-end pass since TODO49 #91.
  Attempts: #1 (262 s) died at L1 optimize on template drift;
  #2 (366 s) passed L1, died at L2 on the runner project
  default; #3 (274 s) died at the L1 gate on componentMap
  shadow resolution; #4 passed every lane (counts in §2.2).
  Fixes committed in-stream: `d8658622` (Base-wrapper
  templates + types-after-generate), `f58d52a9` (runner
  project default + registry journey retargets), `2bdcc054`
  (componentMap real-dir resolution + selectionData in
  pipeline + golden-path graph/skeleton/manifest sync);
  gate artifacts recorded in `b4169e0f`. Known remaining
  verify-adjacent defect, not in verify lanes: `uisg run
  flow.next-steps` fails flow compilation (pre-existing;
  the registry journey itself passes via the optimize
  project). Next: §2.0 slice 3 voice capture; §2.1
  measurement (eval:canary llamacpp + perf:budget with
  LLAMA_MODEL_PATH — commands prep'd, GGUF + llama-server
  present); demo recapture still owed before T5 (§3).
- #6 (2026-12-14): §2.0 slice 3 voice capture + §2.1
  measurement executed. Slice 3: shared `useDictation`/
  `DictateButton` on the capture field and in the editor
  (cursor insertion), hidden where unsupported; unit fake-
  recognizer 4/4, journey 3/3 (absent-unsupported,
  capture-fill, editor-insert), empty-notebook 2/2,
  golden-path 17/17. Journey fake must install both
  `SpeechRecognition` and `webkitSpeechRecognition`
  (Chromium's native unprefixed API wins the lookup).
  §2.1: two latent lane defects fixed in-stream (embedded
  provider context default 2048→8192 + canary
  `--context-size`; perf lane wires the AI provider when
  env-configured). Numbers: golden 9/10 (det 4/10), quality
  F1 0.304 exact 2/100 (det 0.167, 0/100), LLM p50 979 ms /
  p95 2671 ms vs budgets 800/1500 — **recorded rejection**
  (reopen conditions in §2.1). Optimize suite 319/319, tsc
  clean, `uisg check` CHECK OK. Queue now empty: demo
  recapture still owed before asking for the T5 verdict (§3);
  all other rows blocked on humans/Gate-3 per §3.
- #7 (2026-12-14): demo recapture executed — the last
  startable engineering item. `demo-video-capture` +
  `demo-video-stitch` projects filmed the shipped default
  surface post-2b/post-slice-3 into
  `doc/evidence/demo-2026-12-14/` (local-only, `**/*.mp4`
  gitignored, #60 shape): `01-loop` 41.1 s (passed on retry
  #1 — first attempt hit the 240 s click timeout under box
  load avg ~7), `03-system-tour` 58 s first pass,
  `02-check` 9 s, stitched `demo-2026-12-14.mp4` 50.1 s and
  extended `04-system-tour-with-sim` 75 s, all 1440×900@30
  (ffprobe-verified). Frame spot-check confirms the filmed
  surface: slim sidebar (search + View only), rail invoked
  explicitly with badge, dictation button beside Describe
  it. No scene changes needed. §3 T5 row now blocked only on
  the user watching these cuts and recording the verdict;
  nothing else in §2/§3 is startable.
- #8 (2026-12-14): §1 row 2 raised + confirmed by the user
  ("right sidebar … total clusterfuck", user-directed shape
  relayed in chat: one list, expanding sections, chat as a
  summary item opening a modal; direction question to the
  user was dismissed in favour of that freeform answer).
  §2.3 slice 1 executed: tabs → accordion sections (headers
  always visible, live content-based defaults, `?tab=` seed
  kept), status/timeline consolidated to one meta line,
  ChatPanel into a Modal behind a summary row, executor
  reveal + help topics + journeys/scenes/registry retargeted
  (proof in §2.3 slice 1). Match-card internals unchanged —
  slice 2 candidate next. Demo recapture owed again before
  the T5 verdict (§3 row updated); the #7 cuts predate the
  redesign.
- #9 (2026-12-14): §2.3 slice 2 executed: hand `MatchItem`
  and generated `MatchCard`/`MatchItem` (item template +
  regen of both surfaces) simplified to quiet rows —
  title, one-line why (`match-summary`), one primary
  action; score/meta, match/conflict/missing/assumption
  detail behind the existing disclosures; `MatchBadge`
  deleted (expanded-reason marker moved to `MatchDetail`);
  generated View button into its details panel. Testids
  preserved (`match-explanations` now wraps hand details
  content; `match-correct-<key>` inside details). In-stream
  fixes: detail text faint→muted in both cards (parity axe
  audits opened details; faint is 4.41:1 < AA — golden-path
  parity axe green after), and `StepExecutor` skips
  re-clicking an already-open `note-section-*-toggle`
  (guided match-explanations/semantic-matching were red on
  a clean tree too: slice-1 live defaults open the section,
  the topic's toggle click closed it). Proof in §2.3
  slice 2. Journeys retargeted: golden-path parity,
  mobile variant evidence, two-client constraints, demo
  scene parity. Queue now empty except the demo recapture
  owed before T5 (§3); all other rows blocked on
  humans/Gate-3 per §3. Next candidate only when §1 raises
  a new concern or a §3 row unblocks.
- #10 (2026-12-14): demo recapture executed — the §3 T5
  prerequisite. `demo-video-capture` + `demo-video-stitch`
  re-filmed the shipped section-rail + quiet-card surface
  into `doc/evidence/demo-2026-12-14/` (local-only,
  `**/*.mp4` gitignored, #60 shape): `01-loop` 41.1 s,
  `03-system-tour` 58 s, `02-check` 9 s, stitched
  `demo-2026-12-14.mp4` 50.1 s and extended
  `04-system-tour-with-sim` 75 s, all 1440×900@30
  (ffprobe-verified; durations match #7 — holds are
  scripted). Frame spot-check confirms the filmed
  surface: Next/Matches section rail with counts, quiet
  match rows (title + one-line why + Why/Respond),
  Score/MISSING inside the opened disclosure, receipt
  line after Respond. Two latent defects surfaced by
  filming and fixed in-stream (`560c993b`): (1) axe in
  the loop scene flagged rail section count/meta/chat
  subtitle text (`--app-faint` 11px, 4.41:1 on the dark
  rail) — switched to `--app-muted`; the parity axe in
  the dark seeded theme then flagged hand-card details
  text in muted (3.93:1 effective; the unseeded golden
  parity runs light and passed at #9) — hand details now
  `--app-text-secondary` (collapsed muted still passes
  rail axe). (2) Tour scene strict-mode violation: the
  response-note locator matched both the history row and
  the default-open Replies section button (latent since
  #8; tour scene had not run since) — scoped to
  `note-history-rail`. Proof: loop capture 1/1, tour
  capture 1/1, check capture 1/1, stitch 1/1 (first
  batch attempt: loop+tour red on the two defects above,
  check green); hand+rail+generated unit 31/31,
  golden-path parity 1/1, axe-audit journey 10/10,
  tsc clean, `uisg check` CHECK OK. §3 T5 row now blocked
  only on the user watching these cuts and recording the
  verdict; nothing else in §2/§3 is startable.
- #11 (2026-12-14): full `pnpm verify` re-run at HEAD
  (last end-to-end pass was #5, pre-#6–#10) — **exit 0 on
  attempt #3** (~7 min, box load 8–17 from other tenants).
  Attempt #1 died at L2 (`flow.capture-and-edit` page
  crash at seed goto); attempt #2 passed every L0+L1 lane
  then died at L2 the same way (target crashed, retry
  timed out with 5 failed journey assertions under load).
  Between attempts every remaining lane was run
  individually and passed: L2 capture-and-edit standalone,
  L3 publish-gate + capture-and-edit-palette first try,
  golden-path/ontology-conflict/capture-and-edit-keyboard
  on retry (all `Target crashed` before, no assertion
  failures observed in any crashed run), matrix affected
  20/20, decide + auto-promote (expanded-reason
  re-promoted provisional), perf budgets (TTI/INP skipped
  standalone without preview; measured in attempt #3).
  Attempt #3 passing counts: core 1254, agent 29, cli 6,
  optimize 319 (+4 skipped), UI batched passed, match
  canary pass, uisg gate + optimize pipeline pass, L2
  capture-and-edit + L3 flows 5/5 (golden-path,
  publish-gate, ontology-conflict, palette, keyboard),
  matrix 20/20 + decide + auto-promote pass, perf pass
  (heuristic 6 ms; LLM p50/p95 5 ms on heuristic fallback;
  bundle 302.7 KB; TTI 587 ms; INP 30.2 ms). Gate
  artifacts recorded in `f7d91dda`; generator exhaust
  (manifest/scan/summary timestamps — scan regen also
  newly lists DictateButton, restored per #5 pattern
  since `uisg check` passes either way — and untracked
  items/editors/test shadows) cleaned/restored, not
  committed. No code changes: no latent lane defects
  surfaced beyond load crashes. Queue unchanged: T5
  verdict (§3, user), §1.6 sessions, Gate-3, new §1
  concern — nothing startable.
- #12 (2026-12-14): §1 row 3 raised by the user ("sidebar
  still awkward… don't write 'Expand this' just use an
  icon; don't write 'Why…' just use an icon for
  'Explain'") and confirmed same-session as §2.4 at
  priority 1. Executed: all four sidebar Explain
  disclosures icon-only (question-mark icon,
  `aria-label`/`title` "Explain", testids/aria-expanded
  preserved) — hand MatchItem, generated MatchCard/
  MatchItem via item template regen, NextStepCard,
  NextStepStrip (+ CSS module icon-button tweaks);
  skeleton step name retargeted "Why this match?" →
  "Explain" (`graph.json` + skeleton regen, flow
  PASSED by new name); demo caption retargeted. Section
  labels and the strip "{n} more" count unchanged.
  Proof in §2.4 (unit 32/32, golden-path + next-steps
  30/30, guided 2/2, axe 10/10, optimize 319/319,
  `uisg check` OK). Demo recapture owed again before
  the T5 verdict (§3); queue otherwise unchanged.
- #13 (2026-12-14): §1 row 4 raised by the user (complete
  UI audit before next capture; looking/feeling good
  while conserving CPU/battery/screenspace/time) and
  confirmed same-session as §2.5 at priority 1. Audit:
  static greps (128 animate hits/50 files but infinite
  animations only pulse/shimmer/spin; 12 backdrop-blur
  hits; 6 interval sites), strobe idle recording
  `rec_b7d3e7` (main 0.03% busy, 0 long tasks, 0
  restyles, insights clean), fresh targeted showcase
  captures reviewed (matching/editor/grid/map/timeline/
  empty/chat/mobile/settings — calm overall; settings
  capture caught lazy spinner, map grey = offline tiles).
  Full showcase project load-flaky (chat 120 s timeout,
  server crash cascade) — targeted scenes used.
  Fixes (`c1b3c0b9`): full-screen backdrop
  blur removed (7 sites), perpetual pulses made static
  (3 sites), dead ConnectionStatus/AgentStatusIndicator/
  useAgentStatus deleted (zero imports), ErrorHandler
  idle-interval guard, NoteItemSkeleton transition-all→
  colors. Accepted/no-churn items recorded in §2.5
  (reduced motion, lazy surfaces, no webfonts, scoped
  pollers). Proof in §2.5. Next startable: demo
  recapture (post-#12/#13 surface) before T5 (§3).
- #14 (2026-12-14, plan audit; no code): completeness
  audit of the forward path at user request ("ensure
  TODO50 path forward is clear and complete, with any
  additional work to include"). Gaps found and fixed in
  plan text: status lead claimed T5 blocked "only" on
  the user watching while #12/#13 postdated the cuts
  (now: recapture first, §2.6); §2 intro still pointed
  at #10 queue state (now: #12/#13 done, §2.6 next
  startable); recapture existed only as log asides (now
  §2.6 with ordered steps: verify re-run post-#12/#13,
  commit regenerated scan.json `DictateButton` entry
  instead of restoring, demo recapture, targeted space
  captures); two startable items had no forward row —
  showcase load-hardening (chat-scene timeout/server
  crash cascade, #13) and the `flow.next-steps`
  compilation defect open since #5 — plus dead
  `useHelpContextual` disposition, all collected in
  §2.7 with accepted non-goals recorded; §1 intro
  refreshed (rows 1–4 executed); §3 T5 row now routes
  through §2.6; §6 header current at #13 with
  capture/showcase/strobe commands added. No scope
  invented: every added item traces to a recorded
  observation (#5/#11/#13). Blocked rows unchanged
  (T5 verdict, §1.6 sessions, Gate-3, coda,
  Decision-1/5 residuals).
- #15 (2026-12-14): §2.6 + §2.7 executed. §2.7 first
  (so the verify gate covers final HEAD): dead
  `useHelpContextual` deleted; `flow.next-steps`
  compilation defect root-caused to 7 graph action steps
  missing `action` — all fixed to `click`, skeleton +
  manifest regen, `uisg run flow.next-steps` PASSED,
  flow added to verify L3 (a bundle-less run record from a
  killed wrapper attempt quarantined via `uisg runs
  --repair`). §2.6 step 1: full `pnpm verify` exit 0
  (attempt #2; attempt #1 at L0 surfaced the variable-
  length `generateId` defect — intermittent 19-char ids
  broke the snapshot-id contract — fixed in-stream
  `padEnd(10,'0')` + length test). Counts: core 1255,
  agent 29, cli 6, optimize 319 (+4 skipped), UI batched
  pass, L2 1/1, L3 6/6 incl. new next-steps lane, matrix/
  decide/auto-promote pass, perf pass (bundle 302.7 KB,
  TTI 885 ms, INP 30.5 ms). Gate artifacts committed
  incl. regenerated `doc/uisg/scan.json` (DictateButton);
  untracked generator exhaust cleaned. Step 2: demo
  recaptured `demo-2026-12-15` (stitched 50.1 s; clips
  41.1/9.0/58.0/75.0 s @1440×900@30; frame spot-check:
  quiet rows, icon Explain, collapsed sections, flat
  caption); combined capture+stitch invocation
  interleaves projects — stitch re-run alone passed.
  Step 3 + §2.7 showcase: full serial recheck exposed
  next-steps/suggestions scenes stale since #4 (strip
  waits under a closed-by-default rail) — scenes now
  invoke `openContextRail`; targeted 14/14, full project
  then 48/48 serial green in one invocation (chat scene
  passed; #13 cascade not reproduced). Gallery index
  swapped (48) + audit space spec regenerated
  `doc/evidence/space/`. Next: §3 T5 user verdict only;
  no §2 item startable.
- #16 (2026-12-15, audit/remeasure; no code): user
  directed "keep improving" while the T5 mp4 review is
  pending (verdict still owed; nothing gated on it here).
  §2.1 unloaded remeasure executed under its own reopen
  condition (box load ~1–3 vs #6's ~4): latency still
  fails both budgets (p50 1313 ms > 800, p95 2655 ms >
  1500, n=20), golden canary identical 9/10 — recorded
  rejection stands and is no longer load-directional
  (see §2.1 record). Decision-1 grep obligation re-run:
  `resolveStrategy*` consumers tests-only, zero shipped
  UI consumers; keep/no-op unchanged (§3). `uisg check`
  CHECK OK at HEAD; tree clean apart from this entry.
  No §2 item became startable; Gate-3 (§4) untouched.
- #17 (2026-12-15): user reviewed the `demo-2026-12-15`
  cuts — verdict recorded in §1 (row 5) / §3: UI still
  half-baked; refinement program (§2.8) opened at priority
  1 (streamline/consolidate/iconize/mnemonic/type-vary/
  reorganize). Slice 1 executed: new `PanelRightIcon`;
  Context text toggle → icon + accent count-badge pill
  (aria/testid preserved); Describe-it + Add-detail →
  icon-only h-6 meta row; rail section/Chat labels →
  11px uppercase tracked index type, Chat icon in the
  chevron slot. Kept: sidebar View label (#3 contract),
  Aa glyph. Proof: EditorHeader 3/3 + rail 7/7,
  tsc/typecheck:test, `uisg check` OK, lint:fabricated,
  journeys 71 passed + next-steps 8/8 rerun (one journey
  retargeted off incidental text to the dialog role),
  showcase editor+matching 8/8, frames reviewed, gallery
  merged (48). Next: §2.8 slice 2 scoping from captures;
  T5 re-verdict after recapture.
- #18 (2026-12-15): user directed screenshots-only feedback
  (no new demo videos unless asked) — recorded in §2.8/§3/§6;
  T5 re-verdict rides on captures. §2.8 slice 2 executed:
  TagInput ghost -> plus icon-only (+ expanded-sparkle
  aria-label parity); overflow-menu mnemonics corrected
  (clipboard/star/new uturn undo-redo icons); notes-list
  rows audited and kept. Proof: tsc/typecheck:test, `uisg
  check` OK, journeys 16/16, showcase editor 6/6 + frame
  review, gallery merged (48). Next: slice 3 scoping from
  captures (first-run discoverability decision first).
- #19 (2026-12-15): §2.8 slice 3 executed — discoverability
  decided with evidence (existing 200 ms hover/focus Tooltip vs
  slow native titles): Context/Describe/Add-detail/tag-add/
  Dictate migrated to Tooltip, aria/testids preserved, Aa kept.
  No coach marks (recorded rationale in §2.8). Proof:
  EditorHeader 4/4 + DictateButton, tsc, `uisg check` OK,
  journeys 21/21, showcase editor 6/6, gallery merged (48).
  Next: slice 4 scoping from captures (rail primary-action
  sizing / sidebar consolidation / board-map-timeline bars).
- #20 (2026-12-15): §2.8 slice 4 executed — template action
  buttons sm->xs so every rail primary action shares the 28px
  row (hand cards + NextStep already did); generated surfaces
  regenerated; board/map/timeline bars audited and kept.
  Proof: generated unit 18/18, `uisg check` OK, journeys
  22/22 (golden-path + mobile match), showcase matching 2/2,
  gallery merged (48). Next: slice 5 scoping from captures
  (sidebar header consolidation / first-screen audit).
- #21 (2026-12-15, plan audit; no code): user directed the
  plan be made clear/effective/efficient for completing its
  remaining work. Fixes: Status rewritten compact + in
  chronological order (was interleaved #15-after-#17 with a
  stale "new cuts" claim vs #18 screenshots-only) + reading
  guide (forward truth = Status/§1/§2.8/§3/§6; §2.0–§2.7 +
  §5 log = executed history); §1 intro updated to row 5;
  §2 intro now states the remaining-work order (slices 5–7
  → screenshot set → T5 re-verdict → motion polish); §2.8
  queued candidates converted to numbered slices 5–7 +
  finish step, each with scope+exit (audit-and-keep closes
  a slice); §3 heading clarified (externally blocked only;
  §2.8 is the startable work); stale forward claims in the
  §2.5/§2.6 tails annotated superseded (history kept);
  §6 header/counts refreshed (core 1255). No scope changes;
  Gate-3 (§4) untouched.
- #22 (2026-12-15): §2.8 slices 5–7 + finish executed.
  Slice 5: rail header px-2 inset, quiet-ghost View toggle
  (label kept per #3), search clear × (Tooltip/aria/refocus,
  testid preserved), faint→muted icon/counts; New-note is
  global-Header — audited, kept. Slice 6: first-note CTA
  sparkle→plus; capture field audited/kept. Slice 7:
  HelpDialog "Add detail" text-control copy → plus-control
  wording; SettingsDirectory group labels faint→muted;
  gallery settings scenes wait on `settings-directory`
  (spinner-only `settings/general.png` fixed). Finish:
  showcase 48/48 serial (gallery swapped) + space audit
  38/38 (artifacts regenerated); frames reviewed. Latent
  `lint:tone` defect since #17 fixed in-stream (Editor-
  Header badge `text-white` → `--app-text-on-accent`;
  lane green at baseline 120). Proof: rail 4/4 + EmptyState
  + EditorHeader units, tsc/typecheck:test, `uisg check`
  OK, lint:fabricated/tone clean, journeys 8/8 (organize/
  mobile-arrange/empty-notebook/voice) + 52/52 (axe-audit/
  guided help). Next: user T5 re-verdict on #22 captures
  (§3); motion polish only after. No §2 item startable
  beyond that; Gate-3 (§4) untouched.
- #23 (2026-12-15): user T5 re-verdict #2 on #22 captures =
  revise (recorded §1 row 6 / §3): type-size variation,
  icon-only New-note, Respond too tall, matched-requirements
  text → inline bar chart, more mnemonic icons, fewer borders
  (form follows function). Executed as §2.9: unconditional
  `.touch-target-48` in index.css scoped to coarse pointers
  (root cause — every Button was ≥48px on desktop, defeating
  token sizes incl. #20's xs Respond); New-note → IconButton
  plus-only; segmented-tick MatchStrengthBar (hand component +
  template mirror, both generated surfaces regenerated; full
  sentence sr-only, `match-summary` testid preserved); titles
  stepped (list 14px, match 13px semibold); rail tab icons +
  18 settings-tab icons; borders removed from match/NEXT cards
  (kept for stale state, semantic boxes, chips, fields); faint
  11px swept to muted in touched surfaces. Proof: tsc/
  typecheck:test, units 28/28 incl. new bar assertions, `uisg
  check` OK, lint lanes clean, journeys 52/52, full showcase
  48/48 + space audit 38/38 refreshed, frames reviewed. Next:
  user T5 re-verdict #3 on #23 captures (§3); motion polish
  only after. Gate-3 (§4) untouched.
- #24 (2026-12-15): user asked whether px can be eliminated
  entirely for proportional sizing (§1 row 7) — executed as
  §2.10: `@theme` rem type scale (`text-ui-*`, 287 usages),
  63 bracket + 149 quoted lengths → rem, 340 CSS lengths →
  rem (4 media queries + 2 matchMedia → em), themes.json radii
  → rem + theme CSS regenerated + ThemeSchema regex relaxed
  (one caught `uisg check` cycle: theme-css stale, then schema
  — fixed source-of-truth, not reverted). Rendering identical
  at 16px root (exact ÷16; matching/editor frames verified).
  Recorded remainder: px-as-API only (3 dynamic measured
  values, canvas/leaflet internals, SVG attrs/viewBox) and
  non-shipped tests/dev/legacy-generated. Proof: tsc/
  typecheck:test, optimize 319/323, units 23/23, `uisg check`
  OK, lint:fabricated/tone/schemas clean, journeys 29/29.
  Next: user T5 re-verdict #3 on #23/#24 captures (§3).
  Gate-3 (§4) untouched.
- #25 (2026-12-15): user re-verdict #3 — better, sufficient
  for continuing development, still not comfortable/iconic,
  opportunity remains (§1 row 8 / §3). Capture audit named:
  88ch editor measure (~92-char lines), board/grid cards boxed
  vs borderless rail cards, timid strength ticks, cramped rail
  card padding. Executed §2.11: measure 68ch; NoteGridItem
  borderless (selected=ring, very-low dashed kept); ticks
  h-2/w-3 + fraction stepped; match padding p-3 (hand +
  template, surfaces regenerated). Kept after audit: modal
  elevation borders, surface-at-rest cards (light-theme).
  Proof: tsc clean, units 24/24, `uisg check` OK, journeys
  29/29, matching/board/editor captures reviewed. Next: user
  look #4 on #25 captures (§3) decides iconic feel + motion
  polish. Gate-3 (§4) untouched.
- #26 (2026-12-15): user directed continuation while look
  #4 pending (§1 row 9). Re-audit of #25 captures executed
  as §2.12: primary Respond only when complete (hand was
  always-secondary, generated always-primary — accent now
  carries the ticks' data), selected list row borderless.
  Full `pnpm optimize:generate` verified non-idempotent
  (clean-tree churn reverted; hand-mirror per #23–#25).
  `note/detail` targeted recapture races editor load
  ("Loading editor…" twice) — prior capture restored,
  matching capture evidences editor + list. Proof: tsc
  clean, `uisg check` OK, targeted units 29/29 (5 new
  emphasis assertions), journeys 35/35, matching capture
  reviewed (only 3/3 Respond blue). Next: user look #4 on
  #26 captures (§3); motion polish only after. Gate-3 (§4)
  untouched.
- #27 (2026-12-15): user "Continue" (§1 row 9 directive;
  look #4 still pending). Executed §2.13 evidence
  integrity: full showcase recapture 48/48 serial
  post-§2.12 (38 frames changed; manifest identical);
  `note/detail` had regressed to shooting the lazy
  editor's "Loading editor…" fallback even in full runs
  — `gallery()` gained `waitForSelector`, detail/context/
  replies now wait for `#note-title-input`, recaptured
  loaded at 68ch. Fresh-frame audit: borderless grid,
  §2.12 emphasis confirmed; board clip audited-kept
  (recorded desktop board-scroll default, U9/M1). Proof:
  showcase 48/48 + 3 post-fix scenes, `typecheck:test`
  clean, `uisg check` OK, frames reviewed. Next: user
  look #4 on #27 captures (§3); motion polish only after.
  Gate-3 (§4) untouched.
- #28 (2026-12-15): user look #4 partial directive (§1
  row 10): Respond buttons inconsistent in
  `matching/results.png` — replace each with a "->"
  arrow; audit other clear label→icon swaps. Executed
  §2.14: uniform icon-only secondary chips (Respond
  arrow, Chat bubble, Connect person-plus) on hand +
  generated + template; `aria-label`/`title` carry verbs,
  testids kept; §2.12 completeness-colour superseded
  (ticks encode it). Kept text: NEXT verbs, Publish,
  follow-through verbs, details View. Proof: tsc clean,
  `uisg check` OK, tone baseline unchanged, units 29/29,
  journeys 24/24, matching capture reviewed (uniform
  arrows). Next: user look #4 continues on #28 captures
  (§3); motion polish only after a positive verdict.
  Gate-3 (§4) untouched.
- #29 (2026-12-15): user "Continue" (§1 row 10 audit
  extended; look #4 still pending). Executed §2.15:
  `NostrEventCard` Apply-match/Save/Chat icon+text ghosts
  → icon-only ghosts with `aria-label`+`title` (Chat had
  neither); accessible names unchanged. Audited-kept:
  extraction ✓/× (already labelled), publish-modal verbs,
  `SuggestedMatchItem` (row, no buttons), profile Save.
  Proof: tsc clean, `uisg check` OK, new units 3/3,
  network journeys 3/3, feed captures reviewed. Next:
  user look #4 continues on #29 captures (§3); motion
  polish only after a positive verdict. Gate-3 (§4)
  untouched.
- #30 (2026-12-15): user "Continue" (§1 row 10 audit;
  look #4 still pending). Executed §2.16: command palette
  per-action icons (UI-layer map, category fallback) +
  Capture/Navigation/Note group icons corrected
  (key/chevron/hamburger → ⊕/map/note). Help modal and
  notes-result rows audited-kept. Proof: tsc clean,
  `uisg check` OK, palette journey 1/1, overlay capture
  reviewed. Next: user look #4 continues on #30 captures
  (§3); motion polish only after a positive verdict.
  Gate-3 (§4) untouched.
- #31 (2026-12-15): user "Continue" (§1 row 10 audit
  found no further churn candidate — map/trash/template/
  applied frames audited-kept). Executed §2.17 full
  verify refresh (last full gate #15): L0 guards ✓,
  core 1255/agent 29/cli 6/optimize 319/UI batched ✓,
  eval:match + param-visibility + `uisg check --compile`
  + `uisg optimize` exit 0 (108 generated-churn entries
  cleaned), 7 uisg journeys PASSED (manifests restored).
  Not run: matrix/decide/auto-promote (promotion
  machinery, pre-look-#4) + perf (directional here).
  No code change, no latent defect. Next: user look #4
  continues on #31 captures (§3). Gate-3 (§4) untouched.
- #32 (2026-12-15): user "Continue" (look #4 pending).
  Executed §2.18 audit refresh: space audit 38/38
  (evidence refreshed, ratios stable ≤0.02) + idle
  strobe rec_1b5439 clean (main 0.05% busy, 0 long
  tasks, insights 0 hits). No code change, nothing to
  fix. Next: user look #4 continues on #32 captures
  (§3); motion polish only after a positive verdict.
  Gate-3 (§4) untouched.
- #33 (2026-12-15): user "Continue implementing the
  TODO50.md plan" (look #4 pending). Executed §2.19:
  full showcase refresh post-§2.14–16 (48/48 serial,
  12 frames changed; context/replies now show uniform
  arrows, were stale text Respond). Map capture race
  fixed in-stream (scene waits for leaflet pins,
  helper `.first()`; targeted 1/1). Kept-list
  re-audit: no further iconization owed without a new
  §1 directive. `typecheck:test` + `uisg check` green.
  Next: user look #4 continues on #33 captures (§3);
  motion polish only after a positive verdict.
  Gate-3 (§4) untouched.
- #34 (2026-12-15): user "Continue" (look #4 pending).
  Executed §2.20: icon-only accessible-name audit —
  PropertyBlock ×9, CopyableField copy, geo map
  picker, help video play now carry `aria-label` +
  `title` (§2.14 pattern); generated MapViewMobile
  audited (no shipped consumer, kept). Units 6/6,
  tsc/`typecheck:test`/`uisg check`/`lint:tone`
  green, no visual change (no recapture). Next: user
  look #4 continues on #33 captures (§3); motion
  polish only after a positive verdict. Gate-3 (§4)
  untouched.
- #35 (2026-12-15): user "Continue" (look #4 pending).
  Executed §2.21 a11y lane refresh: axe-audit 10/10
  (dark+light incl. rail-open), next-steps-a11y 4/4,
  guided-help journeys 42/42 — all post-§2.20 labels.
  Decision-1 grep re-run: `resolveStrategy*` still
  core-only, zero shipped UI consumers, keep/no-op.
  No code change, nothing to fix. Next: user look #4
  continues on #33 captures (§3); motion polish only
  after a positive verdict. Gate-3 (§4) untouched.
- #36 (2026-12-15): user "Proceed" (look #4 pending).
  Executed §2.22 perf lane via the verify helper
  (fresh build + preview :4173): TTI 519 ms ≤1500,
  INP 30 ms ≤200, bundle 304.9 KB ≤2048 KB,
  heuristic p95 5 ms ≤300 — all pass, measured not
  skipped. LLM rows are the warned no-env heuristic
  fallback; §2.1 rejection stands on #16 numbers.
  No code change. Next: user look #4 continues on
  #33 captures (§3). Gate-3 (§4) untouched.
- #37 (2026-12-15): user "Proceed" (look #4 pending).
  Executed §2.23 full verify refresh in chunks:
  L0 fabricated+purity ✓; units core 1255, agent 29,
  cli 6, optimize 319+4sk, UI batched 7/7 ✓;
  `eval:match`, param-visibility, `uisg check
  --compile`, `uisg optimize` exit 0 (108 churn
  entries cleaned/restored); 7 uisg journeys PASSED
  (manifests restored). Perf already green at #36;
  matrix/decide not run (pre-look-#4 rationale, #31).
  No code change. Next: user look #4 continues on
  #33 captures (§3). Gate-3 (§4) untouched.
- #38 (2026-12-15): user "Proceed" (look #4 pending).
  Executed §2.24 full journeys+mobile suite in
  serial chunks (all 37 spec files with #35):
  A 6/6, B 32/32 post-fix, C 10/10, D 12/12, E 8/8,
  F 6/6, G 4/4. Two stale specs fixed in-stream —
  export-import now asserts the first-run
  `Create your first note` empty state (Header
  New-note is `!isFirstRun`-guarded by design);
  keyboard-navigation skip-link focuses `body` to
  reset sequential origin past the auto-focused
  capture field. `typecheck:test` clean. Next: user
  look #4 continues on #33 captures (§3); motion
  polish only after a positive verdict. Gate-3 (§4)
  untouched.
- #39 (2026-12-15): user "Proceed" (look #4 pending).
  Executed §2.25 optimize journeys lane (48 files):
  9 failures in 3 classes fixed in-stream — help
  journeys seed `helpEnabled: true` (shipped #57
  default is off); `capture-and-edit-keyboard`
  registry entry added (file referenced a missing
  id); 17 orphan skeleton journey files deleted
  (flows absent from graph + shipped skeleton;
  ontology-conflict asserted pre-rename testids).
  Post-fix suite green serial 31 files / 29 tests,
  optimize units 319+4sk, `uisg check` OK. Next:
  user look #4 continues on #33 captures (§3);
  motion polish only after a positive verdict.
  Gate-3 (§4) untouched.
- #40 (2026-12-15): user "Continue implementing
  TODO50" (look #4 pending). Executed §2.26 rail
  action-row consolidation from capture re-audit:
  match-card `?`+chip ride the title row (separate
  action row deleted; strength row full-width below;
  title clamps 2 lines; follow-through verbs keep
  their row); NEXT apply neutral raised/line (strip
  + card `.actionButton`; stale Refresh amber kept in
  card) so rail accent means strength data only;
  missing-keys span `min-w-0` clip fixed in-stream.
  Gates: ui typecheck OK, targeted units 30/30,
  `uisg check` OK, lint:type/tone at baseline,
  affected journeys 20/20, showcase 11/11 refreshed
  (gallery 48). Next: user look #4 continues on #40
  captures (§3); motion polish only after a positive
  verdict. Gate-3 (§4) untouched.
- #41 (2026-12-15): user "Proceed" (look #4 pending).
  Executed §2.27 feed/extraction icon chips: feed
  Apply/Save/Chat secondary chips riding the chip row
  (bare events keep action row; unit assertion
  ghost→secondary); DescribeIt accept/reject bare
  buttons → secondary xs chips (accept success tint).
  Stale post-§2.26 frames refreshed (suggestions ×6,
  note-chat). Gates: typecheck OK, units 15/15,
  `uisg check` OK, lint:type/tone baseline,
  network-discover journeys 2/2, showcase 9/9
  (gallery 48). Next: user look #4 continues on #41
  captures (§3); motion polish only after a positive
  verdict. Gate-3 (§4) untouched.
- #42 (2026-12-15): user "Continue" (look #4 pending).
  Executed §2.28 restore glyph semantics: NoteListItem
  restore DocumentDuplicate-rotated → ArrowUturnLeft
  (desktop + swipe; was the Save/fork glyph);
  permanent-delete error tint at rest in trash (was
  muted grey = restore; hover literal red-400 → error
  token); row pin/restore/delete gain `title`; DataTab
  deleted-notes icon → TrashIcon. Audited-kept: chat
  send disabled-token, modal primaries, PropertyBlock
  hover toolbar. Gates: typecheck OK, NoteListItem
  units 4/4, `uisg check` OK, trash showcase 1/1
  (gallery 48). Next: user look #4 continues on #42
  captures (§3); motion polish only after a positive
  verdict. Gate-3 (§4) untouched.
- #43 (2026-12-15): user "Continue" (look #4 pending).
  Executed §2.29 shortcut-label wrap + stale-frame
  refresh: HelpShortcutCard label `truncate` removed
  (wrapped `Command palette`/`Search notes` in explore
  frame; card also renders in notes/timeline/map/feed
  empty states); connect-identity frame was stale
  post-§2.27 (pattern miss) — refreshed. Audited-kept:
  light theme, timeline accent event bars, ontology
  accent links, modal primaries. Gates: typecheck OK,
  `uisg check` OK, empty-notebook journey 2/2,
  showcase 2/2 (gallery 48). Next: user look #4
  continues on #43 captures (§3); motion polish only
  after a positive verdict. Gate-3 (§4) untouched.
- #44 (2026-12-15): user "Continue" (look #4 pending).
  Executed §2.30 full verify refresh post-§2.26–29:
  L0 fabricated+purity ✓; L1 units core 1255, agent
  29, cli 6, optimize 319+4sk, UI batched 7/7;
  eval:match + param-visibility exit 0; `uisg check
  --compile` OK (0 findings); `uisg optimize` exit 0
  (same 108 pre-existing churn entries, cleaned);
  L2/L3 uisg journeys 7/7 PASSED (manifests restored).
  No code change, no latent defect. Next: user look
  #4 continues on #44 captures (§3); motion polish
  only after a positive verdict. Gate-3 (§4) untouched.
- #45 (2026-12-15): user "Continue implementing the
  TODO50 plan" (look #4 pending). Executed §2.31
  editor-header tool chips: add-detail/dictate/
  Describe-it/tag-add/suggest-tags (collapsed) h-6
  bare glyphs → secondary chips at rest (border+
  raised, data-pill tokens; handlers/testids/aria
  unchanged). Audited-kept: in-input sparkles, `#`
  marker, NEXT tertiary glyphs, app top-bar. Gates:
  tsc 0, DictateButton 4/4, UI batched 7/7,
  `uisg check` OK, lint:fabricated OK, journeys 5/5
  (capture-and-edit 1/1, voice+keyboard 4/4),
  showcase 27/27 (gallery 48). Next: user look #4
  continues on #45 captures (§3); motion polish only
  after a positive verdict. Gate-3 (§4) untouched.

## 6. Verification commands (current at #45; counts in TODO49 gate baseline, updated per continuation)

```sh
pnpm uisg check                                # the gate (0 findings)
pnpm uisg analyze --strict                     # must agree with check
pnpm --filter @notention/optimize test         # 319 tests (+4 skipped)
pnpm --filter @notention/core test             # 1255 tests
pnpm --filter @notention/ui test               # batched UI suites
pnpm --filter @notention/ui exec tsc --noEmit  # UI typecheck 0
pnpm --filter @notention/ui typecheck:test     # exit 0
pnpm lint:fabricated                           # exit 0
pnpm lint:schemas                              # exit 0
pnpm optimize:check                            # exit 0
pnpm lint:tone                                 # exit 0
pnpm exec tsx scripts/verify-param-visibility.ts  # exit 0

# Guided help topics (shipped-effect assertions):
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts \
  test/journeys/help-guided-actions.spec.ts \
  test/journeys/help-system-completion.spec.ts --reporter=list

# Optimize journeys (registry-driven; rebuild optimize first when
# journeys.ts changes — the runner reads dist):
pnpm --filter @notention/optimize build
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts \
  test/optimize/empty-state-network.journey.ts --reporter=list

# Perf lane (preview on :4173 first; TTI/INP report SKIPPED — not
# failed — when no preview/browser runs, TODO49 #90):
pnpm perf:budget
# With LLAMA_MODEL_PATH (or LLAMA_CPP_SERVER_URL) set, the LLM
# percentiles measure the real provider (#6); unset, they fall
# back to heuristic latencies with a warning:
LLAMA_MODEL_PATH=models/Qwen_Qwen3.5-0.8B-Q4_K_M.gguf \
  pnpm perf:budget --skip-browser --runs=20

# Demo recapture (ONLY when the user asks for video — default
# feedback medium is screenshots, #18; capture and stitch as
# SEPARATE invocations — combined, projects interleave and
# stitch fails ENOENT, #15):

# Forward plan: see TODO51.md (post-look-#4 motion polish, paper-cuts,
# test infra overhaul, architecture consolidation, demonstrability,
# a11y — all gated on TODO50 §3 verdict).
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts \
  --project=demo-video-capture --reporter=list
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts \
  --project=demo-video-stitch --reporter=list
# Showcase captures — full project green serial at #15
# (48/48, SCREENSHOT_WORKERS=1 via showcase.mjs incl. index
# swap); targeted scenes on a loaded box (writes
# doc/screenshot/.tmp):
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts --project=showcase \
  test/showcase/matching.scene.ts --workers=1 --reporter=list

# Idle CPU/battery check (§2.5 audit method; dev server on
# :4199 first, headless — frame metrics refuse, main.work kept):
strobe record http://localhost:4199 --headless --for 10s
strobe query rec_<id> insights

# Voice capture (TODO50 §2.0 slice 3; fake recognizer in-page):
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts \
  test/journeys/voice-capture.spec.ts --reporter=list

# Combined journeys+mobile in one invocation (--retries=0 for flakes;
# add --workers=1 serial when the box is loaded — parallel runs
# collapse under external load, TODO49 #100):
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts \
  --project=journeys --project=mobile --retries=0 --reporter=list
```

Journey tests need `--config test/playwright.config.ts` (owns the
dev-server webServer on :4199); running a spec without it fails
with connection-refused. Check/kill :4199 listeners before a run
whenever results look like a dead server (`reuseExistingServer`
serves stale code forever — TODO49 #56 gotcha). Assert shipped
effects (testids/aria/formats) by regex step numbers, not exact
totals; `pnpm uisg check` green after every batch; an item is
done only at its gate command/artifact. Reuse existing
journeys/commands — no new harness before Gate 3 without waiver.
Timing values on this shared, loaded box are directional only
(TODO49 #95).
