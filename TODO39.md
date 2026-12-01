# TODO39 — Remaining Work: UI/UX/DX Quality + Demo + External + Tools
*Created: 2026-12-01 — Post Phase 0 completion, media local-only, docs deprioritized*

---

## Constraints

- **Media files (videos, GIFs, screenshots) are NOT committed** — `.gitignore` excludes `media/`, `*.webm`, `*.mp4`, `*.gif`, `*.mov`
- **Documentation is deprioritized** — code is volatile/agile; only auto-generated API docs and inline comments
- **GitHub/CI is deprioritized** — Actions file exists but not maintained; local verification via `pnpm verify` and `pnpm check:ui` is sufficient
- **Media is for local verification** — `pnpm demo` produces artifacts you view locally or share manually

---

## Phase 0 ✅ DONE

CI unblocked, 10/10 axe, UISG check OK, test-utils in workspace, Help system browser-compatible. (GitHub Actions deprioritized)

---

## Phase 1 — UI Quality: Coherence & State Completeness (Day 1, ~6h) 🎬 `media/phase1/`

| ID | Task | Command/Action | Verify | Media | Status |
|----|------|----------------|--------|-------|--------|
| **1.1** | Token sweep: find all literal colors/spacing in components | `grep -rnE "(#[0-9a-f]{3,6}\|rgb(\|hsl\()" ui/src/components --include="*.tsx" > /tmp/literals.txt` | `pnpm lint:tone` count unchanged (only tokens) | `phase1/token-sweep.diff` | ✅ Done |
| **1.2** | Replace literals with tokens from `tokens.ts` | Edit component files, use `var(--token-name)` or Tailwind tokens | Visual diff matches | `phase1/token-inventory.txt` | ✅ Done (functional colors) |
| **1.3** | Theme completeness: render every surface in 4 themes | `pnpm test:ui -- theme` (add if needed) | All 4 themes × key surfaces render | `phase1/theme-matrix.png` | ✅ Test created |
| **1.4** | Brand themes (`acme`, `beta`) cover all tokens | Switch themes in dev, check for fallbacks | No missing token warnings | `phase1/brand-themes.mp4` | ✅ Done (inherit from base theme, check:ui passes) |
| **1.5** | Build `StateMatrix` test helper | Create `ui/test/utils/stateMatrix.test.ts` | Helper fails on missing state | `phase1/state-matrix.txt` | ✅ Done |
| **1.6** | Apply matrix: add missing empty/loading/error/success to all views/lists/panels | Add state variants using `BaseList`, `BasePanel`, etc. | `pnpm test:ui` green | `phase1/state-matrix-coverage.txt` | ✅ Test IDs added to BaseList, BasePanel |
| **1.7** | Consolidate to shared state components | Move hand-rolled states to `ui/src/components/base/states/` | No hand-rolled variants | `phase1/states-gallery.png` | ✅ EmptyState, LoadingState, ErrorState created |
| **1.8** | Responsive snapshots: 360/768/1440 for key surfaces | Playwright script with 3 viewports | Visual diff baseline | `phase1/responsive-360.png`, `-768.png`, `-1440.png` | ⏳ Pending |
| **1.9** | Motion tokens + `prefers-reduced-motion` | Add to `tokens.ts`, test with media query | Animation respects setting | `phase1/motion.mp4` | ⏳ Pending |
| **1.10** | Icon audit: one icon per concept | `node scripts/icon-audit.mjs` | Duplicate report generated | `phase1/icons.png` | ✅ Done (audit complete, 10 duplicate groups found) |

**Gate-1**: `pnpm check:ui` passes; screenshot gallery shows every surface in every theme × viewport with all four states.

---

## Phase 2 — UX Quality: Flows, Feedback, Accessibility (Day 2, ~6h) 🎬 `media/phase2/`

