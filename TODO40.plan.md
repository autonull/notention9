# TODO40.plan — Working demo first, reusing existing systems

*Created: 2026-12-01*
*Basis: `06e74fad` (`feat(ui): typed errors, live regions, RTL flip`)*
*Supersedes: `TODO40.md` (assessment)*
*Companion plans: `TODO38.md`, `TODO39.md` (UI/UX/DX polish; not duplicated here)*

---

## 0. Decision

TODO40 is directionally correct. The repository already has the semantic core, a working
React application, matching explanations, a strategy system, and a UISG design/test layer.
It does **not** have one integrated runtime from intent to permitted action.

**The primary objective is a working, demonstrable loop.** Trust and unification are not
the deliverable; they are what make the demo safe and repeatable. Do not block the local
demo on a complete architecture rewrite.

This plan does four things, in order:

1. **Make one local loop demonstrable.** Express a need, confirm structure, find a local
   match, understand it, respond, and see the status change. Reuse the existing
   `golden-path` UISG journey, `ui/test/showcase` seeds, and the existing Simulator.
2. **Make sharing trustworthy.** Fix the transmission gate, seal non-public shares, and
   remove implicit public promotion before any remote demo.
3. **Make one generated surface real.** Use the existing UISG `Composition`/`item`
   template and `codegen`; do not add a runtime UI plan or renderer.
4. **Converge the UI systems.** Use the existing registries, one resolver order, and a
   deletion phase after the demo works.

The rest of TODO40 is correct but deferred: local encryption, agent hardening, evidence,
and transport expansion follow the demo and the trust gate.

**Reuse mandate:** the repository already has a Simulator, `MovieMaker`, `RecordingManager`,
`BrowserManager`, UISG journeys, showcase scenes, and UISG code generation. Do not build a
second demo harness, recorder, simulated agent runner, UI plan, or component registry.

**Do not start with a UI rewrite, a new AI UI generator, a decentralized economy, or a
full unification refactor.**

---

## Progress log (2026-12-02)

| Item | Status | Evidence |
|---|---|---|
| **P0.1** Baseline | Done, baseline is red | `doc/evidence/baseline-2026-12-01.txt`: `pnpm verify` fails at the 2 pre-existing `optimize/src/uisg/uisg.test.ts` seeded-regression tests; `pnpm uisg check --compile` passes; `pnpm check:ui` not run. |
| **P0.2** Red privacy tests | Done for A1/A2 scope | `ui/src/tests/utils/networkGate.test.ts`, `core/src/tests/privacy/sharePrivacy.test.ts`: fetch cannot transmit, scope must match, denial does not mutate privacy, private Nostr body absent, Meshtastic private send blocked. |
| **P0.3** ADR skeleton | Done | `doc/decisions/ADR-040-trust-loop-ui-plan.md` |
| **A1** Gate contract | Done | `core/src/network/share.ts`, `core/src/network/networkGate.ts`; `canTransmit` and privacy mutation removed; `network:transmit` added. |
| **A2** Disclosure preview | Done | `ui/src/components/modals/ShareReviewModal.tsx` replaces `PrivacyConfirmModal`; `useEditorPublishing` reviews `buildDisclosure` and promotes privacy only after a successful public publish. |
| **A3** Seal non-public shares | **Done** | `core/src/network/shareSeal.ts`: NIP-44 recipient payload, discovery hash, expiry; `openShare` rejects wrong recipient and expired envelopes. No semantic values in `t`/`property` tags for sealed shares. |
| **B1** Loop protocol | **Done** | `projectMatchState`; `core/src/tests/matchProjection.compat.test.ts` proves `commitmentLifecycle` agrees with `deriveChainState` for every demo transition. |
| **A5** Gate every transport | **Done** | `NetworkRegistry.publish` is the only entry point; providers expose `canSend`/`sendShare` and return `DeliveryReceipt`; Nostr queues failed deliveries in the existing `Outbox`; Meshtastic rejects oversized shares. |
| **A9** Privacy invariants | **Done** | `core/src/tests/privacy/privacyInvariants.test.ts` checks recipient and discovery shares for nostr and meshtastic: no body, title, or selected value; `decideShare` does not mutate. `pnpm test:privacy` adds `scripts/privacy-leak-check.ts`. |
| **C0–C5** | **Done** | `ui/src/components/items/MatchCard.tsx` is generated from `surface.match-card` with the existing `item` template. `validateAgainstRegistry` rejects duplicate IDs, duplicate component names, and unknown components; `uisg check --compile` runs it and validates registered compositions. |
| **D1** | **Done** | `syncGraphWithCode` links ready journeys, scanned surfaces, seams, and strategies; `sync --apply` mutates one graph and regenerates README counts. `graph truth` and `README counts` are now gates in `uisg check`. |
| **D2** | **Done** | `golden-path` has the response step (`Respond` -> `note.status` `matched` -> `response-sent`). Demo actions link to `effect.send-response` and `effect.publish-public`; `uisg run flow.golden-path` passes. |
| **D3** | **Done** | `EFFECT_ACTIONS` maps graph effects to `ActionKind`; `validateAgainstRegistry` fails an effect with no runtime definition; consequential effects require approval through the existing policy. |
| **D5** | **Done** | `uisg check` now fails on missing ready journeys, scanned surfaces, stale generated artifacts, invalid compositions, stale skeleton, and stale README counts. |
| **D4, DEMO-4** | **Done (recorded)** | `?generated=match-card` selects the generated card through the strategy resolver and records the choice. DEMO-4 runs; `doc/evidence/demo-2026-12-02/demo-2026-12-02.mp4` is the 65-second recording with four screenshots. |
| **A4, A6–A10, E, F** | Not started | See section 14. |
| **DEMO-1** | **Done (local)** | `ui/test/journeys/golden-path.spec.ts` "respond to a match" runs in Playwright: need → match → response → status `matched` and a `respond` timeline entry. |
| **DEMO-2** | **Done (two profiles)** | `simulator/src/scenarios/SealedRemote.test.ts` runs two isolated simulator profiles against the existing relay. The raw event lacks the body sentinel; the recipient opens the sealed response. This uses agent profiles rather than BrowserManager contexts; the exit criteria hold. |
| **B2-local** | **Done (local)** | `createResponseNote` + `respond` receipt + `matched` projection; response toast offers View response and Undo. Undo appends `withdraw`, restores the previous status, and keeps the note. |
| **B2-remote** | **Done** | `useRespondToMatch` builds a recipient `ShareRequest`, reviews a sealed disclosure, publishes through `networkRegistry`, and records the receipt event id. `matchResponseShare` proves the body is NIP-44 sealed and the capability grant is omitted. Failure keeps the response draft; success offers View response. |
| **DEMO-3** | **Done (candidate, unpromoted)** | `ui/src/components/items/MatchCard.tsx`; `GeneratedSurfaceGallery` parity route; `golden-path.spec.ts` "generated match card keeps parity with the hand-built card" checks title, score, badges, unmet property, action, and 0 serious/critical axe. Hand-built `MatchItem` remains the default. |
| **B3** | **Done** | `core/src/tests/matching/matchSnapshots.test.ts` locks summary and breakdown for exact, fuzzy, range, conflict, and missing results. `MatchItem` shows the summary; the correction badge records `match_correction`. |
| **B6-local** | **Done (local)** | `NoteContextRail` shows status and receipt timeline; each match offers accept, decline, complete, or withdraw. Actions append one receipt, project through `deriveNoteMatchStates`, transition `commitmentLifecycle`, and log the decision. `golden-path` covers all four actions; accept/complete survive reload. |
| **B7** | **Done (existing)** | `pnpm loop latency` reads the journal; scripted fixture events exist. |
| **M0** | **Done** | Baseline recorded; tests green for A1/A2; ADR accepted. |
| **M1** DEMO-1 local loop | **Done (local)** | Golden-path journey runs need → explained match → response → `matched` status with a receipt timeline. Absorbed into DEMO-1 row above. |

**Current reality check:** the gate no longer promotes privacy implicitly. Sealed
recipient shares carry a NIP-44 payload, discovery shares publish only a hash,
every demo transition has a matching local status, and every transport is gated.
DEMO-1 now runs locally: a need becomes an explained match, a response, a
`matched` status with a receipt timeline, and an undo that withdraws the response
and restores the previous status. Recipient addressing in the UI is still missing
(B2-remote), and follow-through actions are not wired.

---

## 1. Verified baseline

### 1.1 What is already true

