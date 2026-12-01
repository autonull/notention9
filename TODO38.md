# TODO38 — A Usable, Useful, Demonstrable Notention
*Revised: 2026-12-01 — Core functionality first, docs deprioritized, media local-only*

---

## The One-Sentence Goal

**A stranger runs it turn-key, adds it as a git dependency, extends it, and uses the dev tools — with proof captured locally at every step.**

---

## Important Constraints

- **Media files (videos, GIFs, screenshots) are NOT committed to git** — `.gitignore` excludes `media/`, `*.webm`, `*.mp4`, `*.gif`, `*.mov`
- **Documentation is deprioritized** — code is volatile/agile; docs rot fast. Only auto-generated API docs and inline code comments.
- **GitHub/CI is deprioritized** — Actions file exists but not maintained; local verification via `pnpm verify` and `pnpm check:ui` is sufficient.
- **Media is for local verification and manual sharing** — `pnpm demo` produces artifacts you view locally or share manually.
- **Focus: working code, passing tests, runnable commands** — not polished docs or CI pipelines.

---

## Quality Bars (Definition of Done)

Every task serves one of three measurable bars. A phase is done when its bar is *demonstrated by local media*, not merely asserted.

### BAR-UI — Visual coherence
| # | Criterion | Measure |
|---|-----------|---------|
| UI-1 | One source of visual truth | 0 literal color/spacing values outside `ui/src/styles/tokens.ts` + `*.css` variables |
| UI-2 | Every surface has all four states | empty · loading · error · success present for every view, list, panel, and field |
| UI-3 | Every theme is complete | light · dark · high-contrast · 2 brand themes render every surface without missing tokens |
| UI-4 | Responsive at three tiers | 360 (mobile) · 768 (tablet) · 1440 (desktop), no overflow, no clipped action |
| UI-5 | One icon and one verb per concept | no duplicate "New Note"/"Create"/"Respond" affordances on a surface |

### BAR-UX — Usable and discoverable
| # | Criterion | Measure |
|---|-----------|---------|
| UX-1 | First-run to first-value < 60s | Stranger captures a note and sees a match with no help |
| UX-2 | Every action gives feedback | pending → success/failure in < 100ms perceived; destructive actions undoable |
| UX-3 | Keyboard-complete | every action reachable by keyboard; `Cmd/Ctrl+K` palette covers all commands |
| UX-4 | Accessible | WCAG 2.2 AA: axe 0 serious/critical, focus visible, 4.5:1 contrast, live regions announce |
| UX-5 | Recoverable | every error message names the fix; no dead ends |

### BAR-DX — Ergonomic to build on
| # | Criterion | Measure |
|---|-----------|---------|
| DX-1 | One command to run | `pnpm dev:all` and `pnpm start:prod` both work from a clean clone |
| DX-2 | Fast feedback | HMR < 300ms; `pnpm typecheck` < 20s; single test file < 5s |
| DX-3 | Actionable errors | every thrown error is typed, contextual, and suggests the fix |
| DX-4 | Safe changes | changed-file tests + typecheck + UISG check run before commit (hook) |
| DX-5 | Extensible by example | `pnpm generate:{strategy,surface,plugin,metaphor}` produces a working example |

### BAR-TOOLS — Dev tools observable
| # | Criterion | Measure |
|---|-----------|---------|
| T-1 | Simulator runs & records | `pnpm sim:run` produces video of agent simulation |
| T-2 | Optimizer evaluates UISG | `pnpm optimize:eval` produces report + screenshots |
| T-3 | UISG pipeline visible | `pnpm uisg check --verbose` shows all stages; `pnpm uisg matrix` produces gallery |

---

## Phase 0 — Clear the Gate (Day 0, ~3h) 🎬 `media/phase0/` ✅ **DONE**

| ID | Task | Status | Media (local) |
|----|------|--------|---------------|
| 0.1 | Clean UISG graph (remove 17 stale journeys, 9 stale strategies) | ✅ | `media/phase0/uisg-check-ok.txt` |
| 0.2 | Fix Playwright webServer (dev server starts reliably) | ✅ | `media/phase0/server-startup.mp4` |
| 0.3 | Fix axe violations (10 tests now pass) | ✅ | `media/phase0/axe-clean.txt` |
| 0.4 | Add test-utils to pnpm workspace | ✅ | `media/phase0/test-utils-pass.txt` |
| 0.5 | Fix Help system browser compatibility (fs.readdir, missing exports) | ✅ | `media/phase0/help-browser-fix.txt` |
| 0.6 | Run full `check:ui` (10/11 golden path + 10/10 axe) | ✅ | `media/phase0/check-ui-pass.mp4` |