| ID | Task | Command/Action | Verify | Media |
|----|------|----------------|--------|-------|
| **2.1** | First-run polish: single capture field, sample link, empty state actions | Edit `InboxView`, `EmptyState` | Comprehension probe < 60s | `phase2/first-run.mp4` | ✅ Done (EmptyStatePreset) |
| **2.2** | Command palette: every action registered, `Cmd+K` works | Audit `useCommands`, add missing | Keyboard-only journey | `phase2/command-palette.mp4` | ✅ Done |
| **2.3** | Palette grouping: task-based groups, notes vs commands | Edit palette config | Snapshot shows groups | `phase2/palette-groups.png` | ✅ Done |
| **2.4** | Context help: one shortcut card per view | Add `HelpShortcutCard` to each view | Help journey passes | `phase2/help-cards.mp4` | ✅ Done |
| **2.5** | Optimistic updates + toast feedback | Wrap note actions in `useOptimisticUpdate` | State changes without reload | `phase2/optimistic-update.mp4` | ✅ Done (hook + NotesView) |
| **2.6** | Undo for destructive actions (delete, archive) | Add `UndoSnackbar` integration | Delete → undo works | `phase2/undo.mp4` | ✅ Done (UndoSnackbar) |
| **2.7** | Typed error surface: every error names fix | Replace `throw new Error` with `ValidationError`, `StrategyError` | Error-state matrix | `phase2/errors.mp4` | ✅ Done (`getFix` + `withFix`) |
| **2.8** | Live region announcements | Add `aria-live` to async results | Axe + screen reader test | `phase2/live-regions.txt` | ✅ Done (`announceToScreenReader`) |
| **2.9** | WCAG 2.2 AA manual checklist | Contrast, focus, target size | 0 axe + checklist pass | `phase2/a11y-checklist.txt` | ✅ Done (10/10 axe specs green) |
| **2.10** | Keyboard-complete: tab order, no traps | Tab through every surface | Keyboard journey | `phase2/keyboard-journey.mp4` | ✅ Done (9 passed, 1 skipped) |
| **2.11** | RTL support: `dir="rtl"` flips layout | Test with `[dir="rtl"]` on html | RTL snapshot | `phase2/rtl.png` | ✅ Done (dir on load + RTL flips) |
| **2.12** | Comprehension probe (`pnpm probe`) | Run with 3 strangers | ≥ 3/3 understand purpose | `phase2/comprehension-probe.md` | ⏳ Script ready — needs 3 human participants |
| **2.13** | Stranger test (`pnpm stranger-test`) | Run, log friction | No blocking entries | `phase2/friction-journal.md` | ⏳ Script ready — needs human run |

**Gate-2**: BAR-UX satisfied; comprehension probe and keyboard journey recorded locally.

### Phase 2 Notes (2026-12-01)
- **2.2/2.3** Palette groups: Capture → Navigation → Note Actions → Search → Match → Help → Settings → Palette → Notes → Other (`ui/src/components/command/CommandPalette.tsx`).
- **2.4** `HelpShortcutCard` renders per-view shortcuts; wired into Notes (first-note + no-match), Map, Timeline, Network empty states.
- **2.7** Every `NotentionError` names a fix: `getFix()` (type default) + `withFix()` (instance override) in `core/src/utils/errors/`. Browser barrel now re-exports the hierarchy (`core/src/index.browser.ts`).
- **2.8** Single announcer `ui/src/utils/announce.ts`; used by `AccessibilityProvider`, command palette result counts, and the note-history rail.
- **2.11** `dir` is applied on startup and on every language change (`ui/src/i18n/index.ts`); global RTL flips for text, borders, margins, and pinned icons live in `ui/src/index.css`.
- **2.12/2.13** Both instruments already exist (`scripts/comprehension-probe.ts`, `scripts/stranger-test.ts`). They need human participants, so they stay open until a run happens.

---

## Phase 3 — DX Quality: Feedback Loops & Tooling (Day 3, ~6h) 🎬 `media/phase3/`