| Area | Current fact | Evidence |
|---|---|---|
| Semantic core | Notes, properties, ontology, extraction, matching, lifecycle | `core/src/notes`, `core/src/ontology`, `core/src/matching` |
| Strategy system | A unified `StrategySystem` exists and is used by the React app | `core/src/ui/StrategySystem.ts`; `ui/src/hooks/useStrategyResolver.tsx` |
| Matching detail | Results already carry matches, conflicts, missing properties, and reasons | `core/src/matching/MatchingService.ts:111`; `core/src/matching/types.ts` |
| UISG design layer | Graph validation, skeleton generation, matrix, decisions, codegen | `optimize/src/uisg`; `doc/uisg` |
| UISG actual coverage | Generated preview is dev-only; it is not a product route | `ui/src/dev/GeneratedSkeleton.tsx`; `doc/uisg/analysis-2026-11-24.md` |
| Encryption primitives | AES-GCM envelope and encrypted backups already exist | `core/src/storage/envelope.ts:94-110`; `core/src/export/backupEncryption.ts` |
| Action approval | An approval manager exists, with expiry and undo metadata | `core/src/security/ActionApprovalManager.ts` |
| Simulator | Multi-agent scenarios, browser contexts, dashboard, movie recording | `simulator/src/scenario.ts`, `browser_manager.ts`, `movie_maker.ts` |
| Match protocol | Receipts, chain state, TTL, accept/withdraw/complete | `core/src/matching/matchProtocol.ts` |
| Delivery | Outbox with retry/backoff and target relays | `core/src/network/nostr/Outbox.ts` |
| Disclosure policy | Silent/suggest/clarify/block and high-risk keys | `core/src/policy/presentation.ts` |
| Recovery | Storage recovery and encrypted auto-backup | `core/src/storage/recovery.ts`; `core/src/storage/autoBackup.ts` |
| Loop evidence | Comprehension probe and human-session runbook already exist | `doc/evidence/HUMAN-SESSIONS.md`; `scripts/comprehension-probe.ts` |
| TODO38/39 | UI quality, a11y, typed errors, palette, RTL, and R1–R3 improvements are largely done or in progress | `TODO38.md`, `TODO39.md` |

### 1.2 Corrections to TODO40

These are the facts that change the plan. Treat them as code-review findings, not
universal runtime claims.

| TODO40 statement | Verified code fact | Plan consequence |
|---|---|---|
| The network gate checks `network:transmit`. | It checks `network:fetch` (`core/src/network/networkGate.ts:43`). The comment above says `transmit`. | **A1** must fix the capability and add a negative test. |
| Confirmation can share a private note without making it public. | Confirmation asks to “make it public” and mutates `note.privacy = 'public'` (`core/src/network/networkGate.ts:55-64`). The UI pre-converts the note to public and passes an always-true prompt (`ui/src/hooks/useEditorPublishing.ts:113-118`). | **A1/A2/B2** must replace promotion with an explicit share intent. |
| Private publication hashes semantic tags but publishes the body. | Confirmed: `prepareEventPayload` always puts `note.content` in `content` (`core/src/network/nostr/nostr.ts:331`); `getPrivacyTags` hashes only tag values (`core/src/network/nostr/privacy.ts:19-21`). | **A3** must seal the body and selected fields; hashing is not confidentiality. |
| Local storage is not encrypted at rest by default. | Confirmed: `useLocalForage` writes plain values through `localforage` (`ui/src/hooks/useLocalForage.ts:28,73`); README states this (`README.md:177`). | **A4** must ship an encrypted adapter, migration, unlock, and recovery. |
| The agent service binds locally. | `app.listen(port)` has no host (`agent/src/Server.ts:67`); the log says `localhost`. The WebSocket has no auth (`agent/src/Server.ts:104`); MCP SSE has no auth (`agent/src/server/McpServer.ts:54-73`). | **A6** must bind loopback by default and authenticate HTTP, WS, and MCP. |
| MCP tools use the guardrail. | `McpToolRegistry.execute` checks the guardrail (`agent/src/server/McpToolRegistry.ts:43-49`), but `McpServer` registers `tool.handler` directly (`agent/src/server/McpServer.ts:38-47`). The guardrail is bypassed. | **A7** must route MCP calls through `execute` and approval. |
| Plugins are scoped. | `PluginLoader` dynamically imports `.ts`/`.js` from a data directory (`agent/src/skills/PluginLoader.ts:36`). | **A8** must require a manifest, hash, and explicit consent. |
| Meshtastic respects the gate. | `MeshtasticNetworkProvider.sendNote` has no gate and silently truncates content (`core/src/network/meshtastic/MeshtasticNetworkProvider.ts:91-104,123-133`). | **A5/F3** must gate every provider and make truncation explicit. |
| UISG is stale because code wins. | Correct in principle, but `uisg check` hides missing coverage: `uisg sync` currently reports 89 info proposals (49 missing surfaces, 5 missing journeys, 5 seams, 7 strategies), while `check` only fails on non-info proposals (`optimize/src/uisg/cli.ts:1386`). The graph has 141 nodes / 129 edges and 18 flows; it has no capability or effect nodes; `doc/uisg/README.md:87-91` claims 142 nodes and six linked journeys. `flow.publish-gate` and `flow.golden-path` are registered (`optimize/src/journeys.ts:68,169,200-202`) but absent from the graph. | **D1/D2** must make coverage a failing gate, not an info message. |
| Generated artifacts are gated. | Generated tests exist without graph surfaces (for example `ui/src/tests/generated/PublishReady.test.tsx:1`), because parity checks only loop graph surfaces (`optimize/src/uisg/cli.ts:1402-1407`). | **D5** must fail on orphan generated artifacts. |
| The generated preview path is `ui/src/dev/uisg/GeneratedSkeleton.tsx`. | The actual path is `ui/src/dev/GeneratedSkeleton.tsx`. | Update docs and checks to the real path. |
| Matching is not explainable. | It already has reasons, conflicts, and missing properties; the UI hides details behind a closed disclosure (`ui/src/components/match/MatchItem.tsx:59`). | **B3** extends assumptions and shows a summary by default; it does not replace the engine. |
| Respond completes the loop. | “Respond” only creates a local draft note with `inResponseTo` (`ui/src/components/editor/EditorManager.tsx:157-168`). It does not deliver or transition status. | **B2/B6** must wire the existing `matchProtocol` receipts and state. |
| The loop needs a new state machine. | `core/src/matching/matchProtocol.ts` already has `MatchState`, `MatchAction`, receipts, chains, TTL, accept/withdraw/complete/cancel; no UI uses it. | **B1/B2/B6** must reuse it, not add a second state machine. |
| Delivery has no support. | `core/src/network/nostr/Outbox.ts` already retries with backoff and target relays. | **A3/A5/B2** must enqueue through it. |
| Disclosure policy is missing. | `core/src/policy/presentation.ts` already resolves silent/suggest/clarify/block and high-risk keys. | **B5** must reuse it. |
| Recovery/backup is missing. | `StorageRecovery` and `autoBackup` already exist. | **A4** must reuse them. |
| Chat is NIP-44. | Chat encrypts and decrypts with NIP-04 (`ui/src/hooks/useChat.ts:2,49`; `ui/src/components/chat/ChatWindow.tsx:69`), while Help claims NIP-44 (`core/src/help/topics/encrypted-chat.json:5,13-14`). | **F2** must standardize or correct the claim. |

### 1.3 What this plan does not assume

- `pnpm verify` was not re-run for this review. Phase 0 must establish the baseline.
- The UISG graph is a planning artifact. It is not authoritative over application code.
- A generated component is not a UX improvement until users demonstrate it.
- Encrypted tags are not confidential body content.
- A local agent is not safe merely because it runs on the same machine.
- A working demo is not a release. It is the first proof that the product can be shown.

---

## 2. Target architecture (delta only)

```
Human intent
  └─ note text + title + tags
       ├─ extraction → facts / constraints / confidence / provenance
       ├─ matching → matches / conflicts / missing / assumptions / score breakdown
       └─ UISG flow → intent → capability → step → surface → effect
            └─ UISG Composition → primitives / slots / conditions
                 └─ existing codegen + templates → generated React component
                      └─ StrategyResolver → profile / variant / fallback
                           └─ SharePolicy → disclosure → seal → transport → receipt
                                └─ note status transition + audit + undo
```

The new pieces are deliberately small:

- **`ShareRequest` / `ShareDecision`** replace implicit “publish” behavior.
- **`EncryptedKeyValueAdapter`** wraps existing storage.
- **UISG `Composition`** is the existing serializable plan format. Reuse it; do not add
  a second `UIPlan` type or runtime renderer.
- **UISG coverage checks** compare the graph with registered journeys and scanned code.
- **One loop** uses existing `Note`, `MatchingService`, `createResponseNote`, and
  `commitmentLifecycle` rather than a new workflow engine.
- **The Simulator** is the existing multi-agent demo system: `ScenarioRunner`, `Agent`,
  `BrowserManager`, `MovieMaker`, `RecordingManager`, and `DashboardManager`.

### 2.1 Demo tracks — the primary gate

Every milestone must produce a working demo, not only passing tests.

| Demo | User-visible result | Existing systems to reuse | Demo gate |
|---|---|---|---|
| **DEMO-1 — Local loop** | A need becomes an explained match and a response with a status change, all on one device | `optimize/src/journeys.ts` `golden-path`; `ui/test/optimize`; `ui/test/showcase`; Simulator `GoldenPathScenario`; `BrowserManager` + `RecordingManager` | Clean profile; no network; one take; under 5 minutes |
| **DEMO-2 — Sealed remote loop** | Two profiles match and exchange a response without publishing the body | Simulator `gig-economy` or `--generate`; `BrowserManager` contexts; existing relay; `RecordingManager` | Two profiles; no plaintext body; recipient can decrypt |
| **DEMO-3 — Generated surface** | One match card generated from the existing UISG `item` template matches the hand-built card | `uisg generate --target=react`; `templates/item.ts`; `ui/test/optimize`; `uisg matrix` | Side-by-side parity; 0 axe; no promotion |
| **DEMO-4 — UISG flow** | The same loop is a registered UISG flow and runs as a journey | `uisg skeleton`; `uisg run flow.golden-path`; `uisg matrix`; `uisg check --compile` | Flow exists and runs; check green |

