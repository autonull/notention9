import {spawn} from 'node:child_process';
import {randomBytes} from 'node:crypto';

const run = (command, args, env = {}) => {
    const child = spawn(command, args, {
        stdio: 'inherit',
        shell: false,
        env: {...process.env, ...env},
    });
    child.on('exit', code => {
        if (code !== 0) process.exitCode = code;
        shutdown();
    });
    return child;
};

const agentToken = randomBytes(32).toString('hex');

const children = [
    run('pnpm', ['--filter', '@notention/agent', 'start', '--', '--relay'], {
        NOTENTION_AGENT_TOKEN: agentToken,
    }),
    run('pnpm', ['--filter', '@notention/ui', 'dev'], {
        VITE_ENABLE_AGENT: 'true',
        VITE_AGENT_TOKEN: agentToken,
    }),
];

let stopping = false;

const shutdown = () => {
    if (stopping) return;
    stopping = true;
    children.forEach(child => child.kill('SIGTERM'));
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