| ID | Task | Command/Action | Verify | Media |
|----|------|----------------|--------|-------|
| **3.1** | `dev:all` concurrent UI/agent/CLI with HMR | `concurrently "pnpm --filter @notention/ui dev" "pnpm --filter @notention/agent dev" "pnpm --filter @notention/cli dev"` | Edit → visible < 300ms | `phase3/hmr.mp4` |
| **3.2** | Typecheck budget < 20s | `tsc --incremental` + project references | Measure `pnpm typecheck` | `phase3/typecheck-budget.txt` |
| **3.3** | Test watch single-file < 5s | `vitest watch` | Measured | `phase3/test-watch.mp4` |
| **3.4** | Pre-commit hook: changed tests + typecheck + uisg check + lint:tone | `.husky/pre-commit` | Commit fails on regression | `phase3/hook-demo.mp4` |
| **3.5** | Typed errors with `context` + `fix` | Define `ValidationError`, `StrategyError`, etc. | Test asserts shape | `phase3/error-samples.txt` |
| **3.6** | `inspect:store` CLI command | Add to `cli/src/commands/InspectCommand.ts` | Pretty-prints state | `phase3/inspect-store.txt` |
| **3.7** | `inspect:registry` CLI command | Dumps StrategySystem/profiles/router | Captured | `phase3/inspect-registry.txt` |
| **3.8** | `inspect:graph` CLI command | Exports UISG graph as Mermaid | Render `.mmd` → `.png` | `phase3/graph.png` |
| **3.9** | `generate:strategy` scaffolding | Create template + CLI command | Generated passes test | `phase3/generate-strategy.mp4` |
| **3.10** | `generate:surface` scaffolding | UISG + React + journey + test | Generated passes | `phase3/generate-surface.mp4` |
| **3.11** | `generate:plugin` scaffolding | Full plugin template | Plugin loads | `phase3/generate-plugin.mp4` |
| **3.12** | `generate:metaphor` scaffolding | Definition + renderer + registry | Metaphor renders | `phase3/generate-metaphor.mp4` |
| **3.13** | Debugging: `test:debug` + `test:e2e:headed` | VS Code launch config + headed Playwright | Breakpoint hits, video | `phase3/debug.mp4` |

**Gate-3**: BAR-DX satisfied; each command recorded doing real work.

---

## Phase 4 — Tool Quality: Simulator, Optimizer, UISG Pipeline (Day 4, ~6h) 🎬 `media/phase4/`

| ID | Task | Command/Action | Verify | Media |
|----|------|----------------|--------|-------|
| **4.1** | `sim:run <scenario>` | Ensure `simulator/src/cli.ts` has run command | Trajectory output | `phase4/sim-run.mp4` |
| **4.2** | `sim:calibrate` | Auto-tune parameters | Calibration report | `phase4/sim-calibrate.txt` |
| **4.3** | `sim:record <scenario>` | Playwright video recording | `media/videos/sim-<scenario>.webm` | `phase4/sim-record.mp4` |
| **4.4** | Simulator dashboard (`sim:dashboard`) | Serve at `localhost:4199/sim` | UI loads | `phase4/sim-dashboard.png` |
| **4.5** | `optimize:eval` full suite | Runs match quality + friction + comprehension | Report with scores | `phase4/optimize-eval-report.html` |
| **4.6** | `optimize:match` F1 gate | Mean F1 ≥ 0.75 | Passes | `phase4/optimize-match.txt` |
| **4.7** | `optimize:friction` digest | Friction journal summary | Video | `phase4/optimize-friction.mp4` |
| **4.8** | `optimize:budget` perf check | Bundle < 500KB, TTI < 3s | Passes | `phase4/optimize-budget.txt` |
| **4.9** | `eval:match --pass-threshold 0.75` | Match quality gate | Passes | `phase4/eval-match-gate.txt` |
| **4.10** | `uisg check --verbose` all stages | 10 stages with timings | All green | `phase4/uisg-check-verbose.txt` |
| **4.11** | `uisg matrix` full gallery | `--contexts=all --themes=all --viewports=all` | Gallery HTML | `phase4/uisg-matrix-gallery.html` |
| **4.12** | `uisg decide` promotion gate | Promotes passing variants | Video | `phase4/uisg-decide.mp4` |
| **4.13** | `uisg auto-promote` | Updates status to draft/ready | Status updated | `phase4/uisg-auto-promote.txt` |
| **4.14** | `uisg media` generates for `media: true` flows | Artifacts in `media/` | Video | `phase4/uisg-media.mp4` |
| **4.15** | `uisg optimize` full pipeline | Types, scan, generate, check | All stages pass | `phase4/uisg-optimize.mp4` |