DEMO-1 is the first deliverable. It uses the current application, current components, and
existing UISG journey harness. It does not wait for encryption, agent auth, or a new UI.

**Reuse map:**

| Need | Existing system | Do not build |
|---|---|---|
| Multi-agent interaction | `simulator/src/scenario.ts` `ScenarioRunner`, `simulator/src/agent.ts` `Agent` | A second agent runner |
| Isolated browser sessions | `simulator/src/browser_manager.ts` `BrowserManager` | A new browser/context manager |
| Video recording | `simulator/src/movie_maker.ts` `MovieMaker`, `recording_manager.ts` `RecordingManager`; `pnpm screenshots` for showcase captures | A new recorder or screenshot pipeline |
| Live dashboard | `simulator/src/dashboard_manager.ts`, `MovieServer` | A new dashboard |
| Product UI flow | `optimize/src/journeys.ts`, `ui/test/optimize`, `ui/test/showcase` | A new Playwright harness or demo scene |
| Generated surface | `optimize/src/uisg/templates/item.ts`, `codegen.ts`, `uisg generate` | A new UI plan or renderer |
| Loop transition | `core/src/matching/matchProtocol.ts` receipts/chain; `commitmentLifecycle` projection | A second state machine or response model |
| Delivery/retry | `core/src/network/nostr/Outbox.ts` | A new outbox or retry queue |
| Disclosure policy | `core/src/policy/presentation.ts` `resolvePresentation` | A second disclosure policy |
| Recovery/backup | `core/src/storage/recovery.ts` `StorageRecovery`; `autoBackup.ts`; `backupEncryption.ts` | A new recovery or backup scheduler |
| Audit | `core/src/telemetry/ledger.ts` | A second audit log |
| Evidence | `optimize/src/uisg/matrix.ts`, `decide.ts`, `doc/uisg/*` | A second matrix or decision tool |

**Demo rules:**

- Use the production build or the local-first dev server, not a mock UI.
- Seed only through the normal note store or an existing committed scene.
- Do not hide steps, mock results, or claim a human outcome from automation.
- Record with the existing `MovieMaker`/`RecordingManager` or a local screen capture.
- A demo that requires developer tools is not a demo; it is a diagnostic.
- Do not create `scripts/demo-loop.ts` or `pnpm demo:loop`; use the Simulator and the
  existing UISG journey.

---

## 3. Phase 0 — establish the baseline

### P0.1 Record the baseline

**Touch:** `doc/evidence/baseline-2026-12-01.txt` (new)
**Size:** S

Run and record:

```bash
pnpm verify
pnpm check:ui
pnpm uisg check --compile
```

Record failures as failures. Do not start a trust rewrite on top of an unknown baseline.

### P0.2 Add the red privacy tests

**Touch:** `core/src/tests/privacy/*.test.ts` (new),
`ui/src/tests/utils/networkGate.test.ts`
**Size:** S

Add failing tests for:

- `network:fetch` authorizing transmission;
- the gate mutating `note.privacy`;
- a private body appearing in a signed event;
- a Meshtastic private send without a gate.

These tests define the contract before the implementation changes.

### P0.3 Write the decision record skeleton

**Touch:** `doc/decisions/ADR-040-trust-loop-ui-plan.md` (new)
**Size:** S

Record the decisions this plan depends on: no fifth UI system, existing UISG
composition and codegen, release gates for privacy and action safety, and the first
generated surface.

Acceptance for Phase 0:

- The baseline is recorded with commands and results.
- At least four privacy tests fail for the expected reasons.
- The ADR skeleton names the owners of each workstream.
- DEMO-1 can start after P0.1; P0.2/P0.3 may run in parallel with it.

---

## 4. Workstream A — Trust gate

**Exit criteria:** no private body or selected private field leaves the device in plaintext;
no path promotes privacy implicitly; every transport is gated; local data is encrypted at
rest; the local agent is loopback-only and authenticated; plugins are not arbitrary code.
A1–A3/A5 are required before DEMO-2; A4/A6–A8 are required before external release.

### A1. Replace the gate contract

**Touch:** `core/src/network/networkGate.ts`, `core/src/network/share.ts` (new),
`core/src/security/CapabilityManager.ts`, `ui/src/tests/utils/networkGate.test.ts`,
`core/src/network/nostr/publish.test.ts`
**Size:** M

Steps:

1. Add `network:transmit` to `CapabilityType` and `ActionKind`. Keep `network:fetch`
   for reads only.
2. Introduce a serializable `ShareRequest`:
   - `noteId`, `audience` (`public` | `recipient` | `network`), `purpose`, `fields`,
     `transport`, `expiresAt`.
3. Replace `canTransmit(note, destination, promptUser)` with
   `decideShare(request): ShareDecision`, returning `allowed`, `reason`,
   `disclosure`, `requiresConfirmation`.
4. Remove all mutation of `note.privacy` from the gate. A public share is an explicit
   audience, not a side effect. If the user chooses “publish public”, change privacy only
   after a successful publish, with a separate audited operation.
5. Require `network:transmit` for non-public shares; `network:fetch` must never authorize
   transmission. Scope matching must cover transport and recipient.
6. Default to deny when the policy cannot be evaluated.

Acceptance:

- New tests fail on the old code, then pass:
  - `network:fetch` does not authorize a private share.
  - `network:transmit` authorizes only the matching audience/scope.
  - A denied share leaves `note.privacy` unchanged.
  - A public share still requires an explicit public audience.
- Update `ui/src/tests/utils/networkGate.test.ts:45-61`, which currently asserts
  “make note public” behavior.

### A2. Build a disclosure preview

**Touch:** `core/src/network/share.ts`, `ui/src/components/modals/PrivacyConfirmModal.tsx`
(rename to `ShareReviewModal.tsx`), `ui/src/hooks/useEditorPublishing.ts`
**Size:** M

Steps:

1. Add `buildDisclosure(note, request)` returning:
   - exact body text or `body: null` when sealed;
   - exact properties/tags included;
   - omitted fields;
   - audience and expiry;
   - `envelope: 'public' | 'sealed'`;
   - content hash.
2. Replace the current modal preview, which constructs a public event with the body
   (`ui/src/components/modals/PrivacyConfirmModal.tsx:35-40`), with the real disclosure.
3. Show “what leaves this device” for public shares, “encrypted to N recipients” for
   recipient shares, and “body not sent” for discovery-only shares.
4. Remove the always-true prompt at `ui/src/hooks/useEditorPublishing.ts:118`. The
   confirmation must be the disclosure review, not a boolean bypass.
5. Never show a raw public event for a private share.

Acceptance:

- A private note preview contains no body and no selected property values.
- A public preview lists exactly what will be public.
- Cancel leaves privacy and content unchanged.
- Snapshot test for three audiences.

### A3. Seal non-public shares

**Touch:** `core/src/network/shareSeal.ts` (new), `core/src/network/nostr/nostr.ts`,
`core/src/network/nostr/privacy.ts`, `core/src/network/nostr/Outbox.ts`,
`core/src/utils/piiRedaction.ts`, `core/src/network/nostr/NostrNetworkProvider.ts`
**Size:** L

Steps:

1. Define a `ShareEnvelope` with `version`, `hash`, `audience`, `expiresAt`, `cipher`,
   `payloadKind`.
2. Implement `sealShare` / `openShare` with WebCrypto AES-GCM for local/network use and
   NIP-44 for recipient Nostr messages. Use the existing `nostr-tools` dependency; do not
   add a crypto library.
3. Public share: keep body in `content` only when the audience is explicitly public.
4. Recipient share: put the encrypted body and selected properties in `content`; expose
   only a `p` tag, a content hash, and an expiry. Do not expose semantic values in `t` or
   `property` tags.
5. Discovery/private share: publish only a hash and the minimum routing tags. Do not put
   the body in `content`.
6. Reuse `redactPIIForTransport` (`core/src/utils/piiRedaction.ts:155`) for public
   previews and transport redaction; do not add a second redactor.
7. Pass `ShareRequest` through `publishNoteToNostr`; remove the path that accepts a
   `privacyMode` but always publishes `note.content` (`core/src/network/nostr/nostr.ts:331`).
8. Enqueue failed/offline sends through the existing `Outbox`
   (`core/src/network/nostr/Outbox.ts`) with retry/backoff; do not add a new delivery queue.
9. Add tests that parse the signed event and assert absence of body and property values
   for non-public audiences.

Acceptance:

- Wrong recipient key cannot open the envelope.
- Expired envelope is rejected.
- A private share signed event contains no note body, title, or selected values.
- Public share still indexes public tags by design.

### A4. Encrypt local data at rest