**Gate-0**: `pnpm verify` passes end-to-end; `pnpm check:ui` 10/11 golden path + 10/10 axe. **Media captured locally.**

---

## Phase 1 — UI Quality: Coherence & State Completeness (Day 1) 🎬 `media/phase1/`

| ID | Task | Verify | Media |
|----|------|--------|-------|
| 1.1 | Token sweep: find all literal colors/spacing in components | `pnpm lint:tone` count unchanged (only tokens) | `phase1/token-sweep.diff` |
| 1.2 | Replace literals with tokens from `tokens.ts` | Visual diff matches | `phase1/token-inventory.txt` |
| 1.3 | Theme completeness: render every surface in 4 themes | All 4 themes × key surfaces render | `phase1/theme-matrix.png` |
| 1.4 | Brand themes (`acme`, `beta`) cover all tokens | No missing token warnings | `phase1/brand-themes.mp4` |
| 1.5 | Build `StateMatrix` test helper | Helper fails on missing state | `phase1/state-matrix.txt` |
| 1.6 | Apply matrix: add missing empty/loading/error/success to all views/lists/panels | `pnpm test:ui` green | `phase1/state-matrix-coverage.txt` |
| 1.7 | Consolidate to shared state components | No hand-rolled variants | `phase1/states-gallery.png` |
| 1.8 | Responsive snapshots: 360/768/1440 for key surfaces | Visual diff baseline | `phase1/responsive-360.png`, `-768.png`, `-1440.png` |
| 1.9 | Motion tokens + `prefers-reduced-motion` | Animation respects setting | `phase1/motion.mp4` |
| 1.10 | Icon audit: one icon per concept | No duplicate affordances | `phase1/icons.png` |

**Gate-1**: `pnpm check:ui` passes; screenshot gallery shows every surface in every theme × viewport with all four states.

---

## Phase 2 — UX Quality: Flows, Feedback, Accessibility (Day 2) 🎬 `media/phase2/`

| ID | Task | Verify | Media |
|----|------|--------|-------|
| 2.1 | First-run polish: single capture field, sample link, empty state actions | Comprehension probe < 60s | `phase2/first-run.mp4` |
| 2.2 | Command palette: every action registered, `Cmd+K` works | Keyboard-only journey | `phase2/command-palette.mp4` |
| 2.3 | Palette grouping: task-based groups, notes vs commands | Snapshot shows groups | `phase2/palette-groups.png` |
| 2.4 | Context help: one shortcut card per view | Help journey passes | `phase2/help-cards.mp4` |
| 2.5 | Optimistic updates + toast feedback | State changes without reload | `phase2/optimistic-update.mp4` |
| 2.6 | Undo for destructive actions (delete, archive) | Delete → undo works | `phase2/undo.mp4` |
| 2.7 | Typed error surface: every error names fix | Error-state matrix | `phase2/errors.mp4` |
| 2.8 | Live region announcements | Axe + screen reader test | `phase2/live-regions.txt` |
| 2.9 | WCAG 2.2 AA manual checklist | 0 axe + checklist pass | `phase2/a11y-checklist.txt` |
| 2.10 | Keyboard-complete: tab order, no traps | Keyboard journey | `phase2/keyboard-journey.mp4` |
| 2.11 | RTL support: `dir="rtl"` flips layout | RTL snapshot | `phase2/rtl.png` |
| 2.12 | Comprehension probe (`pnpm probe`) | ≥ 3/3 understand purpose | `phase2/comprehension-probe.md` |
| 2.13 | Stranger test (`pnpm stranger-test`) | No blocking entries | `phase2/friction-journal.md` |

**Gate-2**: BAR-UX satisfied; comprehension probe and keyboard journey recorded locally.

---

## Phase 3 — DX Quality: Feedback Loops & Tooling (Day 3) 🎬 `media/phase3/`