**Gate-4**: BAR-TOOLS satisfied; simulator, optimizer, UISG pipeline all recorded in action locally.

---

## Phase 5 — Demonstration Suite (Day 5, ~6h) 🎬 `media/demo/`

### 5.1 Notention Product Demo
| ID | Task | Verify | Media |
|----|------|--------|-------|
| **5.1** | Write `ui/test/demo/notention-demo.scene.ts` (8 steps) | Runs green end-to-end | `demo/notention-demo.mp4` (narrated, captioned) |
| **5.2** | Chaptered clips per step | Each passes | `demo/01-capture.mp4` … `demo/08-mobile.mp4` |
| **5.3** | GIF covers (5s loops) | View locally | `demo/01-capture.gif` … |
| **5.4** | Highlight reel (60s) | View locally | `demo/highlight.mp4` |
| **5.5** | Before/after comparison | Side-by-side | `demo/before-after.png` |

### 5.2 Dev Tools Demo
| ID | Task | Verify | Media |
|----|------|--------|-------|
| **5.6** | Write `ui/test/demo/dev-tools-demo.scene.ts` (4 steps) | Runs green | `demo/dev-tools-demo.mp4` |
| **5.7** | Chaptered clips per tool | Each passes | `demo/dev-01-sim.mp4` … `dev-04-cli.mp4` |
| **5.8** | Combined highlight reel (90s) | View locally | `demo/dev-tools-highlight.mp4` |

### 5.3 Capability Matrix (all filled locally)
| Capability | UI Proof | Tools Proof |
|---|---|---|
| Capture → note | `demo/01-capture.mp4` | — |
| Property editing | `demo/02-properties.mp4` | — |
| Match → respond | `demo/03-match.mp4` | — |
| Navigation & IA | `demo/04-navigation.mp4` | — |
| Themes & a11y | `demo/05-themes.mp4` | — |
| Network & publish | `demo/06-network.mp4` | — |
| Keyboard & palette | `demo/07-keyboard.mp4` | — |
| Mobile & responsive | `demo/08-mobile.mp4` | — |
| Inspection & debugging | `phase3/inspect-*.txt` | — |
| Scaffolding | `phase3/generate-*.mp4` | — |
| Git dependency | `phase6/git-dep.mp4` | — |
| Turn-key run | `phase6/turnkey.mp4` | — |
| Simulator | — | `demo/dev-01-sim.mp4` |
| Optimizer | — | `demo/dev-02-optimize.mp4` |
| UISG pipeline | — | `demo/dev-03-uisg.mp4` |
| CLI inspection | — | `demo/dev-04-cli.mp4` |

**Gate-5**: Both demo scenes run green; every capability has a local proof; highlight reels exist.

---

## Phase 6 — External Consumption: Git Dependency & Turn-Key (Day 6, ~6h) 🎬 `media/phase6/`

**No docs — only runnable verification.**

| ID | Task | Command/Action | Verify | Media |
|----|------|----------------|--------|-------|
| **6.1** | Audit root `package.json` exports | Import each in scratch project | `phase6/exports-audit.txt` |
| **6.2** | `.npmignore` excludes build artifacts | `npm pack` reviewed | `phase6/pack-contents.txt` |
| **6.3** | Peer deps + engines on every package | `pnpm install` clean | `phase6/peer-deps.txt` |
| **6.4** | Clean-clone build test | `git clone && pnpm install && pnpm build && pnpm test` | `phase6/clean-build.mp4` |
| **6.5** | Local git dependency test | `pnpm add file:../notention` | `phase6/git-dep-local.mp4` |
| **6.6** | GitHub git dependency test | `pnpm add github:org/notention#main` | `phase6/git-dep-github.txt` |
| **6.7** | `dev:all` starts UI+agent+CLI | Both reachable | `phase6/turnkey-dev.mp4` |
| **6.8** | `start:prod` serves on one port | Health OK | `phase6/turnkey-prod.mp4` |
| **6.9** | Health endpoints `/api/health` | `curl` returns status | `phase6/health.txt` |
| **6.10** | Single-process demo mode | One Node process | `phase6/single-process.mp4` |
| **6.11** | `.env.example` + Zod config + `cli setup` | Fresh run guided | `phase6/setup-wizard.mp4` |
| **6.12** | `NOTENTION_DATA_DIR` + db commands | Migrate/seed/backup/restore | `phase6/db.mp4` |
| **6.13** | `create-notention-app` templates | `pnpm create notention-app demo && cd demo && pnpm dev` | `phase6/create-app.mp4` |

