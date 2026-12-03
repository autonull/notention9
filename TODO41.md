# TODO41 — Demo first, then unify

**Status:** Executing, 2026-12-02 — Phase 4 (trust) complete; Phase 5 gate and report complete, human sessions pending.
**Supersedes:** `TODO40.plan.md` for execution order only.
**Keeps:** `TODO40.md` as the architecture assessment and `TODO40.plan.md` as the record of landed work.

## 0. Decision

Complete the work through four separate gates. Do not hold the demo behind trust,
encryption, or full unification.

| Gate | Meaning | Required proof |
|---|---|---|
| **Demo-complete** | One local loop, one generated surface, one graph, one recorded demo | `golden-path` passes; parity passes; check green |
| **Trust-complete** | Private shares sealed; storage honest; agent loopback-only; tools approved; plugins verified | Security tests pass; no plaintext private share |
| **Unified** | One surface description; one graph source; one resolver order; one evidence gate | No duplicate map, resolver, or graph |
| **Release-ready** | Real users complete the loop; promotion needs human evidence | Five sessions; failures reported; deletion gated |

Critical path:

```text
prune graph noise -> run DEMO-4 -> record
  -> finish D2/D4 -> enforce C7/D6
  -> A4/A6-A8 -> E1-E4
  -> C8/D7 -> F1-F4
```

### 0.1 Defaults

Resolve open choices now:

1. The generated match card stays a **candidate**, not the default.
2. The hand-built `MatchItem` remains the default until human evidence.
3. `optimize/uisg.yaml` remains a **proposal seed**. Code and registered journeys are truth.
4. Navigation proposals remain **informational** until route ownership is explicit.
5. Only `golden-path` and `publish-gate` are converted from registered journeys to graph steps.
6. No new demo harness, recorder, dashboard, renderer, UI plan, registry, or check script.
7. The demo is recorded after graph cleanup, not before.
8. Human sessions start after the demo and run alongside trust work, but promotion waits for trust.

## 1. Verified state

### 1.1 What works on 2026-12-02

- Need -> explained match -> response -> `matched` status -> receipt timeline -> undo works locally.
- `surface.match-card` -> `MatchCard` is generated from the existing `item` template.
- Generated and hand-built cards are compared at `?uisg=1&parity=1`.
- Golden-path parity passes with 0 serious or critical axe findings.
- The 65-second demo video and the four screenshots exist for 2026-12-02.
- `pnpm uisg check --compile` is green.
- `pnpm verify` fails only the 2 pre-existing `optimize/src/uisg/uisg.test.ts` seeded-regression tests.

Baseline snapshot, not a permanent contract:

```text
graph:       223 nodes / 176 edges / 44 surfaces
non-variant: 44 surfaces
README:      44 surfaces / 23 flows / 3 seams / 7 strategies
scan:        37 surfaces
sync:        22 navigation proposals
generated:   1 candidate surface, not promoted
```

### 1.2 What is not unified

- ~~The scan includes framework components (`base`, `ui`, `dev`) as product surfaces.~~ Fixed in P1.1.
- ~~Two match-card artifacts exist: `surface.matchitem` and `surface.match-card`.~~ Fixed in P1.2.
- ~~The graph leaves framework surfaces after sync.~~ Fixed in P1.3.
- ~~The graph flow for `golden-path` is synthetic. `uisg run` uses the linked registered journey.~~ Fixed in P2.1.
- ~~D2 has four effects and four predicates but no demo response step or effect links.~~ Fixed in P2.2/P2.3.
- ~~D4 has no selection flag or trace for the generated surface.~~ Fixed in P2.4.
- ~~C7/D6 has no enforced resolver order or runtime-boundary document.~~ Fixed in P3.1/P3.2.
- ~~A4/A6-A8 have not started.~~ Fixed in P4.1-P4.4; P4.5 records the threat model.
- The generated card is not the default.
- ~~P1.5 has no recorded 60-90 second video yet; only the evidence bundle screenshots exist.~~
  Fixed: `doc/evidence/demo-2026-12-02/demo-2026-12-02.mp4` runs 65 seconds.
- Phase 3 is complete. Phase 4 code is complete. Phase 5's evidence gate and
  honest report are code-complete; P5.1/P5.2 still need real sessions.

### 1.2.1 Implementation notes (2026-12-02)

- P1.1 scans product surfaces only. `MatchCard` is a YAML candidate, not a scanned
  surface, so the scan test asserts `QuickCapture`, `NotesView`, and `SettingsView`.
- P2.1 converts only runnable registered steps. Harness steps are skipped; an
  unmapped product step marks the flow `partial`. `assertVisible` maps to `show` and
  adds a terminal result only when the flow ends there.
- P2.2 keeps the request selected after a local response. The demo uses a fixed test
  key so the receipt projects `matched`; the response is still reachable from the toast.
- P2.3 links `Respond` to `effect.send-response` and `Publish` to
  `effect.publish-public`. Only demo actions get effect edges.
- P2.4 selects the generated card with `?generated=match-card` or
  `VITE_UISG_GENERATED_SURFACE=1`. A per-match receipt chain falls back to the
  hand-built `MatchItem` and records the reason in the action trace.
- P2.5 derives fact vs requirement from the sentence unless the property already
  has a role. Each proposal shows role, confidence, and its source span; value and
  role stay editable; accepted properties carry confidence and provenance.
- P2.6 shows one missing-detail prompt only when the note has no match and the
  missing key is actionable through `resolvePresentation`. Dismissal is per note.
