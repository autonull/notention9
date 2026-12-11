# Notention — TODO49: Remaining work, reprioritized by usability (successor to TODO47)

**Created:** 2026-12-11 (continuation #48).
**This file is the single current plan.** TODO47 is frozen as the
historical record (continuations #38–#47, §1–§6); do not append to
it. TODO48 remains the preserved Development Opportunity Catalog
(untouched). TODO46/TODO45 remain frozen earlier history.

**Gate baseline (verified 2026-12-11, #47; carried, docs-only #48):**
`pnpm uisg check` CHECK OK (0 findings); `analyze --strict` 0;
optimize 315 tests (+4 skipped); core 1213 tests; UI tsc 0;
`typecheck:test` 0; UI batched suites pass; help-guided-actions +
completion direct 37/37 retries=0; help-system-completion matrix
1/1 (`matrix_00MXJGNCBYOI2MG7NQGT`); theme-matrix 10/10; combined
journeys+mobile single invocation 122 tests: 121 pass / 1 skipped
(keyboard conditional) / 0 fail retries=0; `pnpm loop latency`
14 events, n=1 p50 0.7s (seeded — instrument proof, not a
baseline; §1.6 below).

## Usability assessment (#48 audit — are we progressing towards it?)

Partly. #46/#47 fixed real defects (test-seed settings race;
mobile modal stacking — Reject is now a real tap). But the bulk
of TODO47 §6 remaining work was non-usability: governance
(Gate-3), measurement (latency), and dead paths with zero shipped
consumers (profile-resolver, `nostrService` unwired methods).
Audited usability gaps, in impact order:

1. **ES guided help is unreachable.** The shipped UI chrome is
   localized in 6 languages (`ui/src/i18n/index.ts:23`
   en/es/fr/de/zh/ar, `settings.language` string), but help
   hardcodes `defaultLocale: 'en'`, `supportedLocales: ['en']`
   (`ui/src/lib/helpConfig.ts:26`), `TopicLoader` fixes locale
   from config at construction (`core/src/help/TopicLoader.ts:24`)
   and fetches `/topics/<locale>/index.json`, and
   `ui/public/topics/` ships only `en/` — the 5 ES topics in
   `core/src/help/topics/es/` never reach the browser. An
   Español-selected user gets Spanish chrome with English help.
2. **Mobile tours hide their own effects.** At 390px the help
   panel is full-height 94vw (except the #47 modal-open
   compaction). Executor arrival actions click underlay
   controls programmatically (`StepExecutor` `acted.click()`),
   so tours complete in tests while a finger user sees step
   text describing actions that already happened invisibly
   behind the panel. Desktop (640px panel, underlay visible
   left) does not have this problem.
3. **`autoAdvance` topic flags are inert.** Topics declare
   `autoAdvance: true`; the shipped renderer wires no
   `onAutoAdvance` (manual-advance by design, #47), so the
   flags misdescribe every tour to maintainers. Low user
   impact; consolidation debt.
4. **Dead resolution/service paths** (profile-resolver,
   `nostrService` unwired methods): zero user impact until a
   consumer is picked. Their value is decide-or-delete hygiene,
   not features.

Conclusion: progress towards actual usability now depends on
items 1.1–1.2 below. Items 1.3–1.7 are decisions, hygiene,
measurement, and governance — schedule them as such, not as
feature work.

## Remaining work (priority order; size + exit gate per item)

### 1.1 ES guided-help wiring (S–M, decision first) — from TODO47 §6 item 6

Decide, then wire: derive help locale from the shipped language
setting (only `es` has topics; fr/de/zh/ar fallback behaviour is
part of the decision — per-topic EN fallback vs English help),
ship `ui/public/topics/es/` (index generation path to determine;
do not hand-write a divergent index), and define partial-
catalogue sidebar behaviour (5 ES topics vs 22 EN). No
test-only path exists; do not fake one.
**Exit:** a journey with `settings.language='es'` loads the ES
catalogue and completes an ES topic walk (e.g. connect-network,
which has an ES copy) at desktop and 390px; EN tours unchanged;
unknown-locale fallback behaves as decided.

### 1.2 Mobile guided-tour visibility (M, decision first) — new from #47 audit

On <640px the panel must stop hiding the underlay it instructs
about. Decide geometry (bottom sheet capped by height, narrower
panel, or peek behaviour), integrating with — and possibly
subsuming — the #47 modal-open top-bar rule while preserving
its simultaneous-reachability property (dialog actions and
tour Continue reachable at once, modal steps included).
**Exit:** a mobile guided journey asserts the acted-on control
and its shipped effect are visible outside the panel during
their step (geometry + hit-test, not just completion), manual
steps use real taps, and the #47 modal case (skill-management
Reject) stays green without DOM clicks. Desktop guided stay
37/37.

### 1.3 Profile-resolver path: pick a consumer or archive (decide, then S)

Unchanged trigger since TODO47 §1.7/#42: `useSeamStrategy` /
`useResolvedStrategy` / `profileRegistry.resolveStrategy` have
0 shipped `.tsx` consumers; the variant-selection path is done.
**Exit:** either a named shipped component consumes the
profile-selected strategy with an observable rendered
difference proven by a journey, or the path is archived
(archive-record precedent, consumer grep = 0). Grep obligation
at continuations touching contexts/profiles until then.

### 1.4 `nostrService` unwired methods: disposition per method (decide, then S)

`saveNote`/`subscribe`/`setUpsertCallback`/`findMatches` have
0 shipped callers (publish ships via `NostrNetworkProvider`;
re-verified #47). **Exit:** a recorded disposition per method —
named consumer design (relay-notes ingestion) implemented, or
dead method deleted with importer-grep evidence. No code until
the decision.

### 1.5 Inert `autoAdvance` flags (XS–S, mechanical)

Topics declare `autoAdvance: true`; `StepExecutor.ts:139` only
acts if `onAutoAdvance` is wired, and the renderer wires none
(manual advance is the shipped design, #47). Decide: strip the
flags from all topic copies (core en/es + ui en; schema field
stays) or record them reserved-with-reason. **Exit:** decision
executed; grep shows the decided state; guided+completion
37/37 and core help tests green. (Wiring real auto-advance is
a behaviour change across every tour — not this item.)

### 1.6 Time-to-first-match baseline (external data; no engineering owed)

Pairing proven #39, guarded by guided assertion; seeded n=1
p50 0.7s is instrument proof, not a baseline (re-checked #47).
**Exit:** real-user sessions forming a distribution (DataTab
journal export, or browser journal via `test/support/journal.ts`
fed by real shipped UI flows) before any ≤ golden-path-baseline
claim.

### 1.7 Gate-3-blocked carried items — do not start

Unchanged from TODO47 §1.8 / TODO46 §3.10–§3.11: P2.3
skeleton-fallback production import, TODO41 waiver accelerants,
864-note corpus fixture, README2 Tier 0–3 kernel gaps (catalogue
in TODO48; graph-only modelling allowed, kernel work is not).

## Verification commands (current at #47)

```sh
pnpm uisg check                                # the gate (0 findings)
pnpm uisg analyze --strict                     # must agree with check
pnpm --filter @notention/optimize test         # 315 tests (+4 skipped)
pnpm --filter @notention/core test             # 1213 tests
pnpm --filter @notention/ui test               # batched UI suites
pnpm --filter @notention/ui exec tsc --noEmit  # UI typecheck 0
pnpm --filter @notention/ui typecheck:test     # exit 0

# Guided help topics (shipped-effect assertions):
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts \
  test/journeys/help-guided-actions.spec.ts \
  test/journeys/help-system-completion.spec.ts --reporter=list

# Combined journeys+mobile in one invocation (--retries=0 for flakes):
pnpm --filter @notention/ui exec playwright test \
  --config test/playwright.config.ts \
  --project=journeys --project=mobile --retries=0 --reporter=list

# Help completion through the matrix runner:
pnpm uisg matrix --journeys help-system-completion \
  --contexts desktop --themes default --viewports desktop-1440
```

Journey tests need `--config test/playwright.config.ts` (owns the
dev-server webServer on :4199); running a spec without it fails
with connection-refused.

Efficiency rules (carried from TODO46/TODO47): reuse existing
journeys/commands, no new harness before Gate 3 without waiver,
assert shipped effects (testids/aria/formats) by regex step
numbers not exact totals, `pnpm uisg check` green after every
batch, an item is done only at its gate command/artifact.

## Acceptance criteria (remaining)

- ES help reachable as decided (§1.1 exit met by journey).
- Mobile tours show their effects (§1.2 exit met by journey).
- Profile-resolver decided + executed (§1.3): consumer journey
  proven, or path archived.
- `nostrService` methods dispositioned (§1.4), executed.
- `autoAdvance` flags dispositioned (§1.5), executed.
- Latency baseline claimed only with a real distribution (§1.6).
- `pnpm uisg check` green on a fresh tree after every batch.

Met criteria are not reopened (TODO47 §4: typecheck:test,
relatedTopics, templates insertion, chat identity, mobile
coverage, storybook-static, stacking #47, seed race #46);
Gate-3/Tier history lives in TODO46 §6 and TODO48.
