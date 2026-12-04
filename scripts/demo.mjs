#!/usr/bin/env node
/**
 * Notention Demo Launcher
 * 
 * Single-command demo that:
 * 1. Starts agent with relay (uses tsx, no build needed)
 * 2. Starts UI with demo data pre-seeded (uses vite dev, no build needed)
 * 3. Opens browser to demo workspace
 * 
 * Based on dev-demo.mjs pattern
 */

import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const run = (command, args, options = {}) => {
    const child = spawn(command, args, {
        stdio: options.stdio ?? 'inherit',
        shell: false,
        cwd: options.cwd ?? ROOT,
        env: { ...process.env, ...options.env },
    });
    child.on('exit', code => {
        if (code !== 0 && code !== null) {
            console.error(`\n❌ ${command} ${args.join(' ')} exited with code ${code}`);
            if (!options.allowFail) process.exitCode = code;
        }
    });
    return child;
};

const waitForPort = async (port, host = 'localhost', timeout = 60000) => {
    const net = await import('node:net');
    const start = Date.now();
    return new Promise((resolve, reject) => {
        const tryConnect = () => {
            const socket = net.createConnection(port, host);
            socket.on('connect', () => {
                socket.destroy();
                resolve();
            });
            socket.on('error', () => {
                socket.destroy();
                if (Date.now() - start > timeout) {
                    reject(new Error(`Timeout waiting for port ${port}`));
                } else {
                    setTimeout(tryConnect, 500);
                }
            });
        };
        tryConnect();
    });
};

const waitForUrl = async (url, timeout = 60000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
        try {
            const res = await fetch(url);
            if (res.ok) return;
        } catch {}
        await new Promise(r => setTimeout(r, 500));
    }
    throw new Error(`Timeout waiting for ${url}`);
};

const openBrowser = (url) => {
    const commands = [
        ['xdg-open', url],
        ['open', url],
        ['start', '', url],
    ];
    for (const [cmd, ...args] of commands) {
        try {
            spawn(cmd, args, { stdio: 'ignore', detached: true }).unref();
            return;
        } catch {}
    }
    console.log(`\n🌐 Open ${url} in your browser`);
};

async function main() {
    console.log(`
╔══════════════════════════════════════════════════════════════╗
║                    🚀 NOTENTION DEMO                          ║
║         Decentralized note-taking & semantic matching        ║
╚══════════════════════════════════════════════════════════════╝
`);

    const agentToken = randomBytes(32).toString('hex');
    const AGENT_PORT = 3000;
    const UI_PORT = 5173;
    const RELAY_PORT = 3000; // Agent runs relay internally on same port

    console.log('\n🔧 Starting agent with relay (tsx dev mode)...');
    // Run tsx directly to avoid pnpm --filter killing the process
    const agent = run('npx', ['tsx', 'agent/src/start.ts', '--', '--relay'], {
        NOTENTION_AGENT_TOKEN: agentToken,
    });

    console.log('⏳ Waiting for agent relay...');
    await waitForPort(RELAY_PORT);
    // Give agent a moment to fully initialize
    await new Promise(r => setTimeout(r, 2000));
    await waitForUrl(`http://localhost:${AGENT_PORT}/health`).catch(() => {});

    console.log('\n🎨 Starting UI with demo data (vite dev mode)...');
    const ui = run('pnpm', ['--filter', '@notention/ui', 'dev', '--port', String(UI_PORT), '--strictPort'], {
        VITE_ENABLE_AGENT: 'true',
        VITE_AGENT_TOKEN: agentToken,
        VITE_RELAY_URL: `ws://localhost:${RELAY_PORT}/relay`,
    });

    console.log('⏳ Waiting for UI...');
    await waitForUrl(`http://localhost:${UI_PORT}`);
    // Give UI a moment to compile
    await new Promise(r => setTimeout(r, 3000));

    console.log(`
╔══════════════════════════════════════════════════════════════╗
║                    ✅ DEMO READY                              ║
╚══════════════════════════════════════════════════════════════╝

🌐 UI:         http://localhost:${UI_PORT}
🔌 Agent:      http://localhost:${AGENT_PORT}
📡 Relay:      ws://localhost:${RELAY_PORT}/relay
🔑 Token:      ${agentToken}

📋 Demo Workspace includes:
   • Community meetup planning (events, tasks, people)
   • Freelance marketplace (jobs, offers, skills)
   • Project collaboration (tasks, contributors, reviews)
   • Neighborhood network (tools, skills, mutual aid)

🎯 Try these actions:
   1. Open http://localhost:${UI_PORT}/#/notes/demo-request-react?tab=matches
   2. Click "Respond" on the React developer match
   3. Create a new note with Ctrl+K → "New note"
   4. Add properties: [skill:is:React] [budget:between:500,1000]
   5. Watch real-time matching in the context rail

Press Ctrl+C to stop all services.
`);

    openBrowser(`http://localhost:${UI_PORT}`);

    let stopping = false;
    const shutdown = () => {
        if (stopping) return;
        stopping = true;
        console.log('\n🛑 Shutting down...');
        [agent, ui].forEach(child => child.kill('SIGTERM'));
        setTimeout(() => process.exit(0), 1000);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

    // Keep alive - same pattern as dev-demo.mjs
    await new Promise(() => {});
}

main().catch(err => {
    console.error('❌ Demo failed:', err);
    process.exit(1);
});