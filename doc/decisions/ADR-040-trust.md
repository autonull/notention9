# ADR-040: Local trust boundary and release gate

*Status: accepted*
*Date: 2026-12-02*
*Plan: `TODO41.md` Phase 4*

## Context

The workspace, the agent, MCP tools, and external skill plugins previously trusted each
other by default. Local data was plaintext, the agent bound every interface, MCP tool
handlers ran without approval, and skill files were imported from a directory without a
manifest. Those defaults are incompatible with a release that handles private notes.

## Decision

1. **At-rest encryption is opt-in and real.** `WorkspaceKeyring` creates a random
   workspace key, wraps it with a PBKDF2-derived passphrase key, and wraps it again with a
   random recovery key. Only the salt and the two wrapped keys are persisted. Values are
   sealed with AES-GCM through `EncryptedKeyValueDriver`; the unlock gate and auto-lock
   clear the in-memory key.
2. **The agent is loopback-only and authenticated.** The default host is `127.0.0.1`.
   A per-install token is read from `NOTENTION_AGENT_TOKEN`, or generated into
   `data/agent-token` with mode `0600`. HTTP API, MCP, and WebSocket routes require the
   bearer token, the `x-notention-token` header, the query token, or the HttpOnly session
   cookie. Requests with an unknown `Origin` are rejected. JSON bodies are limited to
   1 MB and requests are rate-limited.
3. **Consequential MCP tools require approval.** `McpToolRegistry.execute` checks the
   guardrail, validates arguments, and creates an approval request for a consequential
   tool. The first call returns `{status: "pending", code: "approval_required"}`; the tool
   runs only after the request is approved and the client retries with its id. Approval
   and execution decisions go through `ActionApprovalManager` and the ledger.
4. **External skills are manifest-loaded.** `data/skills/manifest.json` lists each plugin
   with `file`, `sha256`, `author`, and non-empty `permissions`. Unlisted files, hash
   mismatches, TypeScript files, and plugins without permissions are denied. Dynamic
   imports happen only after verification.
5. **The threat model is a release gate.** This ADR and the checklist below must be
   reviewed before a release that claims trust.

## Assets and adversaries

| Asset | Why it matters |
|---|---|
| Note titles, bodies, properties | Private user content |
| Identity keys and recovery keys | Impersonation and decryption |
| Capability grants and approval ledger | Privilege and audit trail |
| Stored snapshots and backups | Copies of private content |

| Adversary | Capability |
|---|---|
| Malicious web origin | Cross-site requests to the local agent |
| Other local process | Read token file or hit open ports |
| Malicious skill plugin | Run code at agent startup |
| Lost or stolen device | Read unencrypted storage |
| Relay or peer | Receive a non-public share |

## Guarantees

- New writes through `useLocalForage` use ciphertext when encryption is enabled.
- A storage dump does not contain plaintext titles or note bodies.
- The agent does not listen on a non-loopback interface unless configured explicitly.
- Unauthenticated HTTP, MCP, and WebSocket requests fail.
- A consequential MCP tool cannot execute without an approved request.
- A plugin without a matching manifest entry and hash does not load.

## Non-guarantees

- Hashing tags is not confidentiality.
- At-rest encryption does not defend a compromised process, a hostile browser
  extension, or an unlocked session.
- A local agent is not automatically safe because it is local.
- The token file protects against other users only when file permissions are honored.
- There is no secure erase. Removing keys does not wipe storage media.
- Losing both the passphrase and the recovery key makes the workspace unrecoverable.
- Encryption covers values written after migration; files exported by the user are
  governed by the export format, not by local storage encryption.

## Proving tests

```text
pnpm --filter @notention/core exec vitest run src/storage/workspaceEncryption.test.ts
pnpm --filter @notention/agent exec vitest run src/tests/server/Auth.test.ts
pnpm --filter @notention/agent exec vitest run src/tests/server/McpApproval.test.ts
pnpm --filter @notention/agent exec vitest run src/tests/skills/PluginLoader.test.ts
pnpm --filter @notention/ui typecheck
```

## Release checklist

- [ ] `workspaceEncryption.test.ts` passes; a dump has no title or body.
- [ ] Wrong passphrase keeps the workspace locked; recovery key unlocks it.
- [ ] Failed migration restores legacy plaintext.
- [ ] `Auth.test.ts` passes; unauthenticated and unknown-origin requests fail.
- [ ] The agent log names the bound address and never the token.
- [ ] `McpApproval.test.ts` passes; `delete_note` needs an approved request id.
- [ ] `PluginLoader.test.ts` passes; unlisted, mismatched, and permissionless plugins are denied.
- [ ] README privacy claims match the tests above.