**Touch:** `core/src/storage/EncryptedKeyValueAdapter.ts` (new),
`core/src/storage/Storage.ts`, `core/src/storage/recovery.ts`,
`core/src/storage/autoBackup.ts`, `ui/src/hooks/useLocalForage.ts`,
`ui/src/components/settings/DataTab.tsx`, `ui/src/components/settings/ImportExportSection.tsx`
**Size:** L

Steps:

1. Add an adapter that encrypts each stored value with a workspace key. Use the existing
   AES-GCM/PBKDF2 primitives (`core/src/storage/envelope.ts`), not a second scheme.
   `EnvelopeValidatedStorage` already exists (`core/src/storage/envelopeStorage.ts:247`)
   but is not wired into note persistence; reuse or extract it rather than starting over.
2. Derive the workspace key from a user passphrase; persist only a wrapped key plus a
   recovery key. Do not store the raw key beside the ciphertext.
3. Widen `useLocalForage` to accept a `StorageAdapter` rather than `LocalForage` so the
   encrypted adapter can be injected without touching every call site.
4. Add an unlock gate before notes/settings load, using the existing `Modal`/form
   primitives. Auto-lock after inactivity; clear in-memory keys on lock.
5. Add a one-time migration: read legacy plaintext, write encrypted values, verify
   round-trip, then remove plaintext. Keep an encrypted backup until verified.
6. Reuse `StorageRecovery` (`core/src/storage/recovery.ts`) for the recovery key,
   “unable to decrypt” path, and the warning that losing both passphrase and recovery
   key loses the workspace.
7. Mark the workspace honestly: “encrypted” only when a passphrase or recovery key is
   active; otherwise show “not encrypted” in Settings and first run.
8. Reuse `performAutoBackup` (`core/src/storage/autoBackup.ts`) and
   `encryptBackup` (`core/src/export/backupEncryption.ts`); do not add a second backup
   scheduler or encryption path.

Acceptance:

- New writes are ciphertext; a storage dump contains no note title/body.
- Migration round-trip preserves notes, settings, and order.
- Wrong passphrase locks; correct passphrase loads; recovery key loads.
- Auto-lock clears keys and shows the existing unlock prompt.
- A failed migration does not destroy the legacy data.

### A5. Gate every transport through one share service

**Touch:** `core/src/network/types.ts`, `core/src/network/registry.ts`,
`core/src/network/BaseNetworkProvider.ts`,
`core/src/network/nostr/NostrNetworkProvider.ts`,
`core/src/network/nostr/Outbox.ts`,
`core/src/network/meshtastic/MeshtasticNetworkProvider.ts`,
`ui/src/hooks/usePublish.ts`
**Size:** M

Steps:

1. Replace `sendNote(note, ontology)` with
   `sendShare(share: ShareEnvelope, request: ShareRequest): Promise<DeliveryReceipt>`.
2. Add `canSend(request): ShareDecision` to the provider contract.
3. Add `NetworkRegistry.publish(request)` as the only publication entry point. No caller
   may call a provider directly.
4. Gate Meshtastic with the same `SharePolicy`. Remove silent truncation: return an
   `oversized` result with the exact bytes and a preview, and require the user to confirm
   a smaller disclosure.
5. Make `usePublish` call the registry once with a `ShareRequest`; remove the current
   `Promise.all(providers.map(p => p.sendNote(...)))` path that has no per-transport
   request (`ui/src/hooks/usePublish.ts:29-44`).
6. Reuse the existing `Outbox` for retry/backoff and target relays; do not add a
   second delivery queue.
7. Return a `DeliveryReceipt` with transport, event id, audience, expiry, and
   `truncated`.

Acceptance:

- A fake transport cannot bypass `canSend`.
- Meshtastic private share sends no body.
- Oversized Meshtastic share does not silently send a partial body.
- Nostr and Meshtastic share the same policy tests.

### A6. Bind and authenticate the local agent

**Touch:** `agent/src/Server.ts`, `agent/src/config/ConfigManager.ts`,
`agent/src/server/Auth.ts` (new), `agent/src/server/SocketController.ts`,
`agent/src/server/McpServer.ts`, `agent/src/index.ts`
**Size:** M

Steps:

1. Add `server.host` to config, default `127.0.0.1`. Call
   `app.listen(port, host, ...)` and log the real address.
2. Generate a per-install agent token stored with owner-only permissions, or issue an
   `HttpOnly; SameSite=Strict` session cookie when the agent serves the UI.
3. Require auth on HTTP API, WebSocket upgrade, and MCP SSE/message routes. Accept a
   bearer token for the CLI and a cookie for the served UI.
4. Verify `Origin` for browser requests and WebSocket upgrades. Reject unknown origins.
5. Add request size limits and a basic rate limit for MCP/WS.
6. Do not log the token; print it only in explicit dev mode.

Acceptance:

- `ss -ltnp` or equivalent shows loopback binding by default.
- Unauthenticated WS, MCP SSE, and `/api` requests are rejected.
- An allowed origin with the session cookie succeeds; a foreign origin fails.
- CLI can authenticate with a token.

### A7. Route MCP tools through policy and approval

**Touch:** `agent/src/server/McpServer.ts`, `agent/src/server/McpToolRegistry.ts`,
`agent/src/server/plugins/*`, `agent/src/core/Capabilities.ts`,
`core/src/security/ActionApprovalManager.ts`, `core/src/telemetry/ledger.ts`
**Size:** M

Steps:

1. Replace `tool.handler(args)` in `McpServer` with
   `registry.execute(tool.name, args, context)`.
2. Extend `McpToolRegistry.execute` to accept an authenticated context and:
   - check the guardrail;
   - check agent capabilities (`browser`, `files`, `api`);
   - for `consequential`, create an `ActionApprovalManager` request and return a pending
     approval id instead of executing;
   - for `write`, require an authenticated session;
   - for `read`, allow only authenticated sessions.
3. Wire `ActionApprovalManager` into `SocketController` for UI approval, expiry, audit,
   and undo.
4. Add a tool-to-capability map. Do not let a plugin declare itself “read” to bypass a
   consequential effect.
5. Log every tool decision to the existing ledger/audit path.

Acceptance:

- `delete_note` cannot execute without approval.
- A direct MCP call cannot bypass `registry.execute`.
- A blocked tool returns a typed error, not a silent success.
- Audit entries contain tool, actor, decision, and timestamp.

### A8. Require trusted plugins

**Touch:** `agent/src/skills/PluginLoader.ts`, `agent/src/server/PluginManager.ts`,
`agent/src/skills/SkillToolAdapter.ts`, `doc/PLUGIN_ARCHITECTURE.md`
**Size:** M

Steps:

1. Replace dynamic `.ts` import with a manifest:
   `data/skills/manifest.json` with `name`, `file`, `sha256`, `permissions`, `author`.
2. Load only listed files with matching hashes. Reject unsigned or changed files.
3. Require explicit user/config allowlisting per plugin and per capability.
4. Use a worker or a restricted module boundary for execution; at minimum, do not expose
   the full Node process to a plugin imported from a data directory.
5. Log plugin load/deny events.

Acceptance:

- A random `.ts` file in the plugin directory is ignored.
- A hash mismatch is rejected.
- A plugin without declared permissions is denied.
- A test plugin with the correct hash and allowlist loads.

### A9. Add privacy invariants and a leak check

**Touch:** `core/src/tests/privacy/*.test.ts` (new), `scripts/privacy-leak-check.ts`
(new), `package.json`
**Size:** S

Steps:

1. Add property-style tests: for every non-public audience, serialized output contains
   no body/title/selected values; `decideShare` never mutates the note.
2. Add a script that builds sample shares for each transport and fails on plaintext
   leakage. Print only the violating field and audience.
3. Add `pnpm test:privacy` and include it in `pnpm verify`.

Acceptance:

- The script exits non-zero on a planted leak.
- The privacy tests pass for Nostr, Meshtastic, and a fake transport.
- No test uses the old “make public” behavior.

### A10. Write the threat model and release gate

**Touch:** `doc/decisions/ADR-040-trust.md` (new), `README.md`
**Size:** S

Steps:

1. Record assets (body, properties, identity keys, capabilities, audit), adversaries
   (local malware, malicious web page hitting localhost, relay, plugin, remote content),
   and guarantees/non-guarantees.
2. State explicitly: hashed tags are not confidentiality; at-rest encryption does not
   defend against a compromised running process; a local agent is not automatically safe.
3. Make this a release gate, not a later infrastructure improvement.
4. Update README privacy claims only after the code matches them.

Acceptance:

- ADR reviewed; README claims match tests.
- The release checklist names the commands that prove each claim.

---

## 5. Workstream B — One complete product loop

**Exit criteria:** a user can express a need, confirm structure, find a match, understand
why it matched, respond, deliver the response, and see the resulting status — with no
plaintext leak and no dead end.

### B1. Reuse the existing loop protocol

**Touch:** `core/src/matching/matchProtocol.ts`,
`core/src/eval/commitmentLifecycle.ts`, `core/src/notes/notes.ts`,
`core/src/telemetry/ledger.ts`
**Size:** S

The loop contract already exists. Do not add a new response model or state machine.

Steps:

1. Use `MatchState` and `MatchAction` from `matchProtocol.ts`:
   `draft → published → matched → responded → accepted → withdrawn → completed →
   cancelled`.