- P3.1 keeps one profile resolver. `strategyResolutionTrace` records the order,
  surface, strategy, component, and any immediate fallback; the resolver emits one
  trace per seam/strategy pair.
- P3.2 documents code authority, the dev-preview boundary, and the candidate card in
  the README and `ADR-040-uisg-runtime.md`.
- P1.5 records through `ui/test/showcase/demo-video.scene.ts`: the showcase project
  drives the seeded loop, captures frames at 6 fps, and encodes two clips with ffmpeg
  before concatenating them. It reuses the showcase seed and network isolation.
  The clip asserts no console errors and 0 serious/critical axe findings.
- P1.6 records the pre-existing optimize baseline: 2 failures in
  `optimize/src/uisg/uisg.test.ts` (missing `flow-state` seed family in the catalogue).
  The `golden-path` "respond to a match" Playwright test now matches P2.2: the request
  stays selected, the toast offers View response and Undo, and Undo restores `open`.
- P3.3 keeps one resolver. `resolveGeneratedSurface` adds the final
  `generated-component` step to the existing order, records surface, component, and
  fallback, and returns the hand-built card when the candidate is not requested or
  the call site needs per-match receipts. `dev/generatedMatchCard.ts` now declares
  candidates and their flag only; it no longer decides rendering.

### 1.2.2 Implementation notes (Phase 4, 2026-12-02)

- P4.1a adds `WorkspaceKeyring` and `EncryptedKeyValueDriver` in
  `core/src/storage/workspaceEncryption.ts`. The keyring creates a random workspace key,
  wraps it with a PBKDF2 passphrase key and a random recovery key, and persists only the
  salt plus the two wrapped keys. AES-GCM helpers are shared with `envelope.ts`.
- P4.1b wires the driver through `useLocalForage`, adds the unlock gate and auto-lock, and
  adds Settings → Data → Local encryption. Enabling encryption migrates every localforage
  value, verifies each read-back, and keeps an encrypted backup. A failed migration
  restores the legacy plaintext. "Encrypted" is claimed only while a keyring record exists.
- P4.2 binds `127.0.0.1` by default, creates or reads `data/agent-token` with mode `0600`,
  and requires a token on HTTP, MCP, and WebSocket routes. Origin checks, a 1 MB JSON
  limit, and a request rate limit are applied. `dev:demo` shares a generated token with the
  UI; the UI appends it to the WebSocket URL.
- P4.3 routes MCP calls through `McpToolRegistry.execute`. Consequential tools create an
  approval request and return `{status: "pending", code: "approval_required"}`; execution
  needs an approved request id. `ApprovalBroker` shares requests with `SocketController`,
  logs decisions and execution to the ledger, and handles expiry and undo.
- P4.4 replaces free-form plugin imports with `data/skills/manifest.json`. Each plugin
  needs a SHA-256, author, and non-empty permissions; unlisted files and `.ts` files are
  ignored.
- P4.5 records assets, adversaries, guarantees, non-guarantees, proving tests, and the
  release checklist in `doc/decisions/ADR-040-trust.md`, and aligns the README claims.
- Verified 2026-12-02: core 1124 tests pass, agent 29 tests pass, UI batches pass,
  `uisg check --compile` is `CHECK OK`, and `flow.golden-path` plus `flow.publish-gate`
  pass after the trust changes.

### 1.2.3 Implementation notes (Phase 5, 2026-12-02)

- P5.3 adds `optimize/src/uisg/evidenceGate.ts`. `decide`, `auto-promote`, and
  `variants promote` call the same gate. A required gate that is `false` gives
  `FAIL`; a missing gate, synthetic evidence, or fewer than one human session
  gives `CANDIDATE`. Only complete human evidence is promotable.
- `policy.json` adds `privacyInvariants`, `planValid`, `actionEffectsValid`,
  `manualA11yReview`, and `humanSessions`. `decide` records evidence class,
  sample count, run id, and gate reasons per variant; promotions append to
  `decisions.jsonl`.
- P5.4 writes `doc/evidence/2026-12-02-status.md`. It separates measured
  generated-preview and trust results from unmeasured human outcomes. The 25 vs 8
  step and 995 vs 914 ms result stays a warning, not a win.
- Verified 2026-12-02: optimize build passes; the evidence, decision, and variant
  tests pass (15 tests); `pnpm uisg check --compile` is `CHECK OK`. No variant was
  promoted; `variants promote` requires `--evidence <file>`.

### 1.3 Why TODO40 stalled

1. It grew the graph before pruning the scan.
2. It mixed demo, trust, and deletion into one finish line.
3. It treated generated output as a product candidate too early.
4. It left two generated match cards, so parity had no single subject.
5. It used `uisg check` as a development loop instead of a release gate.

## 2. Remaining work

| TODO40 | Remaining task | Phase |
|---|---|---|
| E1-E2 | Human sessions and real cases | Phase 5, blocked on people |
| E3-E4 | Evidence gate and honest report | Phase 5, code complete |
| C8/D7 | Delete duplicate UI and graph sources | Phase 6, blocked on evidence |
| F1-F4 | Transport-neutral sharing, Nostr, Meshtastic, private groups | Phase 7, blocked on Phase 6 |
| F5 | Defer deeper protocol work | Phase 7 non-goal |

D1, D3, D5, D2, D4, B4, and B5 are done. C0-C5, C6-C7, D6-D7, and DEMO-1 through
DEMO-4 are done. A4, A6, A7, A8, and A10 are done. Phase 1 closes with the recorded demo.
Phase 4 closes trust. Phase 5's code gate and report are complete; Phase 5 cannot
be completed without five real sessions.

