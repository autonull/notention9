// Perf-budget lane with a vite preview lifecycle on :4173, so the
// browser TTI/INP budgets in `perf:budget` actually measure (and gate)
// instead of reporting SKIPPED. Mirrors the playwright webServer
// convention: reuse a server already listening on the port, otherwise
// start one and stop it when the lane settles (success or failure).
import {execSync, spawn, type ChildProcess} from 'node:child_process';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const previewUrl = 'http://localhost:4173';

const probePreview = async (): Promise<boolean> => {
    try {
        const res = await fetch(previewUrl, {signal: AbortSignal.timeout(2000)});
        return res.ok;
    } catch {
        return false;
    }
};

const waitForPreview = async (server: ChildProcess, timeoutMs = 30000): Promise<void> => {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
        if (server.exitCode !== null) {
            throw new Error(`vite preview exited early (code ${server.exitCode})`);
        }
        if (await probePreview()) return;
        await new Promise((r) => setTimeout(r, 500));
    }
    throw new Error(`vite preview did not serve ${previewUrl} within ${timeoutMs}ms`);
};

const stopPreview = async (server: ChildProcess): Promise<void> => {
    if (server.exitCode !== null) return;
    const exited = new Promise<void>((r) => server.once('exit', () => r()));
    server.kill('SIGTERM');
    const stopped = await Promise.race([
        exited.then(() => true),
        new Promise<boolean>((r) => setTimeout(() => r(false), 5000)),
    ]);
    if (!stopped) {
        server.kill('SIGKILL');
        await exited;
    }
};

export async function runPerfBudgetWithPreview(): Promise<void> {
    console.log('\n🔄 L3: Performance budget check...');
    console.log(`   $ pnpm optimize perf:budget (preview on ${previewUrl})`);

    if (!existsSync(resolve(rootDir, 'ui/dist/index.html'))) {
        console.log('   UI build not found; building it for the perf preview...');
        execSync('pnpm --filter @notention/ui build', {
            cwd: rootDir, stdio: 'inherit', encoding: 'utf-8', timeout: 600000,
        });
    }

    const viteBin = resolve(rootDir, 'ui/node_modules/vite/bin/vite.js');
    if (!existsSync(viteBin)) {
        throw new Error(`vite binary not found at ${viteBin}; run pnpm install first`);
    }

    const reusing = await probePreview();
    const server = reusing
        ? null
        : spawn(process.execPath, [viteBin, 'preview', '--port', '4173', '--strictPort'], {
            cwd: resolve(rootDir, 'ui'), stdio: 'ignore',
        });
    if (reusing) {
        console.log(`   Reusing preview server already listening on ${previewUrl}`);
    }

    try {
        if (server) await waitForPreview(server);
        execSync('pnpm optimize perf:budget', {
            cwd: rootDir, stdio: 'inherit', encoding: 'utf-8', timeout: 300000,
        });
        console.log('✅ L3: Performance budget check passed');
    } finally {
        if (server) await stopPreview(server);
    }
}