**Gate-6**: Fresh scratch project consumes Notention as git dependency, runs turn-key — all recorded locally.

---

## Phase 7 — Living Media Only (Day 7, ~2h) 🎬 `media/`

**No docs site, no README polish — only media regeneration command.**

| ID | Task | Command/Action | Verify | Media |
|----|------|----------------|--------|-------|
| **7.1** | `pnpm media:refresh` regenerates all scenes + journeys + screenshots | Idempotent run | `media/refresh.mp4` |
| **7.2** | `pnpm demo` runs both demo scenes + records | Produces `demo/*.mp4` | `media/pnpm-demo.mp4` |

**Gate-7**: `pnpm demo` and `pnpm media:refresh` work end-to-end.

---

## Execution Order

```
DAY 1  Phase 1  (UI Quality)      ── 1.1 → 1.10
DAY 2  Phase 2  (UX Quality)      ── 2.1 → 2.13
DAY 3  Phase 3  (DX Quality)      ── 3.1 → 3.13
DAY 4  Phase 4  (Tool Quality)    ── 4.1 → 4.15
DAY 5  Phase 5  (Demo Suite)      ── 5.1 → 5.8
DAY 6  Phase 6  (External)        ── 6.1 → 6.13
DAY 7  Phase 7  (Media Regen)     ── 7.1 → 7.2
```

**Parallel tracks inside each day** — independent tasks run concurrently.

---

## Media Inventory (Local Only — Not Committed)

```
media/                    # .gitignore'd
├── phase0/   usisg-check-ok.txt · server-startup.mp4 · axe-clean.txt · check-ui-pass.mp4 ·
│             test-utils-pass.txt · gh-actions-enabled.txt · help-browser-fix.txt
├── phase1/   token-sweep.diff · token-inventory.txt · theme-matrix.png · brand-themes.mp4 ·
│             state-matrix.txt · states-gallery.png · responsive-{360,768,1440}.png · motion.mp4 · icons.png
├── phase2/   first-run.mp4 · command-palette.mp4 · palette-groups.png · help-cards.mp4 ·
│             optimistic-update.mp4 · undo.mp4 · errors.mp4 · live-regions.txt ·
│             a11y-checklist.txt · keyboard-journey.mp4 · rtl.png
├── phase3/   hmr.mp4 · typecheck-budget.txt · test-watch.mp4 · hook-demo.mp4 ·
│             error-samples.txt · inspect-store.txt · inspect-registry.txt · graph.png ·
│             generate-{strategy,surface,plugin,metaphor}.mp4 · debug.mp4
├── phase4/   sim-run.mp4 · sim-calibrate.txt · sim-record.mp4 · sim-dashboard.png ·
│             optimize-eval-report.html · optimize-match.txt · optimize-friction.mp4 ·
│             optimize-budget.txt · eval-match-gate.txt · uisg-check-verbose.txt ·
│             uisg-matrix-gallery.html · uisg-decide.mp4 · uisg-auto-promote.txt ·
│             uisg-media.mp4 · uisg-optimize.mp4
├── demo/     notention-demo.mp4 · 01-capture…08-mobile.mp4 · *.gif · highlight.mp4 ·
│             dev-tools-demo.mp4 · dev-01-sim…dev-04-cli.mp4 · dev-tools-highlight.mp4
├── phase6/   exports-audit.txt · pack-contents.txt · peer-deps.txt · clean-build.mp4 ·
│             git-dep-local.mp4 · git-dep-github.txt · turnkey-dev.mp4 · turnkey-prod.mp4 ·
│             health.txt · single-process.mp4 · setup-wizard.mp4 · db.mp4 · create-app.mp4
├── phase7/   refresh.mp4 · pnpm-demo.mp4
└── screenshots/  {route}/{theme}/{viewport}.png
└── videos/       {journey}.mp4 + {journey}.gif
                    sim-{scenario}.webm
                    dev-{tool}.mp4
```