## 3. Efficiency rules

1. **Delete before adding.** Remove a duplicate surface, artifact, or proposal before modeling it again.
2. **No graph growth until the scan is pruned.** Do not run `sync --apply` to add more framework components.
3. **One demo path.** Use `flow.golden-path` and `surface.match-card` only.
4. **One truth per artifact.** Code and registered journeys are truth; YAML is a proposal seed.
5. **One gate.** `pnpm uisg check --compile` is the only check.
6. **One recording path.** Use the existing Simulator movie maker or Playwright video, not both.
7. **No promotion without human evidence.** Candidate stays candidate.
8. **Stop rules.**
   - Stop if graph surfaces grow after pruning.
   - Stop if a task adds a registry, renderer, plan type, or check script.
   - Stop if the demo is not recorded before deletion or promotion work.
   - Stop if `pnpm verify` gains a new failure.

### 3.1 Surface budget

| Area | Now | Target |
|---|---|---|
| Non-variant graph surfaces | 44 | <= 45 |
| Scanned surfaces | 37 | <= 38 |
| Generated match-card artifacts | 1 | 1 |
| Navigation proposals | 22 | 0 failing; informational only |
| Demo flows | 1 | 1 executable; other flows are proposals |

The target is not a smaller graph for its own sake. Every remaining surface must be a
user-visible product surface or an explicit proposal.

### 3.2 Change control

- If graph counts drift, regenerate the README counts block; do not edit prose counts.
- If a task needs a new registry, renderer, plan type, or check script, reject or rewrite it.
- If a phase blocks Gate 1, move it after Gate 1.
- If a task cannot name a test or acceptance command, it is not ready to start.
- If a phase exceeds its stated size, split it before starting.

### 3.3 Parallel tracks

- **Track A — demo and loop:** P1.1-P1.5, then P2.1-P2.6.
- **Track B — trust:** P4.1a-P4.5 after the demo is recorded. Complete; see
  `doc/decisions/ADR-040-trust.md`.
- **Track C — evidence:** E1/E2 after the demo, alongside Trust. E3/E4 after Trust.
- **Track D — release:** P6 only after Evidence and Trust.
- **Track E — transport:** Phase 7 after release.

Merge only at the gates. Do not let Track B or C block Track A.

## 4. Phase 1 — Close the demo

**Exit:** the graph is pruned, DEMO-4 passes, the check is green, and a 60-90 second demo is recorded.

### P1.1 Prune the surface scan

**Touch:** `optimize/src/uisg/scan.ts`, scan tests
**Size:** S

Steps:

1. Add a directory denylist to the existing scan:
   - `ui/src/components/base`
   - `ui/src/components/ui`
   - `ui/src/dev`
2. Keep the existing suffix filter and strategy-backed surfaces. Do not add a new scan.
3. Add a scan test:
   - includes `MatchCard`, `QuickCapture`, `NotesView`, `SettingsView`
   - excludes `BaseEditor`, `BaseList`, `BaseModal`, `BasePanel`,
     `SharedEmptyState`, `ActionableEmptyState`, `FlagsPanel`, `GraphEditor`
4. Acceptance: `pnpm uisg scan` reports no framework component.

### P1.2 Remove the duplicate match-card artifact

**Touch:** `ui/src/components/items/MatchItem.tsx` and its props/test,
`ui/src/components/items/MatchReplies.tsx`,
`ui/src/components/items/MatchList.tsx`,
`ui/src/components/panels/NoteContextRail.tsx`
**Size:** S

Steps:

1. Repoint imports of `items/MatchItem` to `components/match/MatchItem`.
2. Delete `items/MatchItem.tsx`, `MatchItemProps.ts`, and the generated `MatchItem.test.tsx`.
3. Keep `surface.match-card` and `MatchCard` as the only generated card.
4. Add a test that only one generated component declares a `surface.match-*`
   source and that `items/MatchItem` is absent.
5. Acceptance: one generated card remains; the app builds; the hand-built card is still the default.

### P1.3 Apply graph cleanup

**Touch:** `optimize/src/uisg/sync.ts`, `doc/uisg/graph.json`,
`doc/uisg/README.md`, `ui/src/dev/GeneratedSkeleton.tsx`
**Size:** S-M

Steps:

1. Make `sync --apply` remove `remove-stale` surfaces that are `implemented` and absent
   from the pruned scan. Do not remove planned YAML proposals.
2. Run `pnpm uisg sync --apply`.
3. Regenerate the skeleton and README counts.
4. Do not add navigation nodes. Keep route proposals informational until route ownership
   is explicit.
5. Expected result: no framework surface in the graph; non-variant surfaces <= 45;
   scanned surfaces <= 38.
6. Acceptance: `pnpm uisg check --compile` is green; README counts match the graph.

### P1.4 Run DEMO-4

**Touch:** `optimize/src/journeys.ts`, generated `ui/test/optimize/golden-path.journey.ts`
**Size:** S

Steps:

1. Run `pnpm uisg run flow.golden-path`.
2. Keep the registered journey as the runnable source. Do not add another flow.
3. Fix only blockers in `golden-path`.
4. Do not add response steps yet; that is Phase 2.
5. Acceptance: the registered journey passes locally.

### P1.5 Record the demo

**Touch:** existing `pnpm screenshots`, `simulator/src/movie_maker.ts`,
`simulator/src/recording_manager.ts`
**Size:** S

Record one 60-90 second clip:

