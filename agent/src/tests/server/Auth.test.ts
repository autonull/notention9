import {afterAll, describe, expect, it} from 'vitest';
import express from 'express';
import {createServer, type Server} from 'node:http';
import {AgentAuth, RateLimiter} from '../../server/Auth.js';

async function listen(app: express.Express): Promise<{server: Server; url: string}> {
    const server = createServer(app);
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    const port = typeof address === 'object' && address ? address.port : 0;
    return {server, url: `http://127.0.0.1:${port}`};
}

describe('AgentAuth', () => {
    const servers: Server[] = [];
    afterAll(() => servers.forEach(server => server.close()));

    it('rejects unauthenticated requests and accepts a bearer token', async () => {
        const auth = await AgentAuth.create({token: 'secret-token'});
        const app = express();
        app.use('/mcp', auth.requireAuth);
        app.get('/mcp/ping', (_req, res) => res.json({ok: true}));
        const {server, url} = await listen(app);
        servers.push(server);

        expect((await fetch(`${url}/mcp/ping`)).status).toBe(401);
        const allowed = await fetch(`${url}/mcp/ping`, {
            headers: {authorization: 'Bearer secret-token', origin: url},
        });
        expect(allowed.status).toBe(200);
    });

    it('rejects unknown origins', async () => {
        const auth = await AgentAuth.create({token: 'secret-token', allowedOrigins: ['http://localhost:5173']});
        const app = express();
        app.use('/mcp', auth.requireAuth);
        app.get('/mcp/ping', (_req, res) => res.json({ok: true}));
        const {server, url} = await listen(app);
        servers.push(server);

        const response = await fetch(`${url}/mcp/ping`, {
            headers: {authorization: 'Bearer secret-token', origin: 'https://evil.example'},
        });
        expect(response.status).toBe(403);

        const allowedOrigin = await fetch(`${url}/mcp/ping`, {
            headers: {authorization: 'Bearer secret-token', origin: 'http://localhost:5173'},
        });
        expect(allowedOrigin.status).toBe(200);
    });

    it('accepts the session cookie and query token', async () => {
        const auth = await AgentAuth.create({token: 'secret-token'});
        expect(auth.isTokenValid('secret-token')).toBe(true);
        expect(auth.isTokenValid('wrong')).toBe(false);
        expect(auth.extractToken({
            headers: {cookie: 'notention_agent_token=secret-token'},
        } as never)).toBe('secret-token');
        expect(auth.extractToken({
            headers: {},
            query: {token: 'secret-token'},
        })).toBe('secret-token');
    });
});

describe('RateLimiter', () => {
    it('allows up to the limit inside the window', () => {
        const limiter = new RateLimiter(2, 1000);
        expect(limiter.allow('ip', 0)).toBe(true);
        expect(limiter.allow('ip', 1)).toBe(true);
        expect(limiter.allow('ip', 2)).toBe(false);
        expect(limiter.allow('ip', 1001)).toBe(true);
    });
});