2. Use `createReceipt`, `buildReceiptChain`, `deriveChainState`, and
   `deriveNoteMatchStates` as the durable transition and status source. Import them from
   the existing `@notention/core/matching` subpath; do not add a browser barrel copy.
3. Use `commitmentLifecycle` only as the local `Note.status` projection; map
   `responded → matched`, `accepted → committed`, `completed → done`,
   `withdrawn → withdrawn`, and `cancelled → cancelled` in one helper.
4. Use `createMatchId`, `isMatchExpired`, and `getMatchExpiration` for match identity
   and TTL.
5. Use `logMatchAccepted`, `logMatchWithdrawn`, and `logMatchRejected` for audit.
6. Use `createResponseNote` and `createWithdrawalNote`; do not add a second response
   note format.
7. Add tests that prove the projection and the receipt chain agree.

Acceptance:

- One receipt chain drives the visible match state.
- `createReceipt` rejects an invalid action; `buildReceiptChain` rejects a broken chain.
- `commitmentLifecycle` and the receipt chain agree for every demo transition.
- No new state enum or response model exists.

### B2. Replace the local-only “Respond” draft

**Touch:** `ui/src/components/editor/EditorManager.tsx`,
`ui/src/components/chat/ChatWindow.tsx`, `ui/src/components/match/MatchItem.tsx`,
`ui/src/hooks/usePublish.ts`, `core/src/notes/notes.ts`,
`core/src/matching/matchProtocol.ts`, `core/src/network/nostr/Outbox.ts`
**Size:** M

Steps:

1. Replace `handleRespondMatch` (`ui/src/components/editor/EditorManager.tsx:157-168`)
   with the existing editor/chat composer, pre-filled with the request and showing
   audience, fields, and privacy. Add a dedicated composer only if no existing composer
   can express it.
2. For a local match, create the response note and the existing `respond` receipt
   (`createReceipt('respond', ...)`). Derive the visible state from
   `buildReceiptChain`/`deriveChainState`.
3. For a remote match, create a `ShareRequest` for the match author. Use sealed
   recipient sharing; never promote the request or response to public implicitly.
4. On success, save the response, record the receipt event id, enqueue the receipt
   through the existing `Outbox`, and show a toast with “View response” and “Undo”.
5. On failure, keep the draft and show the typed error with a fix.
6. Extend the existing `golden-path` journey with the response and status steps. Use
   `ui/test/optimize` and `uisg run flow.golden-path`; do not create a second harness.
7. Use the existing Simulator `GoldenPathScenario` and `send_message` event for the
   multi-agent demo. Do not create a new scenario runner or demo script.

Acceptance:

- Responding creates a response note, updates the request status, and shows the delivery
  state.
- A private request stays private; the remote share is sealed.
- Undo withdraws the response and restores the previous status.
- The journey passes with keyboard only.

### B3. Make matching explainable by default

**Touch:** `core/src/matching/types.ts`, `core/src/matching/MatchEngine.ts`,
`core/src/matching/MatchingService.ts`, `ui/src/components/match/MatchItem.tsx`
**Size:** M

Steps:

1. Extend the result with:
   - `assumptions` (key/value/confidence/source);
   - `scoreBreakdown` (matched constraints, required count, conflicts, priority);
   - `unmet` (missing with reason);
   - `provenance` (deterministic/pattern/ai/user).
2. Keep the existing `matches`, `conflicts`, `missing`, and `reason`.
3. Add a deterministic summary helper in the existing `MatchingService` or
   `matchUtils`: “Matched 3 of 4 requirements; missing budget; assumed location from
   text.” Do not add a separate explanation engine.
4. Render a summary in `MatchItem` without expanding: top satisfied, top unmet, and
   confidence. Keep “Why this match?” for details.
5. Add a correction action on each unmet/assumed property that opens the existing property
   editor and records `match_correction` friction.
6. Do not add an LLM to explain; use the deterministic result.

Acceptance:

- Every match shows a one-line reason, unmet count, and assumption count.
- Expanding shows property-level reasons, source spans, and confidence.
- Correcting an assumption changes the match result and records friction.
- Snapshot tests cover exact, fuzzy, range, conflict, and missing cases.

### B4. Preserve facts vs constraints in capture

**Touch:** `core/src/notes/propertyExtractor`, `core/src/extraction`,
`ui/src/components/editor/DescribeItComposer.tsx`, `ui/src/hooks/useDescribeIt.ts`
**Size:** S

Steps:

1. Keep suggestions as proposals; never apply them silently.
2. Show role (“requirement” vs “fact”) and confidence for each suggestion.
3. Allow editing the value and the role before applying.
4. Keep provenance/source span so the user can trace the suggestion.
5. Keep AI in the propose/explain role. Deterministic validation and user consent
   authorize the change; a model never grants a capability or shares data.

Acceptance:

- The same sentence can produce a fact or a constraint; the user can change it.
- Accepted proposals preserve confidence and provenance.
- Rejected proposals are not saved.

### B5. Ask for missing information only when it matters

**Touch:** `ui/src/hooks/useOntologyMatching.ts`,
`ui/src/components/editor/DescribeItComposer.tsx`, `ui/src/components/match/MatchItem.tsx`,
`core/src/policy/presentation.ts`
**Size:** S

Steps:

1. Use existing `requiredAttributes` to compute missing details.
2. Use `resolvePresentation`/`isHighRiskProperty` to choose silent, suggest, clarify, or
   block. Do not add a second disclosure policy.
3. Show a missing-detail prompt only when it changes the match or unblocks an action.
4. Allow dismissal; do not block capture or publish.
5. Link the prompt to the property editor and the match that needs it.

Acceptance:

- No prompt on a complete note.
- A prompt appears when a missing required detail drops a match below threshold.
- Dismissing does not repeatedly nag.

### B6. Add follow-through and status UI

**Touch:** `ui/src/components/note/NoteContextRail.tsx`,
`ui/src/components/match/MatchItem.tsx`, `ui/src/hooks/useMatches.ts`,
`core/src/matching/matchProtocol.ts`, `core/src/eval/commitmentLifecycle.ts`
**Size:** M

Steps:

1. Add status chips and actions: accept, decline, complete, withdraw.
2. Use `createReceipt` + `buildReceiptChain`/`deriveNoteMatchStates` for the durable
   transition, and `commitmentLifecycle` for the local note projection.
3. Show the response delivery state from the existing `Outbox`/receipt event id
   (sent, delivered, failed).
4. Add a compact timeline to the note context rail: request, match, response, decision.
5. Reuse `MatchDigestTab` notifications for new matches and pending actions.
6. Use existing `logMatchAccepted`/`logMatchWithdrawn`/`logMatchRejected` for audit.

Acceptance:

- A response can be accepted, declined, completed, or withdrawn from the UI.
- Every action produces one audited transition.
- The timeline survives reload and shows the correct actor/time.

### B7. Instrument the loop

**Touch:** `core/src/telemetry/journal.ts`, `core/src/telemetry/journal.browser.ts`,
`core/src/telemetry/frictionUtils.ts`, `ui/src/hooks/data/useNotesData.ts`,
`ui/src/hooks/useFrictionRecorder.ts`, `optimize/src/loop/cli.ts`
**Size:** S

Steps:

1. Reuse existing `FrictionKind` values (`match_accepted`, `match_rejected`,
   `match_explained`, `response_created`, `response_viewed`, etc.). Add only a missing
   kind; do not create a parallel event taxonomy.
2. Ensure `time-to-first-match` starts at the existing capture/need event and stops at
   the first useful `match_viewed`/`match_explained`.
3. Add a `loop latency` breakdown using the existing journal and `loop latency` command.
4. Keep local-only defaults; do not send telemetry.

Acceptance:

- A scripted fixture produces a complete event sequence.
- `pnpm loop latency` reports each stage from the journal.
- No PII is recorded in event metadata.

---

## 6. Workstream C — Reuse the generated surface path

**Exit criteria:** one existing surface is generated from the existing UISG
`Composition` and `item` template, rendered as a normal React component, and shown
beside the hand-built surface. No new UI runtime, plan renderer, or component registry.

### C0. Make the existing registries authoritative

**Touch:** `core/src/constants/seams.ts`, `optimize/src/uisg/registry.ts`,
`ui/src/strategies/seamProps.ts`, `ui/src/strategies/componentMap.ts`
**Size:** S
**Depends:** none

Steps:

1. Use the existing seam/strategy/component registries. Do not add `core/src/ui/ids.ts`
   or a second ID map.
2. Add a contract test that one `surfaceId` resolves through `uisg registry`,
   `seamProps`, and `componentMap` with the same component name.
3. Make `uisg check --compile` fail on a duplicate or missing ID.
4. Start with `match-card` and `golden-path`, not every surface.

Acceptance:

- No new registry is added.
- The same `surfaceId`/`component` resolves through existing registries.
- `uisg check --compile` fails on a missing component.
- A duplicate component name is visible as a validation failure.

### C1. Use the existing `Composition` as the plan

**Touch:** `optimize/src/uisg/compose.ts`, `optimize/src/uisg/templates/types.ts`
**Size:** S

Steps:

1. Treat the existing `Composition`/`Primitive` tree as the UI plan.
2. Reuse existing primitives: `Card`, `Header`, `Body`, `BadgeRow`, `Footer`,
   `ActionBar`, `Explanation`, `Matches`, `Conflicts`, `Missing`.
3. Add only the missing value kinds if DEMO-3 requires them: `{bind}` and `{action}`.
   Do not create `core/src/ui/plan.ts` or a parallel `UIPlan` schema.
4. Keep the composition JSON serializable.

Acceptance:

- `match-card` composition round-trips through JSON.
- No new plan type duplicates `Composition`.
- An unknown primitive fails existing validation.

### C2. Generate with the existing templates

**Touch:** `optimize/src/uisg/codegen.ts`,
`optimize/src/uisg/templates/item.ts`, `optimize/src/uisg/templates/render.ts`
**Size:** S

Steps:

1. Use `pnpm uisg generate --target=react --surface=surface.match-card` to emit the
   component, props schema, and test.
2. Reuse the existing `item` template for match cards.
3. Do not add a runtime `PlanRenderer`, `uiPlan` directory, or second component registry.
4. Add validation to `uisg generate` only if the template produces invalid code.

Acceptance:

- The generated component compiles.
- The generated test passes.
- No new renderer or registry exists.

### C3. Mount the generated component beside the hand-built one

**Touch:** `ui/src/dev/GeneratedSkeleton.tsx`,
`ui/src/components/match/MatchItem.tsx`, `ui/src/components/items/PublishReady.tsx`
**Size:** S

Steps:

1. Use the existing `?uisg=1` dev route or `GeneratedSkeleton` pattern.
2. Render the generated `MatchCard` and the hand-built `MatchItem` side by side.
3. Keep the hand-built path as default.
4. Do not create a `PlanProvider` or `uiPlan` directory.

Acceptance:

- The generated card appears at the dev route.
- The default route is unchanged.
- No new runtime UI system is added.

### C4. Make `match-card` the first generated surface

**Touch:** `optimize/src/journeys.ts`, `optimize/uisg.yaml` (seed only),
`ui/test/optimize`
**Size:** S

Steps:

1. Register `surface.match-card` in the existing graph/UISG input.
2. Generate it with the existing `item` template.
3. Extend the existing `golden-path` journey to compare the generated card with
   `MatchItem` for the same match data.
4. Check the same score, title, badges, unmet count, actions, and axe result.
5. Keep the generated variant candidate; do not promote automatically.

Acceptance:

- The parity journey passes.
- The generated card is not the default.
- No new journey harness is added.

### C5. Extend `uisg check` only

**Touch:** `optimize/src/uisg/cli.ts`, `optimize/src/uisg/registry.ts`
**Size:** S

Steps:

1. Add orphan generated artifact checks and composition validation to the existing
   `uisg check`.
2. Do not add `ui:plan:check` or a second check script.
3. Run `uisg check --compile` in `pnpm verify`.

Acceptance:

- A stale generated component fails `uisg check`.
- A composition referencing an unknown primitive fails.
- No new check script is added.

### C6. Reuse `StrategyResolver` for selection

**Touch:** `ui/src/components/StrategyResolver.tsx`,
`ui/src/hooks/useStrategyResolver.tsx`
**Size:** S

Steps:

1. Use the existing `StrategyResolver` to select the surface variant.
2. Do not create a `PlanProvider`.
3. Fall back to the hand-built component when no generated variant is promoted.

Acceptance:

- The existing resolver chooses the component.
- No second resolver is added.
- The fallback is unchanged.

### C7. Enforce one resolver order

**Touch:** `ui/src/components/StrategyResolver.tsx`,
`ui/src/hooks/useStrategyResolver.tsx`
**Size:** S
**After:** DEMO-3

Steps:

1. Order: intent → flow → surface → strategy/profile → generated component.
2. Use the existing resolver; do not add a second selection algorithm.
3. Record one surface id, strategy id, and component id in the trace.
4. Fall back immediately when any step returns no result.

Acceptance:

- One trace proves the order.
- No surface resolves through two registries.
- No `PlanProvider` exists.

### C8. Delete duplicate UI descriptions after parity

**Touch:** `optimize/uisg.yaml`, `ui/src/tests/generated/*`,
`ui/src/components/match/MatchItem.tsx`
**Size:** S
**Depends:** C4, C5, C7, D1, D5, E1
**After:** DEMO-3 and a human session

Steps:

1. Delete the hand-built implementation only after the generated card passes parity,
   accessibility, and a human can use it.
2. Delete duplicate YAML surface definitions.
3. Delete orphan generated tests/components.
4. Keep `optimize/uisg.yaml` only as a fixture/proposal input.
5. Keep custom components only when the existing template cannot express them.

Acceptance:

- One description remains for the promoted surface.
- Removing the hand-built card does not break the demo.
- No duplicate map exists.

---

## 7. Workstream D — Make UISG truthful and runtime-relevant

**Exit criteria:** the graph reflects registered journeys and scanned surfaces; missing
coverage fails `uisg check`; effects and actions use the existing policy IDs; the generated
skeleton and composition are traceable to graph nodes; no orphan generated artifact. Graph
work starts after DEMO-1; DEMO-4 is required before the deletion phase.

### D1. Replace the YAML partial graph with a generated graph

**Touch:** `optimize/src/uisg/sync.ts`, `optimize/src/uisg/cli.ts`,
`optimize/uisg.yaml`, `doc/uisg/graph.json`, `doc/uisg/README.md`
**Size:** M

Steps:

1. Extend the existing `sync.ts` graph builder with `getAllJourneys()`
   (`optimize/src/journeys.ts`) plus the code scan. The graph must include every ready
   journey as a `flow`. Do not add a second graph builder.
2. Keep `optimize/uisg.yaml` only as seed/proposal input for planned surfaces. Do not let
   it override implemented code.
3. Change `uisg check` so missing `add-journey`, `add-surface` for implemented
   components, `add-seam`, and `add-strategy` proposals are **warnings that fail**.
4. Make `uisg sync --apply` add the missing nodes and link journeys; no silent info.
5. Regenerate `doc/uisg/README.md` counts from the graph, not from hand-written text.

Current gap to close: `uisg sync` reports 89 info proposals; `uisg check` reports zero
sync warnings because only non-info proposals count (`optimize/src/uisg/cli.ts:1386`).
The README claims 59 surfaces, but the graph has 31 surface nodes: 6 planned surfaces
and 25 variants. It has no implemented core surface such as notes or match cards.

Acceptance:

- `pnpm uisg sync` reports 0 missing journeys, seams, strategies, and implemented
  surfaces.
- `pnpm uisg check` fails if a registered journey is absent from the graph.
- README counts match `graph.json` generated output.

### D2. Model the trust and loop flows

**Touch:** `doc/uisg/graph.json` (generated), `optimize/src/journeys.ts`,
`optimize/uisg.yaml`, `ui/test/optimize/*`
**Size:** M
**Depends:** A1, B1

Steps:

1. Add `flow.publish-gate` and extend the existing `flow.golden-path` with the response
   steps. Do not create a second journey id.
2. Add surfaces: `surface.share-review`, `surface.match-card`, `surface.match-list`.
   Reuse the existing `ChatWindow`/editor composer instead of a new response composer.
3. Add predicates: `note-private`, `provider-enabled`, `share-allowed`, `has-match`.
4. Add effects: `effect.publish-public`, `effect.share-recipient`,
   `effect.send-response`, `effect.delete-note` with risk/reversibility/confirmation.
5. Link every step action to an effect and a guard. No effect means no action.
6. Add the missing `surface.publish-ready` or delete its orphan generated test.

Acceptance:

- `publish-gate` and `golden-path` appear in the graph and run as journeys.
- Every action step has an effect id that exists in the existing policy mapping.
- No generated test lacks a graph surface.

### D3. Extend the existing policy/effect mapping

**Touch:** `optimize/src/policy.ts`, `core/src/security/ActionApprovalManager.ts`,
`optimize/src/uisg/validate.ts`
**Size:** S

Steps:

1. Reuse the existing `SideEffect` and `CONSEQUENTIAL` policy. Do not add
   `core/src/security/effects.ts`.
2. Add `network:transmit` and `send-response` to the existing mapping if missing.
3. Make `ActionApprovalManager` use the existing `ActionKind` and policy mapping.
4. Make `uisg validate` fail on an unknown `registryId`.
5. Add tests for publish-private, delete-note, and send-response.

Acceptance:

- A graph effect with no runtime definition fails validation.
- A consequential effect always requests approval.
- A normal effect can proceed with a recorded trace.
- No second effect registry exists.

### D4. Connect the generated surface to existing resolution

**Touch:** `ui/src/components/StrategyResolver.tsx`,
`ui/src/hooks/useStrategyResolver.tsx`, `core/src/ui/profileTypes.ts`
**Size:** S
**Depends:** C6, D3

Steps:

1. Resolve the generated surface from `surfaceId` + profile + experiment assignment.
2. Use the existing strategy profile/experiment data. Do not add a second selection
   mechanism or `PlanProvider`.