```text
0:00-0:10  enter a need in the note composer
0:10-0:25  explain the match; show badges and unmet property
0:25-0:40  review and send a response
0:40-0:55  show matched status, receipt timeline, undo
0:55-0:70  generated vs hand-built parity at ?uisg=1&parity=1
0:70-0:80  graph counts and CHECK OK
```

Save to `doc/evidence/demo-2026-12-02/`:

1. Need and explained match.
2. Response review and receipt.
3. Generated vs hand-built parity.
4. Graph counts and check.

Acceptance:

- No console errors.
- 0 serious or critical axe findings on shown surfaces.
- The video and screenshots use the same seeded data.
- No developer tools or hidden steps.

### P1.6 Close the phase

- Mark D1/D3/D5 and DEMO-4 done.
- Mark D2/D4 still open.
- Keep C7/D6 still open.
- Record the baseline result of the 2 pre-existing verify failures.

## 5. Phase 2 — Finish the loop model and generated selection

**Exit:** `golden-path` contains a response step; its graph flow follows the registered
journey; demo actions link to effects; the generated card can be selected by a dev flag;
facts and constraints keep their role; a missing-detail prompt appears only when it matters.

### P2.1 Make graph steps follow the registered journey

**Touch:** `optimize/src/uisg/sync.ts`, `optimize/src/uisg/types.ts`
**Size:** M

Steps:

1. Add one converter, `journeyStepsToGraph`, used by the existing sync. Do not add a
   second graph builder.
2. Replace the synthetic result steps created by D1 for converted flows. Do not append a
   second step chain.
3. Map only runnable kinds:
   - `act` -> `action`
   - `assertState` and `waitForState` -> `result`
   - `assertVisible` -> `show`, followed by a terminal `result`
4. Keep `seed`, `navigate`, `capture`, `script`, and `teardown` out of the graph.
   They are harness steps, not product actions.
5. Mark a flow `partial` when an unsupported step prevents a truthful mapping. Report the
   exact step. Do not silently drop it.
6. Convert only `golden-path` and `publish-gate`. Leave the other flows as proposals.
7. Acceptance: `uisg sync` reports no unasserted result and no duplicate step for those
   flows; graph and registered journey describe the same user actions.

### P2.2 Add the response step to `golden-path`

**Touch:** `optimize/src/journeys.ts`
**Size:** S

Steps:

1. Add the existing response sequence:
   - click Respond
   - wait for `note.status` `matched`
   - capture `response-sent`
2. Add `status` to the existing `SemanticState.note` in `ui/src/dev/DevBridge.tsx`,
   using the existing match projection. Do not add a second bridge.
3. Keep one response sequence. Do not add a second response journey.
4. Use the existing status and receipt state, not a new test-only state store.
5. Acceptance: `pnpm uisg run flow.golden-path` reaches `matched` and records the
   response step.

### P2.3 Link demo actions to effects

**Touch:** `optimize/src/uisg/sync.ts`, `doc/uisg/graph.json`,
`optimize/src/uisg/registry.ts`
**Size:** S

Steps:

1. Link only demo action steps to existing effects:
   `effect.send-response`, `effect.share-recipient`, `effect.publish-public`,
   `effect.delete-note`.
2. Add `effects` edges from step to effect and `guards` edges from step to predicate.
   Reuse `EFFECT_ACTIONS`.
3. Do not annotate all 66 steps. Mark non-demo flows as proposals or partial.
4. Make `uisg check` fail an action without an effect only in `golden-path` and
   `publish-gate`.
5. Acceptance: no demo action lacks an effect.

### P2.4 Add generated-surface selection

**Touch:** `ui/src/components/match/MatchItem.tsx` call site,
`ui/src/components/items/MatchCard.tsx`, `ui/src/dev/bridge.ts`
**Size:** S

Steps:

1. Add one dev flag: `?generated=match-card` or `VITE_UISG_GENERATED_SURFACE=1`.
   Do not add a second resolver.
2. Choose generated `MatchCard` only when the flag is on; otherwise use the hand-built default.
3. Record one action trace with surface id, strategy id, and fallback reason.
4. Acceptance: the default is unchanged; the generated card can render or fall back
   without a code change; the trace says why.

### P2.5 Preserve facts vs constraints (B4)

**Touch:** `core/src/notes/propertyExtractor`, `core/src/extraction`,
`ui/src/components/editor/DescribeItComposer.tsx`,
`ui/src/hooks/useDescribeIt.ts`
**Size:** S

Steps:

1. Keep suggestions as proposals; never apply them silently.
2. Show role (requirement vs fact), confidence, and source span.
3. Let the user edit value and role before applying.
4. Keep AI in propose/explain roles. Deterministic validation and user consent
   authorize the change.
5. Acceptance: the same sentence can produce a fact or a constraint; accepted proposals
   keep confidence/provenance; rejected proposals are not saved.

### P2.6 Ask for missing detail only when it matters (B5)

**Touch:** `ui/src/hooks/useOntologyMatching.ts`,
`ui/src/components/editor/DescribeItComposer.tsx`,
`ui/src/components/match/MatchItem.tsx`
**Size:** S

Steps:

1. Use existing `requiredAttributes`.
2. Reuse `resolvePresentation`/`isHighRiskProperty`; do not add a second policy.
3. Show a missing-detail prompt only when it changes a match or unblocks an action.
4. Allow dismissal; do not block capture or publish.
5. Acceptance: no prompt on a complete note; one prompt when a missing detail drops a
   match below threshold; dismissal does not nag.

## 6. Phase 3 — One resolver order and one runtime boundary

**Exit:** one resolver order is enforced and traced, the runtime boundary is documented,
and generated selection reuses the existing resolver.

