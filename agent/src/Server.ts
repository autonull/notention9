import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { join } from 'path';
import fs from 'fs';
import { log, error } from './core/utils.js';
import { Bootstrap } from './Bootstrap.js';
import { SocketController } from './server/SocketController.js';
import { ConfigManager } from './config/ConfigManager.js';
import { setupMcpServer } from './server/McpServer.js';
import { Server as HttpServer } from 'http';
import { NostrRelay } from '@notention/core';
import { MCP_PATHS } from './constants.js';
import { AgentAuth, createRateLimit } from './server/Auth.js';

export interface AgentServerOptions {
    relay?: boolean;
}

export class AgentServer {
    private app: express.Express;
    private server: HttpServer | null = null;
    private wss: WebSocketServer | null = null;
    private socketController: SocketController | null = null;
    private relay: NostrRelay | null = null;
    private auth: AgentAuth | null = null;
    private port: number = 0;

    constructor() {
        this.app = express();
    }

    public getPort(): number {
        return this.port;
    }

    async start(port?: number, options: AgentServerOptions = {}) {
        const config = ConfigManager.getInstance().getConfig();
        const PORT = port !== undefined ? port : config.server.port;
        const HOST = config.server.host;

        this.auth = await AgentAuth.create({allowedOrigins: config.server.allowedOrigins});
        this.initExpress();
        this.setupAuthBootstrap();
        await this.setupMcp();
        this.setupStaticServing();

        await this.startHttpServer(PORT, HOST);
        this.setupWebsocket();
        if (options.relay) this.setupRelay();
        await this.initAgentSystem();
    }

    async stop() {
        log('System', 'Shutting down...');
        if (this.relay) {
            await this.relay.close();
            this.relay = null;
        }
        if (!this.server) return;

        return new Promise<void>((resolve, reject) => {
            this.server!.close((err) => err ? reject(err) : resolve());
        });
    }

    private initExpress() {
        this.app.disable('x-powered-by');
        this.app.use(express.json({limit: '1mb'}));
        this.app.use(createRateLimit(300, 60_000));
        this.app.use((req, res, next) => {
            res.setHeader('X-Content-Type-Options', 'nosniff');
            res.setHeader('Referrer-Policy', 'no-referrer');
            if (req.path.startsWith('/mcp') && !this.auth!.isOriginAllowed(req.headers.origin, req.headers.host)) {
                res.status(403).json({error: 'origin_not_allowed'});
                return;
            }
            next();
        });
        this.app.use('/mcp', (req, res, next) => this.auth!.requireAuth(req, res, next));
    }

    private setupAuthBootstrap() {
        this.app.use((req, res, next) => {
            const token = req.query.token;
            if (typeof token === 'string') {
                if (!this.auth!.isTokenValid(token)) {
                    res.status(401).json({error: 'unauthorized'});
                    return;
                }
                this.auth!.setSessionCookie(res);
                const url = new URL(req.originalUrl, `http://${req.headers.host ?? 'localhost'}`);
                url.searchParams.delete('token');
                res.redirect(`${url.pathname}${url.search}`);
                return;
            }
            if (
                req.method === 'GET' &&
                !req.headers.cookie &&
                req.accepts('html') &&
                this.auth!.isOriginAllowed(req.headers.origin, req.headers.host)
            ) {
                this.auth!.setSessionCookie(res);
            }
            next();
        });
    }

    private startHttpServer(port: number, host: string): Promise<void> {
        return new Promise((resolve) => {
            this.server = this.app.listen(port, host, () => {
                const addr = this.server?.address();
                const realPort = typeof addr === 'object' && addr ? addr.port : port;
                const address = typeof addr === 'object' && addr ? addr.address : host;
                this.port = realPort;
                log('Server', `Notention bound to http://${address}:${realPort}`);
                resolve();
            });
        });
    }

    private async setupMcp() {
        try {
            await setupMcpServer(this.app);
        } catch (e) {
            error('MCP', 'Failed to setup MCP servers', e);
            throw e;
        }
    }

    private setupStaticServing() {
        const potentialPaths = [
            join(process.cwd(), '../ui/dist'),
            join(process.cwd(), 'ui/dist')
        ];

        const path = potentialPaths.find(p => fs.existsSync(p));
        if (path) {
            this.app.use(express.static(path));
        }
    }

    private setupWebsocket() {
        if (!this.server) {
            error('WS', 'Server not initialized');
            return;
        }

        this.wss = new WebSocketServer({noServer: true});
        this.server.on('upgrade', (request, socket, head) => {
            let pathname: string;
            try {
                pathname = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`).pathname;
            } catch {
                socket.destroy();
                return;
            }
            if (pathname !== MCP_PATHS.WS_AGENT) return;

            const auth = this.auth;
            if (
                !auth ||
                !auth.isOriginAllowed(request.headers.origin, request.headers.host) ||
                !auth.isAuthorized(request as never)
            ) {
                socket.write('HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n');
                socket.destroy();
                return;
            }

            this.wss!.handleUpgrade(request, socket, head, ws => this.handleClientConnection(ws));
        });
    }

    private setupRelay() {
        if (!this.server) {
            error('Relay', 'Server not initialized');
            return;
        }
        this.relay = new NostrRelay({ server: this.server, path: MCP_PATHS.RELAY });
        log('Relay', `Local relay available at ws://localhost:${this.port}${MCP_PATHS.RELAY}`);
    }

    private handleClientConnection(ws: WebSocket) {
        log('WS', 'UI client connected');

        if (this.socketController) {
            this.socketController.addClient(ws);
        } else {
            log('WS', 'Client connected before full init');
        }

        ws.send(JSON.stringify({
            type: 'connection_established',
            message: 'Connected to Notention MCP Server'
        }));

        ws.on('message', async (data) => {
            if (!this.socketController) {
                ws.send(JSON.stringify({ type: 'error', message: 'System initializing...' }));
                return;
            }

            try {
                const message = JSON.parse(data.toString());
                await this.socketController.handleMessage(message, ws);
            } catch (e) {
                error('WS', 'Message handling error', e);
                ws.send(JSON.stringify({ type: 'error', message: 'Invalid message' }));
            }
        });
    }

    private async initAgentSystem() {
        const bootstrap = new Bootstrap();

        // Initialize bootstrap asynchronously
        bootstrap.init((event: any) => {
            if (this.socketController) {
                this.socketController.broadcast(event);
            }
        }).then((components: any) => {
            log('Init', 'Agent system initialized');

            this.socketController = new SocketController(
                components.feedbackCollector
            );

        }).catch((err: any) => error('Init', 'Bootstrap failed', err));
    }
}