3. Fall back to the hand-built component when no generated variant is promoted.
4. Record surface id, strategy id, and effect ids in the action trace.
5. Add a UI flag for the first generated surface; keep the default hand-built.

Acceptance:

- The first generated surface can render or fall back without a code change.
- The trace shows why the surface was selected.
- No generated variant changes the default without a policy decision.
- No new resolver exists.

### D5. Extend `uisg check` to catch drift

**Touch:** `optimize/src/uisg/cli.ts`, `optimize/src/uisg/registry.ts`,
`ui/src/tests/generated/*`
**Size:** S

Add checks to the existing `uisg check`; do not add `scripts/check-ui-plan.ts`.

1. Registered journey ↔ graph flow parity.
2. Scanned implemented surface ↔ graph surface parity.
3. Generated artifact ↔ graph surface parity (no orphans).
4. Composition ↔ component/action/effect registry parity.
5. Generated skeleton path (`ui/src/dev/GeneratedSkeleton.tsx`) and preview journey
   parity.
6. Stale README counts.

Acceptance:

- A deleted graph surface with a generated test fails.
- A registered journey with no flow fails.
- A composition action with no effect fails.
- `pnpm uisg check --compile` remains green after fixes.
- No second check script exists.

### D6. Document the runtime boundary

**Touch:** `doc/uisg/README.md`, `doc/decisions/ADR-040-uisg-runtime.md` (new),
`doc/UI_COMPOSITION.md`
**Size:** S

Steps:

1. State that the graph is not authoritative; code wins.
2. State that the generated skeleton is a preview, not a product route.
3. State that the existing UISG `Composition` and generated component are the surface
   contract for one surface, not a general application framework.
4. Replace stale counts and paths with generated values.

Acceptance:

- Docs match `uisg check` output.
- No claim of production replacement remains.

### D7. Retire the duplicate graph source

**Touch:** `optimize/uisg.yaml`, `optimize/src/uisg/sync.ts`,
`doc/uisg/graph.json`, `doc/uisg/README.md`
**Size:** S
**Depends:** D1, D5, E1
**After:** DEMO-4 and a human session

This is the graph half of the deletion phase. Without it, “unification” leaves two
sources that can disagree.

Steps:

1. Generate `doc/uisg/graph.json` from registered journeys and scanned code.
2. Keep `optimize/uisg.yaml` only as a seed for planned proposals, or delete the surfaces
   already generated from code.
3. Delete sync proposals that can never become code.
4. Make `uisg check --compile` fail on duplicate IDs and stale generated artifacts.
5. Keep `graph.json` reproducible from one command.

Acceptance:

- One command regenerates `graph.json`.
- Editing YAML alone no longer changes an implemented surface.
- `uisg sync` reports 0 missing journeys/surfaces/seams/strategies.

---

## 8. Workstream E — Evidence and promotion

**Exit criteria:** real users complete the loop; match explanations are understood;
promotions require human evidence and hard safety gates.

### E1. Extend the human session to the full loop

**Touch:** `doc/evidence/HUMAN-SESSIONS.md`, `scripts/comprehension-probe.ts`,
`scripts/stranger-test.ts`, `optimize/src/loop/cli.ts`
**Size:** M
**Depends:** B2, B6

Steps:

1. Keep the existing consent, anonymized participant ids, and “do not demonstrate” rule.
2. Add the response step: participant sends a response to a matched offer.
3. Measure: time to first useful match, explanation comprehension, correction count,
   response completion, and follow-through.
4. Reuse the existing thresholds: 4/5 understand purpose/next action; median time to first
   match < 2 minutes; 60% of matches judged worth acting on.
5. Add a follow-through threshold: 4/5 can send a response unaided.
6. Report negative results as observed; never synthesize a session.

Acceptance:

- Five sessions recorded in the local evidence file.
- The report includes every participant, including failures.
- The loop latency report uses real journal events, not synthetic fixtures.

### E2. Add real cases to match evaluation

**Touch:** `optimize/src/eval`, `core/src/eval`, `scripts/update-case-manifest.ts`
**Size:** S
**Depends:** E1

Steps:

1. Add anonymized, consenting needs/offers from the sessions to the evaluation corpus.
2. Keep the existing mean F1 gate (`pnpm eval:match --pass-threshold 0.75`).
3. Record precision/recall and examples of false positives/negatives.
4. Do not tune to the synthetic corpus alone.

Acceptance:

- The manifest verifies.
- The F1 gate passes with real cases.
- The report names the cases that failed.

### E3. Make promotion require evidence

**Touch:** `doc/uisg/policy.json`, `optimize/src/uisg/decide.ts`
**Size:** S

Steps:

1. Add hard gates: `privacyInvariants`, `planValid`, `actionEffectsValid`,
   `manualA11yReview`.
2. Make “no human evidence” a non-promotable status, not a soft score.
3. Never promote a variant that reduces accessibility, privacy, or action safety even if
   it improves task time.
4. Treat the recorded generated-versus-hand-built result (25 vs 8 steps, 995 vs 914 ms)
   as a warning, not a win. A generated surface must not add steps without a user reason.
5. Record the decision with run id, sample count, and evidence class.

Acceptance:

- A variant with a privacy failure cannot be promoted.
- A variant with no human sample remains `candidate`.
- The decision record names the hard gates.

### E4. Report honestly

**Touch:** `doc/uisg/README.md`, `doc/evidence/*`
**Size:** S

Steps:

1. Separate generated-preview measurements from user outcomes.
2. Keep the “no human feedback” note until a session happens.
3. Do not use graph size, generated component count, or test count as success metrics.

Acceptance:

- One status report states what was measured and what was not.
- The report dates every claim.

---

## 9. Workstream F — Transport after trust

**Exit criteria:** each transport implements the same share contract; recipient sharing
is sealed; public discovery is explicit; Meshtastic cannot silently leak or truncate.

### F1. Define the transport-neutral share contract

**Touch:** `core/src/network/types.ts`, `core/src/network/registry.ts`,
`core/src/network/BaseNetworkProvider.ts`
**Size:** M

Steps:

1. Add `canSend`, `sendShare`, `getLimits`, and `getCapabilities`.
2. Replace `sendNote`; update all callers and tests. No compatibility shim.
3. Define `DeliveryReceipt` with transport, id, audience, expiry, bytes, truncated.
4. Add a fake transport for contract tests.

Acceptance:

- Every provider passes the same contract tests.
- No provider can send without a `ShareRequest`.
- A transport that cannot seal refuses a non-public share.

### F2. Standardize Nostr sharing and chat

**Touch:** `core/src/network/nostr/nostr.ts`,
`core/src/network/nostr/NostrNetworkProvider.ts`,
`ui/src/hooks/useChat.ts`, `ui/src/components/chat/ChatWindow.tsx`,
`core/src/help/topics/encrypted-chat.json`
**Size:** L
**Depends:** A3, F1

Steps:

1. Public share: publish the explicit public body and public tags.
2. Recipient share: encrypt the body/fields with NIP-44; publish only the recipient tag,
   hash, and expiry.
3. Discovery share: publish only hashes; never public property values.
4. Standardize chat on NIP-44 or change the Help claim to NIP-04. Prefer NIP-44; keep one
   version.
5. Add tests for wrong key, expired share, and absent body.

Acceptance:

- A private share event contains no plaintext body/title/selected values.
- Chat and Help agree on the encryption version.
- Recipient can decrypt; non-recipient cannot.

### F3. Make Meshtastic safe and explicit

**Touch:** `core/src/network/meshtastic/MeshtasticNetworkProvider.ts`,
`core/src/network/transports/*`
**Size:** M
**Depends:** A5, F1

Steps:

1. Run `decideShare` before serialization.
2. Never send private body; send only a hash/summary if the audience allows discovery.
3. Replace silent truncation with an `oversized` receipt and a preview.
4. Require confirmation for a reduced disclosure.
5. Test with a boundary-size note and a private note.

Acceptance:

- Private note sends no body.
- Oversized note is not silently truncated.
- The user sees exactly what will be sent.

### F4. Add private-network recipient groups

**Touch:** `core/src/network/nostr/privateNetwork.ts`,
`core/src/network/nostr/privateNetwork.test.ts`
**Size:** S
**Depends:** F2

Steps:

1. Reuse the existing invite/member events for the audience.
2. Require membership before a network share.
3. Add revocation and expiry tests.
4. Do not build full CRDT/libp2p sync in this phase.

Acceptance:

- A member can decrypt a network share; a non-member cannot.
- Revocation prevents new shares; it does not rewrite past payloads.

### F5. Defer deeper protocol work

Do not implement in this plan:

- libp2p bindings;
- content-addressed note identity;
- CRDT sync;
- payment/trust transitions;
- a decentralized economy.

Revisit only after the local loop and trust gate are proven.

---

## 10. Sequencing