### P3.1 Enforce one resolver order

**Touch:** `ui/src/components/StrategyResolver.tsx`,
`ui/src/hooks/useStrategyResolver.tsx`
**Size:** S

Order:

```text
intent -> flow -> surface -> strategy/profile -> generated component
```

Steps:

1. Use the existing resolver. Do not add `PlanProvider` or a second registry.
2. Record one trace with surface id, strategy id, and component id.
3. Fall back immediately when a step returns no result.
4. Acceptance: one trace proves the order; no surface resolves through two registries.

### P3.2 Document the runtime boundary

**Touch:** `doc/uisg/README.md`, `doc/decisions/ADR-040-uisg-runtime.md`
**Size:** S

Steps:

1. State that code is authoritative and the graph is generated.
2. State that `GeneratedSkeleton` is a dev preview, not a product route.
3. State that the generated card is a candidate until evidence promotes it.
4. Acceptance: docs match `uisg check` output and claim no production replacement.

### P3.3 Reuse the resolver for generated selection (C6)

**Touch:** `ui/src/components/StrategyResolver.tsx`,
`ui/src/hooks/useStrategyResolver.tsx`
**Size:** S

Steps:

1. Use the existing resolver for surface variant selection.
2. Do not create a `PlanProvider`.
3. Fall back to the hand-built component when no generated variant is promoted.
4. Acceptance: the existing resolver chooses the component; no second resolver exists;
   fallback is unchanged.

## 7. Phase 4 — Local trust and agent boundary

**Exit:** local storage is encrypted or honestly marked, the agent is loopback-only and
authenticated, MCP tools require approval, plugins are manifest-verified, and the threat model
is a release gate.

Start after the demo is recorded.

**Status (2026-12-02):** Code complete. The verification commands are listed in
`doc/decisions/ADR-040-trust.md`.

### P4.1a Encrypted storage adapter (A4)

**Touch:** `core/src/storage/Storage.ts`, `EnvelopeValidatedStorage`,
`core/src/storage/envelope.ts`, `ui/src/hooks/useLocalForage.ts`
**Size:** M

Steps:

1. Reuse `envelope.ts` AES-GCM/PBKDF2. Do not add a second scheme.
2. Add one encrypted `StorageAdapter`; inject it through `useLocalForage`.
3. Derive a workspace key from a passphrase; persist only the wrapped key and recovery key.
4. Acceptance: new writes are ciphertext; a storage dump has no title or body.

### P4.1b Unlock and migration (A4)

**Touch:** settings `DataTab`/`ImportExportSection`, `core/src/storage/recovery.ts`,
`core/src/storage/autoBackup.ts`
**Size:** M

Steps:

1. Add the unlock gate and auto-lock. Clear keys on lock.
2. Migrate plaintext once: read, encrypt, verify, keep an encrypted backup.
3. Reuse `StorageRecovery` for wrong-passphrase and recovery-key paths.
4. Mark “encrypted” only when a passphrase or recovery key is active.
5. Acceptance: wrong passphrase locks; recovery key loads; failed migration keeps legacy data.

### P4.2 Bind and authenticate the agent (A6)

**Touch:** `agent/src/Server.ts`, `ConfigManager`, `server/Auth.ts`,
`SocketController`, `McpServer`
**Size:** M

Steps:

1. Default host `127.0.0.1`; log the real address.
2. Generate a per-install token or HttpOnly session cookie.
3. Require auth on HTTP API, WebSocket, and MCP routes.
4. Verify `Origin`; reject unknown origins.
5. Add size and rate limits; never log the token.
6. Acceptance: loopback by default; unauthenticated requests fail; allowed origin succeeds.

### P4.3 Route MCP through policy and approval (A7)

**Touch:** `agent/src/server/McpServer.ts`, `McpToolRegistry`,
`agent/src/server/plugins/*`, `ActionApprovalManager`
**Size:** M

Steps:

1. Replace `tool.handler(args)` with `registry.execute(tool, args, context)`.
2. Check guardrail, capability, and effect risk.
3. Consequential tools create an approval request and return a pending id.
4. Wire approval into `SocketController` for expiry, audit, and undo.
5. Reuse the ledger for every decision.
6. Acceptance: `delete_note` cannot run without approval; a direct MCP call cannot bypass
   the registry; denied tools return a typed error.

### P4.4 Require manifest-loaded plugins (A8)

**Touch:** `agent/src/skills/PluginLoader.ts`, `PluginManager.ts`,
`SkillToolAdapter.ts`, `doc/PLUGIN_ARCHITECTURE.md`
**Size:** M

Steps:

1. Replace dynamic `.ts` import with `data/skills/manifest.json`.
2. Verify `sha256`, permissions, and author.
3. Require explicit allowlisting per plugin and capability.
4. Log load and deny events.
5. Acceptance: an unlisted file is ignored; a hash mismatch is rejected; a plugin
   without permissions is denied; a valid manifest plugin loads.

### P4.5 Threat model and release gate (A10)

**Touch:** `doc/decisions/ADR-040-trust.md`, `README.md`
**Size:** S

Steps:

1. Record assets, adversaries, guarantees, and non-guarantees.
2. State: hashed tags are not confidentiality; at-rest encryption does not defend a
   compromised process; a local agent is not automatically safe.
3. Make the threat model a release gate.
4. Update README privacy claims only after the code matches them.
5. Acceptance: ADR reviewed; README claims match tests; the release checklist names the
   proving commands.

## 8. Phase 5 — Evidence and promotion

