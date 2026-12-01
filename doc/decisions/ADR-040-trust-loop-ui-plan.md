# ADR-040: Trust gate, one product loop, and one generated surface

*Status: accepted*
*Date: 2026-12-01*
*Plan: `TODO40.plan.md`*

## Context

The semantic core, matching, strategy system, UISG design layer, and a working React
application exist. There is no single integrated runtime from intent to permitted action.
TODO40 identified privacy and trust gaps: `network:fetch` authorizes transmission, the gate
mutates `note.privacy`, and non-public Nostr shares put the body in `content`.

## Decisions

1. **No fifth UI system.** The ontology, `StrategySystem`, UISG, and the generated surface
   path share existing contracts and IDs. UISG stays a design and test layer; it does not
   become an application framework.
2. **Explicit sharing replaces implicit publication.** A `ShareRequest` names the audience,
   transport, fields, and expiry. `NetworkGate.decideShare` returns a `ShareDecision` with a
   disclosure preview and never changes note privacy.
3. **`network:transmit` is the only transmission capability.** `network:fetch` is read
   only. Non-public audience scopes cover transport and recipient; evaluation defaults to deny.
4. **Non-public bodies stay off the wire.** A signed Nostr event for a non-public audience
   has an empty body until A3 adds a sealed payload. Meshtastic checks the same gate and
   refuses oversized shares instead of silently truncating. Hashing semantic tags is not
   confidentiality.
5. **Existing UISG `Composition`, `item` template, and `codegen` are the generated surface
   path.** Do not add a runtime UI plan or renderer.
6. **Release gates.** No external release while a non-public body can leave in plaintext,
   a transport bypasses the gate, the agent is unauthenticated, or plugins are arbitrary
   code. Promotion requires human evidence; synthetic journey success is insufficient.

## Owners

| Workstream | Owner |
|---|---|
| A — Trust gate | Privacy/security maintainer |
| B — Product loop | Product/UI maintainer |
| C — Generated surface | UISG/codegen maintainer |
| D — UISG truth | UISG maintainer |
| E — Evidence | Evaluation maintainer |
| F — Transport | Network maintainer |

## Consequences

- A private note is never promoted by publishing. The UI reviews a disclosure, the gate
  decides, and privacy changes only after a successful public share, as a separate audited
  operation (A1/A2).
- `NetworkGate.canTransmit` and its callers are replaced; the old test asserting implicit
  promotion is removed.
- A3 must add sealed recipient payloads and NIP-44 delivery. A5 must move every provider
  behind `NetworkRegistry.publish`; A1/A2 and the interim Meshtastic gate are not the full
  trust exit.
- Local encryption (A4), agent binding/auth (A6), MCP approval routing (A7), plugin consent
  (A8), and the leak check (A9) remain release gates.
- UISG coverage must fail on missing surfaces and orphan generated artifacts (D5).

## Progress

- Implemented: P0.1 baseline evidence, P0.2 privacy tests, P0.3 this record, A1, A2.
- Partial: A1 Nostr body suppression and Meshtastic gating; A3 sealing is not implemented.
- Not started: A4–A10, B, C, D1–D7, E, F.