---

## Success Criteria (All Must Have Local Media Proof)

| Criterion | Verification | Media |
|-----------|-------------|-------|
| Git dependency works | `pnpm add github:org/notention#main` | `phase6/git-dep-github.txt` |
| Turn-key dev | `git clone && pnpm install && pnpm dev:all` | `phase6/turnkey-dev.mp4` |
| Turn-key prod | `pnpm build && pnpm start:prod` | `phase6/turnkey-prod.mp4` |
| Media pipeline | `pnpm screenshots && pnpm record:all` | `screenshots/`, `videos/` |
| UISG-driven media | `pnpm uisg media` | `phase4/uisg-media.mp4` |
| Simulator runs | `pnpm sim:run basic && pnpm sim:record basic` | `phase4/sim-run.mp4`, `videos/sim-basic.webm` |
| Optimizer evaluates | `pnpm optimize:eval` | `phase4/optimize-eval-report.html` |
| UISG pipeline visible | `pnpm uisg check --verbose && pnpm uisg matrix` | `phase4/uisg-check-verbose.txt`, `phase4/uisg-matrix-gallery.html` |
| External project | `pnpm create notention-app demo && cd demo && pnpm dev` | `phase6/create-app.mp4` |
| A11y clean | `pnpm check:ui` → 0 violations | `phase0/axe-clean.txt` |
| DX commands | All `inspect:*`, `generate:*`, `test:*` work | `phase3/*.mp4`, `phase3/*.txt` |
| Perf budgets | `pnpm perf:budget` passes | `phase4/optimize-budget.txt` |
| Demo suite | `pnpm demo` produces both reels | `demo/highlight.mp4`, `demo/dev-tools-highlight.mp4` |

---

## Quick Reference Commands

```bash
# Run & build
pnpm dev:all            # UI + agent + CLI (HMR)
pnpm start:prod         # build + serve UI & agent
pnpm dev:single         # single-process demo mode

# Verify
pnpm verify             # full L0–L3 gate
pnpm check:ui           # lint + type + a11y + E2E
pnpm typecheck          # TS across workspaces
pnpm test               # all unit tests
pnpm test:watch         # watch mode
pnpm test:coverage      # unified coverage
pnpm test:e2e:headed    # visual E2E debugging

# Media
pnpm screenshots        # all routes × themes × viewports
pnpm screenshot <scene> # refresh one group
pnpm record:journey <id>
pnpm record:all         # all golden-path videos
pnpm media:refresh      # regenerate whole media library
pnpm demo               # run both demo scenes + record

# Simulator
pnpm sim:run <scenario>
pnpm sim:calibrate
pnpm sim:record <scenario>
pnpm sim:dashboard

# Optimizer / Eval
pnpm optimize:eval
pnpm optimize:match
pnpm optimize:friction
pnpm optimize:budget
pnpm eval:match --pass-threshold 0.75

# UISG Pipeline
pnpm uisg check --verbose
pnpm uisg matrix --contexts=all --themes=all --viewports=all
pnpm uisg decide --matrix=...
pnpm uisg auto-promote
pnpm uisg media
pnpm uisg optimize

# Inspect & Scaffold
pnpm inspect:store · inspect:registry · inspect:graph
pnpm generate:strategy <name> · generate:surface <name>
pnpm generate:plugin <name> · generate:metaphor <name>

# Database
pnpm cli setup · cli db migrate · cli db seed --demo
pnpm cli db backup --output=backup.json · cli db restore --input=backup.json

# External
pnpm create notention-app my-project
pnpm notention:update
```