**Exit:** five human sessions exist, real cases are in the evaluation corpus, promotion
requires hard evidence, and the report separates synthetic from human results.

Run E1/E2 after the demo and alongside Phase 4. Run E3/E4 after Trust.

**Status (2026-12-02):** E3/E4 are code-complete. E1/E2 need five human sessions.

### P5.1 Human sessions (E1)

**Touch:** `doc/evidence/HUMAN-SESSIONS.md`,
`scripts/comprehension-probe.ts`, `scripts/stranger-test.ts`
**Size:** M

Steps:

1. Keep consent, anonymized ids, and “do not demonstrate.”
2. Add the response step.
3. Measure time to first match, comprehension, corrections, response completion,
   and follow-through.
4. Thresholds: 4/5 understand purpose and next action; median first match < 2 minutes;
   60% of matches worth acting on; 4/5 send a response unaided.
5. Report every participant, including failures.
6. Acceptance: five sessions recorded; no synthetic session.

### P5.2 Real evaluation cases (E2)

- Add consented, anonymized needs/offers to the existing corpus.
- Keep `pnpm eval:match --pass-threshold 0.75`.
- Report false positives and false negatives.

### P5.3 Evidence-gated promotion (E3)

- Hard gates: `privacyInvariants`, `planValid`, `actionEffectsValid`,
  `manualA11yReview`.
- No human evidence means `candidate`, not promoted.
- Never promote a variant that reduces privacy, accessibility, or action safety.
- Treat generated-vs-hand-built step/time deltas as warnings, not wins.

**Status (2026-12-02):** Implemented in `optimize/src/uisg/evidenceGate.ts` and
enforced by `decide`, `auto-promote`, and `variants promote`. Tests cover
candidate, rejected, and promotable outcomes.

### P5.4 Honest report (E4)

- Separate generated-preview measurements from user outcomes.
- Keep “no human feedback” until a session exists.
- Do not use graph size, generated count, or test count as success.

**Status (2026-12-02):** `doc/evidence/2026-12-02-status.md` records what was
measured and what was not. It keeps human outcomes unmeasured.

## 9. Phase 6 — Delete duplicate descriptions

**Exit:** one description remains for the promoted surface, one graph source regenerates
from journeys and code, and no duplicate map survives.

### P6.1 Keep one description for the promoted surface

**Touch:** `optimize/uisg.yaml`, `ui/src/tests/generated/*`,
`ui/src/components/match/MatchItem.tsx`
**Size:** S

Steps:

1. Delete the hand-built card only after parity, accessibility, and a human session pass.
2. Delete duplicate YAML surface definitions.
3. Delete orphan generated tests/components.
4. Keep `optimize/uisg.yaml` only as a proposal seed.
5. Acceptance: one description remains; removing the hand-built card does not break the demo.

### P6.2 Retire the duplicate graph source

**Touch:** `optimize/uisg.yaml`, `optimize/src/uisg/sync.ts`,
`doc/uisg/graph.json`, `doc/uisg/README.md`
**Size:** S

Steps:

1. Generate `graph.json` from registered journeys and scanned code.
2. Keep YAML only for proposals, or delete surfaces already generated from code.
3. Delete proposals that can never become code.
4. `uisg check --compile` fails on duplicate IDs and stale artifacts.
5. Acceptance: one command regenerates the graph; editing YAML alone does not change an
   implemented surface.

## 10. Phase 7 — Transport after trust

**Exit:** every transport implements the same share contract; non-public shares are sealed;
Meshtastic cannot silently leak or truncate; private groups enforce membership.

Defer until after Phase 6.

- **F1:** one `canSend`/`sendShare`/`getLimits`/`getCapabilities` contract;
  `DeliveryReceipt`; a fake transport for contract tests.
- **F2:** NIP-44 for chat and recipient shares; public discovery only; no body or selected
  values in public events.
- **F3:** Meshtastic runs `decideShare` before serialization; no private body; explicit
  `oversized` receipt and confirmation.
- **F4:** private-network membership before shares; revocation affects new shares.

Acceptance: every transport passes the same contract; no non-public share is sent unsealed.

**F5 is a non-goal for this plan:** no libp2p bindings, content-addressed note identity,
CRDT sync, or payment/trust transitions. Defer them to a later protocol plan.

## 11. Usability plan

### 11.1 One loop, one screen

A user completes the loop without knowing UISG, the graph, or strategies:

1. Write a need.
2. See a match with a reason and one unmet property.
3. Review exactly what will be shared.
4. Send one response.
5. See the status change and the first receipt.
6. Undo once.

No generated surface, parity route, or graph view appears in this path.

### 11.2 Acceptance

- First useful match in under 2 minutes for 4/5 users.
- 4/5 explain why the match exists and what to do next.
- 4/5 send a response unaided.
- A private note never becomes public without an explicit preview.
- Empty, loading, error, offline, and recovery states each have one clear action.
- Match card, response review, and status are keyboard and screen-reader complete.
- RTL and mobile 390x844 do not hide the action.
- No duplicate status or receipt appears.

### 11.3 Evidence

- Five consenting sessions in `doc/evidence/HUMAN-SESSIONS.md`.
- Record task time, comprehension, corrections, response completion, follow-through.
- Report failures, not only successes.
- Use the same seeded data for the demo video and the sessions.

### 11.4 What not to add

- No onboarding wizard, tour, dashboard, or second UI.
- No new state or notification system.
- No automatic public promotion.
- No new component for a one-off layout.

## 12. Unification plan

### 12.1 One surface ID namespace