| ID | Task | Verify | Media |
|----|------|--------|-------|
| 3.1 | `dev:all` concurrent UI/agent/CLI with HMR | Edit → visible < 300ms | `phase3/hmr.mp4` |
| 3.2 | Typecheck budget < 20s | Measure `pnpm typecheck` | `phase3/typecheck-budget.txt` |
| 3.3 | Test watch single-file < 5s | Measured | `phase3/test-watch.mp4` |
| 3.4 | Pre-commit hook: changed tests + typecheck + uisg check + lint:tone | Commit fails on regression | `phase3/hook-demo.mp4` |
| 3.5 | Typed errors with `context` + `fix` | Test asserts shape | `phase3/error-samples.txt` |
| 3.6 | `inspect:store` CLI command | Pretty-prints state | `phase3/inspect-store.txt` |
| 3.7 | `inspect:registry` CLI command | Dumps StrategySystem/profiles/router | `phase3/inspect-registry.txt` |
| 3.8 | `inspect:graph` CLI command | Exports UISG graph as Mermaid | `phase3/graph.png` |
| 3.9 | `generate:strategy` scaffolding | Generated passes test | `phase3/generate-strategy.mp4` |
| 3.10 | `generate:surface` scaffolding | Generated passes | `phase3/generate-surface.mp4` |
| 3.11 | `generate:plugin` scaffolding | Plugin loads | `phase3/generate-plugin.mp4` |
| 3.12 | `generate:metaphor` scaffolding | Metaphor renders | `phase3/generate-metaphor.mp4` |
| 3.13 | Debugging: `test:debug` + `test:e2e:headed` | Breakpoint hits, video | `phase3/debug.mp4` |

**Gate-3**: BAR-DX satisfied; each command recorded doing real work.

---

## Phase 4 — Tool Quality: Simulator, Optimizer, UISG Pipeline (Day 4) 🎬 `media/phase4/`

| ID | Task | Verify | Media |
|----|------|--------|-------|
| 4.1 | `sim:run <scenario>` | Trajectory output | `phase4/sim-run.mp4` |
| 4.2 | `sim:calibrate` | Calibration report | `phase4/sim-calibrate.txt` |
| 4.3 | `sim:record <scenario>` | `media/videos/sim-<scenario>.webm` | `phase4/sim-record.mp4` |
| 4.4 | Simulator dashboard (`sim:dashboard`) | UI loads | `phase4/sim-dashboard.png` |
| 4.5 | `optimize:eval` full suite | Report with scores | `phase4/optimize-eval-report.html` |
| 4.6 | `optimize:match` F1 gate | Mean F1 ≥ 0.75 | `phase4/optimize-match.txt` |
| 4.7 | `optimize:friction` digest | Friction journal summary | `phase4/optimize-friction.mp4` |
| 4.8 | `optimize:budget` perf check | Bundle < 500KB, TTI < 3s | `phase4/optimize-budget.txt` |
| 4.9 | `eval:match --pass-threshold 0.75` | Match quality gate | `phase4/eval-match-gate.txt` |
| 4.10 | `uisg check --verbose` all stages | All green | `phase4/uisg-check-verbose.txt` |
| 4.11 | `uisg matrix` full gallery | Gallery HTML | `phase4/uisg-matrix-gallery.html` |
| 4.12 | `uisg decide` promotion gate | Promotes passing variants | `phase4/uisg-decide.mp4` |
| 4.13 | `uisg auto-promote` | Status updated | `phase4/uisg-auto-promote.txt` |
| 4.14 | `uisg media` generates for `media: true` flows | Artifacts in `media/` | `phase4/uisg-media.mp4` |
| 4.15 | `uisg optimize` full pipeline | All stages pass | `phase4/uisg-optimize.mp4` |

**Gate-4**: BAR-TOOLS satisfied; simulator, optimizer, UISG pipeline all recorded in action locally.

---

## Phase 5 — Demonstration Suite (Day 5) 🎬 `media/demo/`

### 5.1 Notention Product Demo
| ID | Task | Verify | Media |
|----|------|--------|-------|
| 5.1 | Write `ui/test/demo/notention-demo.scene.ts` (8 steps) | Runs green end-to-end | `demo/notention-demo.mp4` (narrated, captioned) |
| 5.2 | Chaptered clips per step | Each passes | `demo/01-capture.mp4` … `demo/08-mobile.mp4` |
| 5.3 | GIF covers (5s loops) | View locally | `demo/01-capture.gif` … |
| 5.4 | Highlight reel (60s) | View locally | `demo/highlight.mp4` |
| 5.5 | Before/after comparison | Side-by-side | `demo/before-after.png` |