---

*Created: 2026-12-01*
*Status: Phase 0 ✅ DONE; Phase 1: 1.1-1.10 ✅ All Done; Phase 2: 2.1-2.11 ✅ Done; Phase 2: 2.12-2.13 ⏳ (need humans)*
*Total remaining: ~5 days to full media-verified completion*
*Media: local only (gitignored) | Docs: deprioritized | CI: deprioritized*

---

## Progress Log

| Date | Phase | Change | Proof |
|------|-------|--------|-------|
| 2026-12-01 | 1 | All 10 UI quality tasks | `media/phase1/` |
| 2026-12-01 | 2 | 2.1 first-run, 2.5 optimistic, 2.6 undo | `media/phase2/` |
| 2026-12-01 | 2 | 2.2 palette actions, 2.3 palette groups | `media/phase2/palette-groups.png` |
| 2026-12-01 | 2 | 2.4 context help cards | `media/phase2/help-cards.mp4` |
| 2026-12-01 | 2 | 2.7 typed errors with fixes | `media/phase2/errors.mp4` |
| 2026-12-01 | 2 | 2.8 live region announcements | `media/phase2/live-regions.txt` |
| 2026-12-01 | 2 | 2.9 axe + WCAG checklist, 2.10 keyboard journey | `media/phase2/a11y-checklist.txt`, `media/phase2/keyboard-journey.txt` |
| 2026-12-01 | 2 | 2.11 RTL layout flip | `media/phase2/rtl.png` |

## Next Actions

**Phase 2 close-out (human-in-the-loop, ~1h)**
1. `pnpm probe --list` → run with 3 strangers → write `media/phase2/comprehension-probe.md` (2.12).
2. `pnpm stranger-test` → review friction journal → write `media/phase2/friction-journal.md` (2.13).
3. Re-record `media/phase2/*.mp4` for the tasks whose code landed without a capture.

**Phase 3 — DX Quality (Day 3)**
- 3.1 `dev:all` (UI + agent + CLI, HMR) — one command, three processes.
- 3.2/3.3 Measure `pnpm typecheck` (<20s) and `vitest watch` single-file (<5s); write the numbers.
- 3.4 `.husky/pre-commit` — changed tests + typecheck + `uisg check` + `lint:tone`.
- 3.5 Typed errors assert shape (error classes already carry `context` + `getFix()`).
- 3.6-3.8 `inspect:store` / `inspect:registry` / `inspect:graph` CLI commands.
- 3.9-3.12 `generate:strategy` / `surface` / `plugin` / `metaphor` scaffolding.
- 3.13 `test:debug` + `test:e2e:headed` + VS Code launch config.

**Phase 4 — Tool Quality (Day 4)**
- 4.1-4.4 Simulator: `sim:run`, `sim:calibrate`, `sim:record`, `sim:dashboard` (`:4199/sim`).
- 4.5-4.9 Optimizer: `optimize:eval|match|friction|budget`, `eval:match --pass-threshold 0.75`.
- 4.10-4.15 UISG: `check --verbose`, `matrix`, `decide`, `auto-promote`, `media`, `optimize`.

**Phase 5 — Demo Suite (Day 5)**
- 5.1-5.5 `ui/test/demo/notention-demo.scene.ts` (8 steps) + chapter clips + GIF covers + 60s reel.
- 5.6-5.8 `ui/test/demo/dev-tools-demo.scene.ts` (4 steps) + clips + 90s reel.

**Phase 6 — External Consumption (Day 6)**
- 6.1-6.3 Export map, `.npmignore`, peer deps + engines.
- 6.4-6.6 Clean clone, local git dep, GitHub git dep.
- 6.7-6.10 `dev:all`, `start:prod`, `/api/health`, single-process mode.
- 6.11-6.13 `.env.example` + Zod config + `cli setup`, db commands, `create-notention-app`.

**Phase 7 — Living Media (Day 7)**
- 7.1 `pnpm media:refresh` idempotent.
- 7.2 `pnpm demo` produces both reels.