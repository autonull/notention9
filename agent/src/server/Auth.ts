import {randomBytes, timingSafeEqual} from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type {NextFunction, Request, Response} from 'express';

export const AGENT_TOKEN_COOKIE = 'notention_agent_token';

export interface AgentAuthOptions {
    token?: string;
    tokenFile?: string;
    allowedOrigins?: string[];
}

export class RateLimiter {
    private hits = new Map<string, {count: number; resetAt: number}>();

    constructor(
        private limit: number,
        private windowMs: number
    ) {}

    allow(key: string, now = Date.now()): boolean {
        const entry = this.hits.get(key);
        if (!entry || entry.resetAt <= now) {
            this.hits.set(key, {count: 1, resetAt: now + this.windowMs});
            return true;
        }
        if (entry.count >= this.limit) return false;
        entry.count += 1;
        return true;
    }
}

function readCookie(header: string | undefined, name: string): string | null {
    if (!header) return null;
    for (const part of header.split(';')) {
        const [key, ...value] = part.trim().split('=');
        if (key === name) return decodeURIComponent(value.join('='));
    }
    return null;
}

function safeEqual(left: string, right: string): boolean {
    const a = Buffer.from(left);
    const b = Buffer.from(right);
    return a.length === b.length && timingSafeEqual(a, b);
}

export class AgentAuth {
    private readonly allowedOrigins: Set<string>;

    private constructor(
        readonly token: string,
        allowedOrigins: string[] = []
    ) {
        this.allowedOrigins = new Set(allowedOrigins);
    }

    static async create(options: AgentAuthOptions = {}): Promise<AgentAuth> {
        const token = options.token ?? process.env.NOTENTION_AGENT_TOKEN ?? await AgentAuth.loadOrCreateToken(options.tokenFile);
        return new AgentAuth(token, options.allowedOrigins);
    }

    private static async loadOrCreateToken(tokenFile = path.join(process.cwd(), 'data', 'agent-token')): Promise<string> {
        try {
            const token = (await fs.readFile(tokenFile, 'utf-8')).trim();
            await fs.chmod(tokenFile, 0o600);
            return token;
        } catch {
            const token = randomBytes(32).toString('hex');
            await fs.mkdir(path.dirname(tokenFile), {recursive: true});
            await fs.writeFile(tokenFile, `${token}\n`, {mode: 0o600});
            return token;
        }
    }

    extractToken(request: {headers: Record<string, unknown>; query?: Record<string, unknown>; url?: string}): string | null {
        const header = request.headers.authorization;
        if (typeof header === 'string' && header.startsWith('Bearer ')) return header.slice(7);
        const custom = request.headers['x-notention-token'];
        if (typeof custom === 'string') return custom;
        const query = request.query?.token;
        if (typeof query === 'string') return query;
        if (request.url) {
            const fromUrl = new URL(request.url, 'http://localhost').searchParams.get('token');
            if (fromUrl) return fromUrl;
        }
        const cookie = request.headers.cookie;
        return readCookie(typeof cookie === 'string' ? cookie : undefined, AGENT_TOKEN_COOKIE);
    }

    isTokenValid(candidate: string | null): boolean {
        return candidate !== null && safeEqual(candidate, this.token);
    }

    isAuthorized(request: {headers: Record<string, unknown>; query?: Record<string, unknown>; url?: string}): boolean {
        return this.isTokenValid(this.extractToken(request));
    }

    isOriginAllowed(origin: string | undefined, host: string | undefined): boolean {
        if (!origin) return true;
        if (this.allowedOrigins.has(origin)) return true;
        if (!host) return false;
        try {
            const parsed = new URL(origin);
            return parsed.host === host && (parsed.protocol === 'http:' || parsed.protocol === 'https:');
        } catch {
            return false;
        }
    }

    requireAuth = (request: Request, response: Response, next: NextFunction): void => {
        if (!this.isOriginAllowed(request.headers.origin, request.headers.host)) {
            response.status(403).json({error: 'origin_not_allowed'});
            return;
        }
        if (!this.isAuthorized(request)) {
            response.status(401).json({error: 'unauthorized'});
            return;
        }
        response.setHeader('Cache-Control', 'no-store');
        next();
    };

    setSessionCookie(response: Response): void {
        response.cookie(AGENT_TOKEN_COOKIE, this.token, {
            httpOnly: true,
            sameSite: 'strict',
            secure: false,
            path: '/',
        });
    }
}

export function createRateLimit(limit: number, windowMs: number) {
    const limiter = new RateLimiter(limit, windowMs);
    return (request: Request, response: Response, next: NextFunction): void => {
        const key = request.ip ?? request.socket.remoteAddress ?? 'unknown';
        if (!limiter.allow(key)) {
            response.status(429).json({error: 'rate_limited'});
            return;
        }
        next();
    };
}
