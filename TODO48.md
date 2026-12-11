# Notention — Development Opportunity Catalog

> **Renamed 2026-12-10 (#38):** this file was originally `TODO47.md`
> (commit `578e63a7`). It is preserved here verbatim (plus this note)
> because `TODO47.md` now carries the successor plan to TODO46.
> Content below is unchanged; its TODO46 references are as written.


A decision-ready specification of the tractable development space, grounded in TODO46's remaining work, the §3.11 Tier 0–3 coverage table, TODO45's catalogue/accelerants/P5, the README frontier, and the simulator/corpus/ontology findings. Built for the strategy we agreed: **simulator-native evidence, substance over scaffolding, gate-aware, humans deferred until the bug rate drops.**

## How to read this

**Gate legend**
- `OPEN` — startable now, no governance decision needed
- `G3` — behind TODO41 Gate 3 (kernel sequencing / new surfaces)
- `W` — needs a change-control waiver (accelerants 1/2/3/6/10)
- `D:x` — depends on item x

**Size** (rough): `S` ≤1 session · `M` a few sessions · `L` multi-week · `XL` major subsystem

**Validation** (rides the TODO46 discipline — every item lands with a journey/evidence/decision record): `KRN` kernel/conformance tests · `SIM` simulator · `SYN` synthetic matrix/axe/perf · `HUM` human (deferred)

**Alignment shorthand**: *identity / coordination / matching* = Notention's distinctive substance; *UX / evidence / shipping* = enablement.

---

## K · Kernel & protocol frontier
*The substance that makes Notention different from any note app. Almost all G3. The identity spine (K1→K2→K3) unlocks the rest.*

| ID | Opportunity — what it builds | Gate · Size · Valid | Exit / unlocks |
|----|------------------------------|---------------------|----------------|
| K1 | **Deterministic CBOR canonicalization** — byte-stable note encoding so identity is reproducible | G3 · M · KRN | cross-impl conformance vectors green → K2 |
| K2 | **Content-addressed NoteID** (SHA-256 of canonical CBOR) — immutable identity, dedup, auditability | G3 · S–M · KRN | id stability + collision tests → K3, K9 |
| K3 | **Signing digest + verification (DSN1)** — signed notes, authorship, tamper-evidence | G3 · M–L · KRN | sign/verify/tamper tests → K4,K7,K8,K10,K11 |
| K4 | **Native PeerID + alias resolution** — keys-as-identity, human-readable aliases | G3 · M · KRN | resolution + alias tests → K11 |
| K5 | **Typed property values (kernel)** — formal typing behind the already-modelled editor widgets | G3 · M · KRN | type coercion/validation tests |
| K6 | **Operators `approx/in/inter/exists`** — graph node owed; kernel formalization | OPEN(graph)/G3 · S–M · KRN+SYN | operator conformance cells |
| K7 | **SealedNote / sealed visibility** — private collaboration over public carriers | G3 · L · KRN+SIM | seal/unseal/visibility scenarios → publish-gate sealed aspect |
| K8 | **Transition Note + workflow engine** — authorized state changes; workflows from evidence, not mutable status | G3 · L–XL · KRN+SIM | transition lifecycle tests → K13,K16 |
| K9 | **Tombstone Note semantics** — true deletion semantics (trash ≠ tombstone) | G3 · M · KRN | tombstone vs trash tests |
| K10 | **Revocation Notes** — revoke signatures/attestations/keys | G3 · M · KRN | revocation propagation tests |
| K11 | **Trust network / endorsements** — local reputation graph, signed attestations | G3 · L · SIM | endorsement scenarios → networkview `trust-signals` renders |
| K12 | **Sybil resistance signals** — cost/weight signals against fake identities | G3 · M–L · SIM | adversarial persona scenarios |
| K13 | **Payment objects + state machine** — invoices, escrow, receipts, refunds as notes | G3 · XL · KRN+SIM | escrow lifecycle scenarios |
| K14 | **Service registration + capability advertisement** — discovery beyond mere discover | G3 · M · SIM | advertise/discover scenarios |
| K15 | **Extension sandbox** — isolate skill/plugin execution (approval flow exists; sandbox absent) | G3 · L · KRN | sandbox escape tests |
| K16 | **Governance workflow** — ontology governance beyond a single seed step | G3 · M–L · SIM | govern-ontology multi-step scenarios |
| K17 | **CRDT real-time sync** — branches, merges, conflict surfacing across devices | G3 · XL · KRN+SIM | convergence + conflict tests |
| K18 | **libp2p transport** — peer-to-peer carrier for the same note objects | G3 · L · KRN+SIM | transport conformance |
| K19 | **HTTP client binding** — HTTP carrier binding | G3 · M · KRN | binding conformance |
| K20 | **Meshtastic mesh maturity** — works with hardware; reduce setup/range friction | OPEN(partial) · M–L · KRN | hardware-in-loop + compact-CBOR cells |
| K21 | **Hardware device attestation** — device-bound identity proofs | G3 · L · KRN | attestation verification tests |
| K22 | **Keys/encryption/recovery flows** — unlock, recover, rotate, social recovery (encrypt-workspace effect exists) | G3 · M–L · SIM+SYN | recovery journeys; destructive-effect gates |
| K23 | **Relay centralization** — one connection provider behind network/chat/feed; degraded/offline/resume variants from contexts | G3 · M · SYN | degraded-context cells; no bespoke banners |
| K24 | **LM intent pipeline + injection predicate** — IntentDraft, risk classes, ambiguity; prompt-injection defense as a predicate on every LM step; PII redaction | G3 · M–L · KRN+SIM | injection-rejection tests; `predicate.ai-enabled` cells |

---

## Q · Semantics & match quality
*The core product claim — "matches meaning, not keywords." Mostly OPEN and simulator/corpus-native. Highest near-term leverage.*

| ID | Opportunity — what it builds | Gate · Size · Valid | Exit / unlocks |
|----|------------------------------|---------------------|----------------|
| Q1 | **Corpus fixture (accelerant 9)** — wire the 864-note CC0 corpus (14 domains) as deterministic matrix/simulator seed | OPEN · S–M · SYN+SIM | fixture seeds cells reproducibly → Q2,Q3,Q6,S1 |
| Q2 | **Ontology convergence audit** — close the 39.1% coverage finding (303 unused / 88 missing keys); corpus-driven deprecate-or-define sweep | OPEN · M–L · SIM | coverage % rises; gardener-merge variants as UI |
| Q3 | **Match-quality evaluation harness** — relevance/precision/recall, forward+reverse matching, explanation quality against corpus | OPEN · M · SIM | quality metrics produced + baselined |
| Q4 | **Property-extraction quality** — tune deterministic vs LLM stages, confidence thresholds, explicit-over-inferred precedence | OPEN · M · SYN+SIM | extraction accuracy cells |
| Q5 | **Gardener evolution** — learning suggestions, conflict detection, merge/prune from usage | OPEN(partial) · M · SIM | gardener scenarios; ontology-conflict flow exercised |
| Q6 | **Corpus-scale performance cells** — canvas/board/load regressions as numbers at 864 notes | OPEN · S–M · SYN | perf budgets enforced in matrix |
| Q7 | **i18n completeness** — pseudo-localized cells, RTL variants per surface, untranslated strings as findings | OPEN · M · SYN | per-locale screenshot-verified cells |

---

## S · Simulator & synthetic evidence
*The intended engine. Point it at substance, not UI plumbing. S4 is the strategic bridge to eventually measuring UX without humans.*

| ID | Opportunity — what it builds | Gate · Size · Valid | Exit / unlocks |
|----|------------------------------|---------------------|----------------|
| S1 | **Corpus-driven multi-agent scenarios** — run 864 notes through goal-driven matching across domains | OPEN · M · SIM | sensible-match evidence without humans |
| S2 | **Protocol-flow rehearsal** — publish-gate, ontology-conflict, skill-approval end-to-end multi-agent | OPEN · M · SIM | flows verified beyond UI rendering |
| S3 | **Kernel rehearsal** — virtual agents sign/publish/verify/seal as kernel lands | D:K1–K3 · M · SIM | identity substrate exercised pre-UI |
| S4 | **Variant-rendering simulator** — a simulator that *renders UI*, not just protocol (the §3.9 revisit condition); proxy for human comprehension | OPEN/W · L–XL · SIM | attests rendered variants → U11; UX friction proxy |
| S5 | **Persona/goal expansion + friction modeling** — more diverse goals, hesitation, error paths | OPEN · M · SIM | richer synthetic evidence |
| S6 | **Simulator as metrics producer** — emit producer data to revive deleted metrics (E7) | OPEN · M · SIM | producer→collector→node path |
| S7 | **Movie/evidence capture pipeline** — VTT/SRT captions, recorded runs as committed evidence artifacts | OPEN(partial) · S–M · SIM | reviewable demonstration evidence |
| S8 | **Nightly mutation fuzz (accelerant 7)** — random graph mutations nightly; assert analyzer catches each class | rides nightly · S–M · SYN | gate trustworthiness as rules grow |

---

## U · UI & product completeness
*Real user-facing gaps. The redesigns are OPEN; the planned flows ride G3. P5 items are the long-horizon payoff of the deferral engine.*

| ID | Opportunity — what it builds | Gate · Size · Valid | Exit / unlocks |
|----|------------------------------|---------------------|----------------|
| U1 | **Guided-help actions redesign** — spotlight + user action + shipped-UI validation (the #30 honest boundary; completion currently works via skips) | OPEN · M · SYN | guided steps performable, not skipped |
| U2 | **Help flows ×6** — surfaces + journeys for the planned help flows | G3 · M–L · SYN | flows implemented + journeyed |
| U3 | **Empty-state flows ×3** — evidence per kept context (notes-all/network/matches) | G3 · M · SYN | flow-backed empty states |
| U4 | **Mobile property editor** — surface + journeys; pays 2 grandfathered evidence debts | G3 · M · SYN | variants evidenced |
| U5 | **Settings-task / settings-wizard flows** — pays settings-directory grouped+wizard debts | G3 · M · SYN | variants evidenced → U8 |
| U6 | **StrategyResolver component consumer** — a multi-strategy seam so profile selection reaches components (currently resolver-level only) | OPEN · M · SYN | distinct strategies render per profile |
| U7 | **P2.3 skeleton fallback → production-importable** — generated fallback renders any candidate flow in prod, not just dev preview | G3 · M · SYN | production import path |
| U8 | **Per-user / shareable UI profiles (P5)** — export/import UI rides settings; UI resolution as data | D:U5 · M · SYN | shareable profile artifacts |
| U9 | **Adaptive home (P5)** — home resolves from context cells | D:§3.5 · M · SYN | per-context home default |
| U10 | **Intent composer (P5)** — intent authoring from the §3.11 audit + LM pipeline | D:K24 · L · SYN+SIM | composer flow |
| U11 | **Caution-tier promotion (sidebar-collapsed)** — revisit only with variant-rendering sim + attestation + ≥2-context evidence | D:S4 · S · SIM+HUM | honest promotion or candidate-only record |
| U12 | **Sync/retire planned-flow registered specs** — settings ×2, help ×5, mobile-prop encode fictional targets; sync when unblocked | G3 · S · SYN | no fictional targets in registry |

---

## E · Evidence infrastructure & accelerants
*Process capabilities that make the loop cheaper. Most need waivers; two already landed. E9 is explicitly deferred per strategy.*

| ID | Opportunity — what it builds | Gate · Size · Valid | Exit / unlocks |
|----|------------------------------|---------------------|----------------|
| E1 | **One spec, four harnesses (accel 1)** — JourneySpec compiles to scene/axe/matrix/simulator; kills drift | W · M–L · SYN | single source compiles to all four |
| E2 | **Impact-driven regeneration / `uisg impact` (accel 2)** — rerun only what changed | W · M · SYN | affected-only loop; 2-min vs 20-min |
| E3 | **Journey recorder (accel 3)** — perform a flow → emit JourneySpec draft from live DOM | W/G3 · L · SYN | authoring hours→minutes |
| E4 | **AI-drafted variants, evidence-gated (accel 4)** — `ai-generate` exists; feed finding/screenshot/graph slice → candidates → tiered gate | OPEN · M · SIM+SYN | AI enumerates, evidence decides |
| E5 | **Watch-mode regeneration (accel 5)** — graph save → skeleton/counts/journeys regen locally | rides nightly · S–M · SYN | stale-artifact failure class gone |
| E6 | **testId codemod (accel 6)** — generate minimal role+name-first testId patches from drift findings | W · M · SYN | 31 findings → one reviewed diff |
| E7 | **Metric revival (13 deleted)** — emit producer data → collector → node, in that order (describe-it analytics, shortcut/palette usage, empty-state CTA, help-click, mobile touch-target/task-completion, settings search/wizard/diff, token-consistency) | OPEN · M each · SIM+SYN | zero orphan metrics; each wired |
| E8 | **Decisions→changelog / `uisg explain` (accels 8/10)** — landed #24; maintain | DONE · S · — | keep legible from committed artifacts |
| E9 | **Human-evidence funnel + real-session instruments** — volunteer funnel (#16), `pnpm probe`, `pnpm loop latency`, friction journal | DEFERRED · M · HUM | ratify/revert when bug rate drops; never blocks |

---

## A · Agent, skills & automation
*Note-driven, capability-gated action. Mostly OPEN hardening of working systems.*

| ID | Opportunity — what it builds | Gate · Size · Valid | Exit / unlocks |
|----|------------------------------|---------------------|----------------|
| A1 | **Note-defined skills + autonomous executor hardening** — confidence thresholds, authorization, retries, approval states | OPEN(partial) · M · SIM | executor scenarios; approval gates |
| A2 | **MCP tool surface expansion** — broaden note/create/update/search/batch tools | OPEN · M · KRN | tool contract tests |
| A3 | **Browser/API capability guards + approval UX** — runtime flag checks, localhost guards, inspectable actions | OPEN(partial) · M · SYN | capability-gate journeys |
| A4 | **Pattern predictions / counterfactual suggestions** — need prediction, counterfactual widen, LLM-source gating | OPEN(partial) · M · SIM | suggestion quality cells |
| A5 | **Skill plugin manifest verification hardening** — SHA-256 + author + permissions; unlisted ignored | OPEN · S–M · KRN | tamper/reject tests |

---

## R · Release, ops & distribution
*Getting the usable workspace in front of people — without wasting their time on bugs. Mostly OPEN, low-risk.*

| ID | Opportunity — what it builds | Gate · Size · Valid | Exit / unlocks |
|----|------------------------------|---------------------|----------------|
| R1 | **First public release + versioning** — none published; tag, changelog (from E8), release notes | OPEN · S–M · — | a published release |
| R2 | **PWA install / offline polish** — installable, offline workspace reliability | OPEN · M · SYN | offline journey green |
| R3 | **CI hardening** — nightly landed (#25); add weekly full grid, verify.yml coverage | OPEN · S–M · SYN | full grid reproducible green |
| R4 | **Contributor onboarding / docs** — AGENTS/ARCHITECTURE walk-through, good-first-issues | OPEN · S · — | documented entry points |
| R5 | **Golden-path demo refresh** — TODO44's 65s demo updated to post-#30 reality | OPEN · S · SYN | demo asserts no console errors, 0 serious axe |
| R6 | **Dogfood the deferral** — run the project's own work items as notes with phase/dependsOn/effort/gate; match to contributors | OPEN · M · SIM | the loop runs the project |

---

## Decision layer

### The unblocked-now cluster (no gate decision required)
**Q1–Q7, S1–S2, S5–S8, U1, U6, E4, E7, A1–A5, R1–R6, K20.** This is where momentum can start immediately, and it is overwhelmingly *substance* (matching quality, simulator, corpus) plus *shipping* — exactly the pivot we agreed.

### The critical path (the identity spine)
`K1 → K2 → K3` unlocks `K4, K7, K8, K9, K10, K11`, which unlock `K12, K13, K16`. **Everything distinctive about Notention hangs off deterministic encoding + content-addressed identity + signing.** This is G3, so it needs the gate decision first — but it is the single highest-leverage *substance* investment.

### Quick wins (S, high signal)
- **Q1** corpus fixture — unlocks half the Q/S families.
- **R1** first release + **R5** demo refresh — external proof of life.
- **U12** retire fictional specs — closes a honesty debt.
- **K6** operators graph node — small, unblocked graph work.

### Recommended first wave (if choosing 4–5)
1. **Q1 + Q3 + S1** (corpus → match-quality harness → corpus-driven scenarios): tests the core claim, simulator-native, no humans, no gate.
2. **Q2** (ontology convergence): the 39.1% finding is the most concrete quality debt.
3. **U1** (guided-help redesign): the most visible OPEN product gap.
4. **Gate 3 decision → K1–K3**: open the dam and start the identity spine so the deferral engine's graph homes finally receive kernel substance.
5. **S4** (variant-rendering simulator): the strategic bridge that eventually lets you measure UX without spending anyone's time.

### Deferred (human-dependent, by choice)
**E9, U11's attestation.** Instrumented and ready; intentionally not run until the stupid-bug rate drops. The loop never blocks on them.

---

## Notes on grounding
- **Grounded** in repo artifacts: K1–K24 (§3.11 table + §4.4), Q1–Q7 (corpus/ontology findings + §4.4), S1–S8 (#17 simulator + §3.9 + accelerants), U1–U12 (§2m remaining + §3.10 + P5), E1–E9 (TODO45 accelerants), A/R (README status + frontier).
- **Extrapolated** (reasonable, flagged): R1–R6 distribution/ops and A2/A5 hardening are strategic additions not enumerated as TODO items; sizes are rough estimates; exact Gate 3 criteria live in TODO41 (not re-read here).
- This catalog is bounded by the project's *stated* frontier plus obvious enablement — not an infinite feature wishlist.