- Format: `surface.<component-kebab>`.
- One component name maps to one surface.
- No duplicate component names across graph surfaces.
- `MatchItem` (hand-built) and `MatchCard` (generated) are distinct components.
- One generated artifact per surface.
- The scan excludes framework primitives.

### 12.2 One graph source

- Registered journeys and scanned code are truth.
- `optimize/uisg.yaml` is a proposal seed.
- `pnpm uisg sync --apply` is the only graph generation command.
- `pnpm uisg check --compile` is the only gate.
- The graph has no framework base components and no duplicate route nodes.

### 12.3 One resolver order

```text
intent -> flow -> surface -> strategy/profile -> generated component
```

- Use the existing `StrategyResolver`.
- Fall back immediately.
- Record one trace.
- No second resolver, `PlanProvider`, or `uiPlan` directory.

### 12.4 One generated surface path

- `surface.match-card` -> `ui/src/components/items/MatchCard.tsx`.
- Generated from the existing `item` template.
- Props schema and test live beside the component.
- Hand-built default: `ui/src/components/match/MatchItem.tsx`.
- The generated card stays candidate until evidence.

### 12.5 One deletion gate

Delete only after:

1. parity passes,
2. accessibility passes,
3. a human session passes,
4. the generated surface is promoted.

Until then, keep both cards and report the duplicate honestly.

## 13. Screenshots and video

Use existing tools. Do not add a recorder.

- Screenshots: `pnpm screenshots` for showcase scenes.
- Parity screenshot: `/?uisg=1&parity=1`.
- Video: existing `simulator/src/movie_maker.ts` / `recording_manager.ts`.
- Skeleton preview: `/?uisg=1&flow=golden-path`.

Shot list:

1. Need note with an explained match.
2. Response review and one response.
3. `matched` status and receipt timeline.
4. Generated vs hand-built parity.
5. Graph counts and `CHECK OK`.

Recording rules:

- One 60-90 second clip.
- Dark theme, 1440x900.
- Seeded demo notes.
- One worker.
- No console errors, no developer tools, no hidden steps.
- Same data for video and screenshots.

## 14. Verification

Phase 1 only:

```text
pnpm uisg scan
pnpm uisg sync
pnpm uisg sync --apply
pnpm uisg check --compile
pnpm uisg run flow.golden-path
pnpm --filter @notention/ui typecheck
pnpm --filter @notention/ui exec vitest run src/tests/generated/MatchCard.test.tsx
pnpm --filter @notention/ui exec playwright test --config test/playwright.config.ts --project=journeys journeys/golden-path.spec.ts -g "generated match card"
pnpm verify
```

Expected:

- `uisg check --compile`: `CHECK OK`.
- Generated MatchCard test: 9/9.
- Golden-path parity: pass, 0 serious/critical axe.
- `pnpm verify`: only the 2 pre-existing seeded-regression failures remain until fixed.

Phase 4 (trust):

```text
pnpm --filter @notention/core exec vitest run src/storage/workspaceEncryption.test.ts
pnpm --filter @notention/agent exec vitest run src/tests/server/Auth.test.ts
pnpm --filter @notention/agent exec vitest run src/tests/server/McpApproval.test.ts
pnpm --filter @notention/agent exec vitest run src/tests/skills/PluginLoader.test.ts
pnpm --filter @notention/core build
pnpm --filter @notention/ui typecheck
```

Expected:

- Workspace encryption tests prove a dump has no title or body, wrong-passphrase lock,
  recovery-key unlock, and failed-migration restore.
- Agent auth tests prove unauthenticated and unknown-origin requests fail.
- Approval tests prove `delete_note` cannot run without an approved request id.
- Plugin tests prove unlisted, mismatched, and permissionless plugins are denied.

Do not run full `pnpm verify` as a progress loop.

## 15. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Scan prune removes a real surface | Missing graph node | Test include/exclude list; use product component names |
| Sync apply deletes a YAML proposal | Lost planned surface | Remove only `implemented` stale nodes |
| Two cards drift | Parity lies | One generated card; delete orphan; parity journey |
| Generated card promoted early | Default UI changes | Keep candidate; require evidence |
| Demo flaky due to relay | Bad recording | Local relay, seeded notes, one worker |
| Human sessions delayed | Unified gate blocks | Demo gate closes first; sessions after demo |
| Encryption migration loses data | Data loss | Encrypted backup and round-trip verify |
| Resolver order changes behavior | Fallback breaks | One trace before changing order |

## 16. Success criteria

### Gate 1 — Demo-complete

- One loop runs from a clean profile.
- One generated card is at parity with the hand-built card.
- 0 serious or critical axe findings.
- The generated card is not the default.
- The graph is pruned; `uisg check --compile` is green.
- DEMO-4 runs.
- A 60-90 second video and four screenshots exist.

### Gate 2 — Trust-complete

Code-level exit met on 2026-12-02. The proving commands are in
`doc/decisions/ADR-040-trust.md`.

- No plaintext private body or selected field leaves the device.
- Local storage is encrypted or honestly marked not encrypted.
- The agent is loopback-only and authenticated.
- MCP tools require approval.
- Plugins are manifest-listed and hash-verified.
- The threat model is reviewed and the README matches tests.

### Gate 3 — Unified

- One surface description remains for the promoted surface.
- One graph source generates from journeys and code.
- One resolver order is enforced and traced.
- One evidence gate controls promotion.
- No fifth UI system, duplicate registry, or second check script exists.

### Gate 4 — Release-ready

- Real users complete the loop.
- Evidence includes failures.
- Deletion is complete only after evidence.
- The transport contract is shared.

