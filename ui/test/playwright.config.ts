import {defineConfig} from '@playwright/test';
import path from 'path';
import {fileURLToPath} from 'url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const UI_PORT = 4199;
const RELAY_BASE_PORT = 7000;
const MAX_WORKERS = 4;
// Provide extra relay ports for retries (each retry may get a different worker index)
const RELAY_PORTS_COUNT = 8;
const IS_CI = !!process.env.CI;

// In CI, use pre-built artifacts to avoid 240s build on every run.
// The build artifact should be prepared in a prior CI step
// (`pnpm --filter @notention/ui build`, which builds @notention/core
// first: the production Vite aliases consume core/dist, so a UI-only
// build against a stale dist boots but crashes at runtime — TODO49
// #60, formerly mislabelled I6).
// VITE_DEV_HOOKS is NOT set for build - DevBridge causes hydration error #525 in production build.
// The optimize project uses its own config if needed.
// Local: use dev server (faster than a production build per run)
// CI: use preview (production build)
const uiCommand = IS_CI
    ? `pnpm --filter @notention/ui preview --port ${UI_PORT} --strictPort`
    : `VITE_ENABLE_AGENT=false VITE_LLM_SOURCE=none VITE_NEXT_STEPS_UI=true VITE_ENABLE_NETWORK=true pnpm --filter @notention/ui dev --port ${UI_PORT} --strictPort`;

// Generate relay ports per worker + extra for retries
const relayPorts = Array.from({length: RELAY_PORTS_COUNT}, (_, i) => RELAY_BASE_PORT + i);

export default defineConfig({
    testDir: ROOT,
    fullyParallel: true,
    workers: MAX_WORKERS,
    forbidOnly: IS_CI,
    retries: 1,
    // Bundle reporter activates only under the UISG runner
    // (NOTENTION_OPTIMIZE_RUN_ID set) so hand-built runs leave evidence.
    reporter: process.env.NOTENTION_OPTIMIZE_RUN_ID
        ? [['list'], ['./support/bundleReporter.ts']]
        : IS_CI ? [['github'], ['list']] : [['list']],
    timeout: 45_000,
    expect: {timeout: 10_000},
    use: {
        baseURL: `http://localhost:${UI_PORT}`,
        serviceWorkers: 'block',
        deviceScaleFactor: 1,
        colorScheme: 'dark',
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        video: 'off',
        launchOptions: {
            args: [
                '--disable-dev-shm-usage',
                '--disable-gpu',
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-extensions',
                '--disable-background-networking',
                '--disable-sync',
                '--disable-translate',
                '--hide-scrollbars',
                '--mute-audio',
                '--no-first-run',
                '--no-default-browser-check',
            ],
        },
    },
    projects: [
        {
            name: 'journeys',
            testMatch: 'journeys/**/*.spec.ts',
            testIgnore: ['**/*.mobile.spec.ts'],
            // Serial (mobile precedent): parallel workers lose the
            // rail Respond click before its receipt lands and share
            // relay state — golden-path accept/decline/review cluster
            // (#44/#45: green serially, flaky at 4 workers). Specs seed
            // per-worker relays via RELAY_URL; load contention remains.
            workers: 1,
            use: {
                viewport: {width: 1440, height: 900},
                // U7: retain-on-failure traces race under parallel workers +
                // retries (browserContext.close ENOENT on .trace), poisoning
                // matrix cells. Screenshots still capture failures.
                trace: 'off',
            },
        },
        {
            name: 'mobile',
            testMatch: 'journeys/**/*.mobile.spec.ts',
            // Serial: mobile specs hardcode relay ws://localhost:7000 in
            // settings, so parallel workers contaminate each other's relay
            // state (U7 flake: decline/accept buttons never appear).
            workers: 1,
            use: {
                viewport: {width: 360, height: 640},
                trace: 'off',
            },
        },
        {
            name: 'showcase',
            testMatch: 'showcase/**/*.scene.ts',
            testIgnore: ['**/demo-video.scene.ts'],
            // Run in parallel with up to 4 workers, each with its own relay
            fullyParallel: true,
            retries: 1,
            use: {
                viewport: {width: 1440, height: 900},
            },
            timeout: 120_000,
        },
        {
            name: 'demo-video-capture',
            testMatch: 'showcase/demo-video.scene.ts',
            grep: /@capture/,
            // Serial: loop and system-tour scenes both seed the shared
            // test relay (seed clears it), so parallel capture races.
            fullyParallel: false,
            workers: 1,
            use: {
                viewport: {width: 1440, height: 900},
            },
            timeout: 240_000,
        },
        {
            name: 'demo-video-stitch',
            testMatch: 'showcase/demo-video.scene.ts',
            grep: /@stitch/,
            // Run stitch serially after capture tests complete
            fullyParallel: false,
            workers: 1,
            use: {
                viewport: {width: 1440, height: 900},
            },
            timeout: 60_000,
        },
        {
            name: 'audit',
            testMatch: 'audit/**/*.spec.ts',
            use: {
                viewport: {width: 1440, height: 900},
            },
        },
        {
            name: 'optimize',
            testMatch: 'optimize/**/*.journey.ts',
            testIgnore: ['**/regressions/**'],
            use: {
                viewport: {width: 1440, height: 900},
            },
        },
    ],
    webServer: [
        {
            command: uiCommand,
            url: `http://localhost:${UI_PORT}`,
            reuseExistingServer: true,
            timeout: IS_CI ? 60_000 : 240_000,
            cwd: path.resolve(ROOT, '../..'),
        },
        // Start multiple relays - one per worker
        ...relayPorts.map((port, i) => ({
            command: `pnpm --filter @notention/agent relay -- --port ${port}`,
            port,
            reuseExistingServer: !IS_CI,
            timeout: 60_000,
            cwd: path.resolve(ROOT, '../..'),
            env: {NOTENTION_RELAY_TEST_RESET: '1'},
        })),
    ],
});