| Milestone | Tasks | Depends on | Exit |
|---|---|---|---|
| **M0 — Baseline** | P0.1–P0.3 | none | Baseline recorded; ADR skeleton; failing privacy tests |
| **M1 — DEMO-1 local loop** | B1, B2-local, B3, B6-local, B7 | M0 | One local need → explained match → response → status, on one device |
| **M2 — Trust core** | A1, A2, A3, A5, A9 | M1 | No plaintext private share; every transport gated |
| **M3 — DEMO-2 sealed remote** | A1–A3, A5, B2-remote | M2 | Two profiles exchange a sealed response |
| **M4 — Local trust** | A4, A6, A7, A8, A10 | M2 (parallel M3) | Encrypted store; authenticated agent; approved tools |
| **M5 — DEMO-3 generated surface** | C0–C5 | M1 | One generated match card at parity; graph truthful enough |
| **M6 — DEMO-4 UISG flow** | D1–D5 | M1, M5 | The same local loop is a registered UISG flow |
| **M7 — Unification spine** | C6, C7, D6 | M5, M6 | One resolver order and one documented runtime boundary |
| **M8 — Evidence gate** | E1–E4 | M3, M7 | Promotion requires human evidence |
| **M9 — Unification deletion** | C8, D7 | M8 | Duplicate UI/graph sources deleted after evidence |
| **M10 — Transport expansion** | F1–F4 | M2, M3 | Transport-neutral sealed sharing |

Parallel tracks:

- M1 (DEMO-1) starts immediately after baseline. It does not wait for trust or UISG.
- A1–A3/A5 can proceed after DEMO-1; they are the gate for DEMO-2.
- A4 (encryption) and A6–A8 (agent) can proceed alongside A1–A3.
- D1 (graph truth) can start after DEMO-1; it does not block DEMO-1.
- C0–C5 start after DEMO-1; they seed the graph for one surface and must not block DEMO-2.
- C6/C7/D6 are the unification spine; they start only after DEMO-3 and DEMO-4.
- C8/D7 are the deletion phase; they start only after DEMO-3, DEMO-4, and human evidence.
- E1 cannot start before B2/B6; E2–E4 follow human sessions.

---

## 11. Verification matrix

| Risk | Test | Command | Gate |
|---|---|---|---|
| DEMO-1 not repeatable | Existing golden-path UI journey | `pnpm --filter @notention/ui exec playwright test --config test/playwright.config.ts --project=optimize golden-path.journey.ts` | Need → match → explanation → response → status |
| DEMO-1 not recordable | Existing product showcase captures | `pnpm screenshots` | Product UI captured without a new recorder |
| DEMO-1 simulator movie | Existing simulator movie | `pnpm --filter @notention/simulator start -- --scenario=golden-path --movie` | Dashboard video produced by `MovieMaker` |
| DEMO-2 not safe | Existing simulator multi-agent run | `pnpm --filter @notention/simulator start -- --scenario=gig-economy` | Two contexts; sealed response; no plaintext |
| DEMO-3 not parity | Existing item template/codegen | `pnpm uisg generate --target=react --surface=surface.match-card` then `pnpm uisg generate --parity` | Side-by-side parity; 0 axe; no promotion |
| DEMO-4 not truthful | Existing UISG flow/check | `pnpm uisg run flow.golden-path` then `pnpm uisg check --compile` | Flow runs; graph check green |
| Private body leaks | Envelope inspection for public/recipient/discovery | `pnpm test:privacy` | No body/title/selected values in non-public payloads |
| Gate mutates privacy | Unit test `decideShare` | `pnpm --filter @notention/core test` | Privacy unchanged on deny |
| Wrong capability grants transmit | `network:fetch` vs `network:transmit` tests | `pnpm test:privacy` | Fetch never authorizes transmit |
| Local data plaintext | Storage dump after save | `pnpm test:privacy` | Ciphertext only |
| Migration data loss | Fixture migration | `pnpm --filter @notention/core test` | Round-trip preserves all fields |
| Agent exposed | Bind/auth integration | `pnpm --filter @notention/agent test` | Loopback + auth required |
| MCP guardrail bypass | Direct tool invocation | `pnpm --filter @notention/agent test` | Consequential blocked without approval |
| Plugin arbitrary code | Temp manifest with unsigned file | `pnpm --filter @notention/agent test` | Unsigned plugin ignored |
| Composition injection | Invalid composition fixture | `pnpm uisg check --compile` | Rejected, fallback rendered |
| Orphan generated test | Removed graph surface | `pnpm uisg check --compile` | Fails |
| Graph misses journey | Registered journey absent | `pnpm uisg check --compile` | Fails |
| Loop dead end | Existing golden-path journey | `pnpm uisg run flow.golden-path` | Response delivered, status changed |
| Loop state drift | Receipt chain vs local projection | `pnpm --filter @notention/core test` | `deriveNoteMatchStates` agrees with `commitmentLifecycle` |
| Lost delivery | Existing `Outbox` retry | `pnpm --filter @notention/core test` | Failed send retries and records the receipt |
| Explanation absent | Match card summary | `pnpm test:ui -- match` | Summary always visible |
| A11y regression | Generated match card axe | `pnpm check:ui` | 0 violations |
| Promotion without evidence | Decision with no samples | `pnpm uisg decide` | Remains candidate |
| UI/DX baseline | Full suite | `pnpm verify`, `pnpm check:ui` | Green before and after |

Command policy: no new demo, simulator, recorder, or plan command. Add only
`pnpm test:privacy` if it does not exist.

Reuse existing commands:

```bash
pnpm verify
pnpm check:ui
pnpm test:ui
pnpm screenshots
pnpm uisg check --compile
pnpm uisg run flow.golden-path
pnpm uisg generate --target=react --surface=surface.match-card
pnpm uisg generate --parity
pnpm uisg matrix --journeys=golden-path --quick
pnpm eval:match --pass-threshold 0.75
pnpm --filter @notention/agent test
pnpm --filter @notention/core test
pnpm --filter @notention/simulator start -- --scenario=golden-path
pnpm --filter @notention/simulator start -- --scenario=golden-path --movie
pnpm --filter @notention/simulator start -- --scenario=gig-economy
pnpm --filter @notention/simulator start -- --ui-server
pnpm --filter @notention/simulator test:calibrate
```

---

## 12. Success criteria

A release is ready for external users only when all of these are true:

1. **DEMO-1 works from a clean profile.** A user can express a need, confirm structure,
   find a local match, understand it, respond, and see the status change through the
   existing `matchProtocol` receipt chain — without developer tools, mocks, or hidden
   steps.
2. **DEMO-2 works with two profiles.** A sealed response is delivered and decrypted, and
   no private body appears in plaintext.
3. **No implicit public promotion exists.** Sharing a non-public note requires an explicit
   audience, a disclosure preview, and a successful seal.
4. **No non-public body or selected field leaves the device in plaintext.** Tests prove it
   for every transport.
5. **Local note storage is encrypted at rest** with a recovery path, or the UI honestly
   reports that it is not.
6. **The local agent is loopback-only and authenticated**, and consequential MCP tools
   require approval.
7. **Plugins are manifest-listed and hash-verified**, not arbitrary imported code.
8. **DEMO-3 works:** one surface is generated from the existing UISG `Composition` and
   `item` template, at parity with the hand-built surface, and unpromoted without human
   evidence.
9. **DEMO-4 works:** the same loop is a registered UISG flow and runs as a journey.
10. **Unification is real, not asserted:** one ID namespace, one resolver order, and no
    duplicate surface description after the deletion phase.
11. **UISG tells the truth:** graph coverage is generated from registered journeys and
    scanned code; missing coverage fails the check; no orphan generated artifact remains.
12. **The evidence report distinguishes synthetic measurements from human outcomes**, and
    no variant is promoted on synthetic success alone.
13. **No fifth UI system was added.** The ontology, strategy system, UISG, and generated
    surface path share the existing contracts and IDs.

---

## 13. Non-goals

- A full AI-generated production UI.
- A general-purpose UI interpreter or remote code execution.
- Replacing every hand-built component.
- Completing the decentralized economy, CRDT sync, libp2p, or content-addressed notes in
  this phase.
- Maximizing graph size, generated component count, or test count.
- Treating hashed semantic tags as confidentiality.
- Treating a local agent as safe because it is local.
- Rewriting the UI while TODO38/39 accessibility and polish work is still in flight.
- Blocking DEMO-1 on encryption, agent auth, UISG runtime, or full unification.
- Calling a test-only fixture a working demo.
- A new demo harness, simulator, recorder, dashboard, agent runner, UI plan, or renderer.

---

## 14. Remaining work, in order

Done: P0.1–P0.3, A1, A2, A3, A5, A9, B1, B7, B2-local, B2-remote, B3, B6-local, C0–C5, D1, D3, D5, DEMO-1 (local), DEMO-2, DEMO-3 (candidate), M0.

M1–M5 are complete. D2 remainder, D4, and DEMO-4 are next.

Do these in order.

1. **D2 remainder, D4, DEMO-4** Add response steps and effect links, add the generated
   surface flag, and run the registered `golden-path` flow.
2. **C7, D6** Enforce one resolver order and document the runtime boundary.
3. **A4, A6–A8** Add local encryption, agent binding/auth, MCP approval routing,
   and plugin manifests before external release.
4. **E1–E4** Run human sessions and require evidence for promotion.
5. **C8, D7** Delete the duplicate UI and graph sources only after the evidence gate.

**The order is deliberate:** a working demo first, then trust, then unification. The
local loop, follow-through, sealed response, and privacy gate exist; generate one
surface next, then unify.