### 5.2 Dev Tools Demo
| ID | Task | Verify | Media |
|----|------|--------|-------|
| 5.6 | Write `ui/test/demo/dev-tools-demo.scene.ts` (4 steps) | Runs green | `demo/dev-tools-demo.mp4` |
| 5.7 | Chaptered clips per tool | Each passes | `demo/dev-01-sim.mp4` … `dev-04-cli.mp4` |
| 5.8 | Combined highlight reel (90s) | View locally | `demo/dev-tools-highlight.mp4` |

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

## Phase 6 — External Consumption: Git Dependency & Turn-Key (Day 6) 🎬 `media/phase6/`

**No docs — only runnable verification.**

| ID | Task | Verify | Media |
|----|------|--------|-------|
| 6.1 | Audit root `package.json` exports | Import each in scratch project | `phase6/exports-audit.txt` |
| 6.2 | `.npmignore` excludes build artifacts | `npm pack` reviewed | `phase6/pack-contents.txt` |
| 6.3 | Peer deps + engines on every package | `pnpm install` clean | `phase6/peer-deps.txt` |
| 6.4 | Clean-clone build test | `git clone && pnpm install && pnpm build && pnpm test` | `phase6/clean-build.mp4` |
| 6.5 | Local git dependency test | `pnpm add file:../notention` | `phase6/git-dep-local.mp4` |
| 6.6 | GitHub git dependency test | `pnpm add github:org/notention#main` | `phase6/git-dep-github.txt` |
| 6.7 | `dev:all` starts UI+agent+CLI | Both reachable | `phase6/turnkey-dev.mp4` |
| 6.8 | `start:prod` serves on one port | Health OK | `phase6/turnkey-prod.mp4` |
| 6.9 | Health endpoints `/api/health` | `curl` returns status | `phase6/health.txt` |
| 6.10 | Single-process demo mode | One Node process | `phase6/single-process.mp4` |
| 6.11 | `.env.example` + Zod config + `cli setup` | Fresh run guided | `phase6/setup-wizard.mp4` |
| 6.12 | `NOTENTION_DATA_DIR` + db commands | Migrate/seed/backup/restore | `phase6/db.mp4` |
| 6.13 | `create-notention-app` templates | `pnpm create notention-app demo && cd demo && pnpm dev` | `phase6/create-app.mp4` |

**Gate-6**: Fresh scratch project consumes Notention as git dependency, runs turn-key — all recorded locally.

---

## Phase 7 — Living Media Only (Day 7, ~2h) 🎬 `media/`

**No docs site, no README polish — only media regeneration command.**

| ID | Task | Verify | Media |
|----|------|--------|-------|
| 7.1 | `pnpm media:refresh` regenerates all scenes + journeys + screenshots | Idempotent run | `media/refresh.mp4` |
| 7.2 | `pnpm demo` runs both demo scenes + records | Produces `demo/*.mp4` | `media/pnpm-demo.mp4` |

**Gate-7**: `pnpm demo` and `pnpm media:refresh` work end-to-end.

---

## Execution Order

```
DAY 0  ✅  Phase 0  (Gate 0: CI green)
DAY 1  ──  Phase 1  (UI Quality)      ── 1.1 → 1.10
DAY 2  ──  Phase 2  (UX Quality)      ── 2.1 → 2.13
DAY 3  ──  Phase 3  (DX Quality)      ── 3.1 → 3.13
DAY 4  ──  Phase 4  (Tool Quality)    ── 4.1 → 4.15
DAY 5  ──  Phase 5  (Demo Suite)      ── 5.1 → 5.8
DAY 6  ──  Phase 6  (External)        ── 6.1 → 6.13
DAY 7  ──  Phase 7  (Media Regen)     ── 7.1 → 7.2
```

**Parallel tracks inside each day** — independent tasks run concurrently.

---

## Media Inventory (Local Only — Not Committed)

```
media/                    # .gitignore'd
├── phase0/   usisg-check-ok.txt · server-startup.mp4 · axe-clean.txt · check-ui-pass.mp4 ·
│             test-utils-pass.txt · help-browser-fix.txt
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

| Criterion | Verification Command | Media Artifact |
|-----------|---------------------|----------------|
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

*Revised: 2026-12-01*
*Status: Phase 0 ✅ DONE; Phase 1 ready to execute today*
*Total remaining: ~6 days to full media-verified completion*
*Media: local only (gitignored) | Docs: deprioritized*