## 17. Non-goals

- A full AI-generated production UI.
- A general-purpose UI interpreter or remote code execution.
- Replacing every hand-built component.
- Full CRDT, libp2p, or content-addressed notes in this plan.
- Maximizing graph size, generated count, or test count.
- Treating hashed tags as confidentiality.
- Treating a local agent as safe because it is local.
- Rewriting the UI while TODO38/39 remains in flight.
- Blocking the demo on encryption, agent auth, or full unification.
- Calling a test-only fixture a working demo.
- Adding a new demo harness, dashboard, agent runner, UI plan, or renderer.

## 18. Work order checklist

### Phase 1
- [x] P1.1 Prune the surface scan.
- [x] P1.2 Remove the duplicate match-card artifact.
- [x] P1.3 Apply graph cleanup; regenerate skeleton and README counts.
- [x] P1.4 Run `pnpm uisg run flow.golden-path`.
- [x] P1.5 Record the video and screenshots.
- [x] P1.6 Update progress and close DEMO-4.

### Phase 2
- [x] P2.1 Convert registered demo steps to graph steps.
- [x] P2.2 Add the response step to `golden-path`.
- [x] P2.3 Link demo actions to effects.
- [x] P2.4 Add generated-surface selection and trace.
- [x] P2.5 Preserve facts vs constraints.
- [x] P2.6 Ask for missing detail only when it matters.

### Phase 3
- [x] P3.1 Enforce and trace one resolver order.
- [x] P3.2 Write the runtime boundary.
- [x] P3.3 Reuse the resolver for generated selection.

### Phase 4
- [x] P4.1a Add the encrypted storage adapter.
- [x] P4.1b Add unlock and migration.
- [x] P4.2 Bind and authenticate the agent.
- [x] P4.3 Route MCP through policy and approval.
- [x] P4.4 Require manifest-loaded plugins.
- [x] P4.5 Write the threat model and release gate.

### Phase 5
- [ ] P5.1 Run five human sessions.
- [ ] P5.2 Add real evaluation cases.
- [x] P5.3 Gate promotion on evidence (code complete).
- [x] P5.4 Report honestly (2026-12-02 status report).

### Phase 5.5 — Pipeline hardening (2026-12-02)
- [x] P5.5.1 Fix variant sync: `syncVariants()` now propagates promoted status from variants.json → graph.json (14 variants updated).
- [x] P5.5.2 Regenerate stale skeleton artifact (`ui/src/dev/GeneratedSkeleton.tsx`).
- [x] P5.5.3 `pnpm uisg check --compile` passes (all gates green).

### Phase 6
- [ ] P6.1 Keep one description for the promoted surface.
- [ ] P6.2 Retire the duplicate graph source (variant.* surfaces vs surface.variants).

### Phase 7
- [ ] F1 Transport contract.
- [ ] F2 Nostr sharing and chat.
- [ ] F3 Meshtastic safety.
- [ ] F4 Private recipient groups.
- [ ] F5 Defer deeper protocol work.

## 19. Immediate next actions
Phase 1–4 complete. Phase 5 evidence gate and report are code-complete; P5.1/P5.2 need people.
Pipeline hardening (P5.5) complete: variant sync fixed, skeleton regenerated, all gates green.

1. Phase 5, P5.1: run five human sessions on the recorded loop. Do not substitute
   synthetic journeys.
2. Phase 5, P5.2: add consented, anonymized needs and offers to the existing corpus.
3. Phase 6, P6.1/P6.2: blocked until P5.1/P5.2 produce human evidence. Then keep one
   description for the promoted surface and retire the duplicate graph source
   (variant.* surface nodes vs surface.variants property).
4. Keep `pnpm uisg check --compile` green and do not promote the generated card without
   human evidence.
5. Do not pass an evidence file with `evidenceClass: "human"` unless a real session
   exists. The gate cannot detect a fabricated session.

Known blockers: P5.1 needs five human sessions; P5.2 needs their consented cases. Phase 6
and Phase 7 stay blocked until Trust and Evidence pass. The demo video is not a blocker.

## 20. Current status (2026-12-03)
- **Gates**: Gate 1 (Demo) ✓, Gate 2 (Trust) code-complete, Gate 3 (Unified) blocked, Gate 4 (Release) blocked
- **All automated checks pass**: `pnpm uisg check --compile` ✓, `pnpm test` ✓ (1124 core + 265 optimize tests)
- **Phase 1–4**: 100% complete
- **Phase 5**: P5.3/P5.4 code-complete; P5.1/P5.2 blocked on human sessions (5 sessions + consented cases)
- **Phase 5.5**: 100% complete (variant sync, skeleton, all gates green)
- **Phase 6**: Blocked on Phase 5 human evidence. Task: remove duplicate `variant.*` nodes and `variantOf` edges from graph.json; keep only `surface.variants` property as single source of truth.
- **Phase 7**: Blocked on Phase 6. Transport contract, Nostr, Meshtastic, private groups deferred.
- **Graph duplicate count**: 24 `variant.*` surface nodes + 8 `variantOf` edges (mobile-property-editor, mobile-arrange-menu, mobile-context-rail, mobile-map, mobile-header, settings-directory, help-system, describe-it-promo, empty-state-actionable). All variant data also exists in `surface.variants` and `variants.json`.
- **Ready to resume**: When 5 human sessions complete, run `syncVariants()` to finalize promoted variants, then execute Phase 6 cleanup (remove `variant.*` nodes/edges), then Phase 7 transport contract.
