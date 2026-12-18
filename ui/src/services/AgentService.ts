import {generateId, type Note, RobustWebSocket} from '@notention/core';
import {capabilities} from '../config/Capabilities';

interface AgentMessage<T = any> {
    type: string;
    id?: string;
    payload?: T;
    error?: string;
}

// Detect if running in development or test mode
const isDevOrTest = typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'development';

class AgentService extends RobustWebSocket {
    private _enabled: boolean;
    private _url: string | null = null;
    private _connectionPromise: Promise<void> | null = null;

    constructor() {
        // Reduce max retries to fail faster to Offline mode
        super({maxReconnectAttempts: 1});

        // Initialize enabled state from local storage or capabilities
        const storedEnabled = typeof window !== 'undefined' ? localStorage.getItem('agent_enabled') : null;
        this._enabled = storedEnabled !== null ? storedEnabled === 'true' : capabilities.agent;

        if (typeof window !== 'undefined') {
            this._url = localStorage.getItem('agent_url');
        }
    }

    async connect(url?: string): Promise<void> {
        // If explicitly disabled via internal state, do not connect
        if (!this._enabled) {
            if (!isDevOrTest) {
                this.logger.info('Agent subsystem disabled by user setting');
            }
            return;
        }

        if (this._connectionPromise) return this._connectionPromise;

        this._connectionPromise = (async () => {
            const resolvedUrl = await this.resolveUrl(url || this._url || undefined);

            if (resolvedUrl) {
                try {
                    await super.connect(resolvedUrl);
                } catch (e) {
                    if (!isDevOrTest) {
                        this.logger.warn('Initial connection failed, falling back to offline', e);
                    }
                    this.fallbackToOfflineMode();
                }
            } else {
                if (!isDevOrTest) {
                    this.logger.info('Operating in offline mode');
                }
                this.fallbackToOfflineMode();
            }
        })();

        try {
            await this._connectionPromise;
        } finally {
            this._connectionPromise = null;
        }
    }

    setEnabled(enabled: boolean) {
        this._enabled = enabled;
        if (typeof window !== 'undefined') {
            localStorage.setItem('agent_enabled', String(enabled));
        }

        if (enabled) {
            this.connect();
        } else {
            this.close();
        }
    }

    setEndpoint(url: string) {
        this._url = url;
        if (typeof window !== 'undefined') {
            localStorage.setItem('agent_url', url);
        }
        if (this._enabled) {
            this.close();
            this.connect();
        }
    }

    getEndpoint(): string | null {
        return this._url;
    }

    async fetchNotes(): Promise<Note[]> {
        return this.request<Note[]>('get_notes');
    }

    async saveNote(note: Note): Promise<void> {
        if (!this._enabled) return;
        this.send(JSON.stringify({type: 'save_note', payload: note}));
    }

    async deleteNote(id: string): Promise<void> {
        if (!this._enabled) return;
        this.send(JSON.stringify({type: 'delete_note', payload: {id}}));
    }

    async meshSendNote(note: Note): Promise<void> {
        if (!this._enabled) return;
        this.send(JSON.stringify({type: 'mesh_send_note', payload: note}));
    }

    async meshUpdateConfig(config: any): Promise<void> {
        if (!this._enabled) return;
        return this.request('mesh_config', config);
    }

    async meshConnect(port: string): Promise<void> {
        return this.request('mesh_connect', {port});
    }

    async getMeshStatus(): Promise<any> {
        return this.request('mesh_status');
    }

    isEnabled(): boolean {
        return this._enabled;
    }

    getStatus(): {status: string; queueSize: number; lastError: string | undefined; connected: boolean; enabled: boolean} {
        if (!this._enabled) {
            return {
                status: 'offline',
                queueSize: 0,
                lastError: undefined,
                connected: false,
                enabled: false
            };
        }
        if (this.isConnected) {
            return {
                status: 'connected',
                queueSize: 0,
                lastError: undefined,
                connected: true,
                enabled: true
            };
        }
        return {
            status: 'offline',
            queueSize: 0,
            lastError: undefined,
            connected: false,
            enabled: true
        };
    }

    private async resolveUrl(url?: string): Promise<string | null> {
        if (url) return this.withToken(url);

        // Try to discover from config
        try {
            const res = await fetch('/agent-config.json');
            if (res.ok) {
                const config = await res.json();
                if (config.wsUrl) return this.withToken(config.wsUrl);
            }
        } catch (e) {
            this.logger.warn('Failed to fetch agent config', e);
        }

        // Fallback to global variable
        if (typeof window !== 'undefined' && window.AGENT_WS_URL) {
            return this.withToken(window.AGENT_WS_URL);
        }

        return null;
    }

    private withToken(url: string): string {
        const token = import.meta.env?.VITE_AGENT_TOKEN
            ?? (typeof localStorage !== 'undefined' ? localStorage.getItem('agent_token') : null);
        if (!token) return url;
        try {
            const parsed = new URL(url);
            if (!parsed.searchParams.has('token')) parsed.searchParams.set('token', token);
            return parsed.toString();
        } catch {
            return url;
        }
    }

    /**
     * Generic request-response handler
     */
    private request<T>(type: string, payload?: any, timeoutMs = 5000): Promise<T> {
        if (!this._enabled) return Promise.reject(new Error('Agent disabled'));
        if (!this.isOnlineMode) return Promise.reject(new Error('Offline'));

        return new Promise((resolve, reject) => {
            const id = generateId();
            const timer = setTimeout(() => {
                this.off('message', handler);
                reject(new Error(`Timeout waiting for response to ${type}`));
            }, timeoutMs);

            const handler = (msg: AgentMessage) => {
                // Check if message correlates to our request ID
                // Assuming server echoes ID or we wrap response in standard envelope
                if (msg.id === id) {
                    clearTimeout(timer);
                    this.off('message', handler);

                    if (msg.error) {
                        reject(new Error(msg.error));
                    } else {
                        resolve(msg.payload as T);
                    }
                }
            };

            this.on('message', handler);
            this.send(JSON.stringify({type, id, payload}));
        });
    }
}

export const agentService = new AgentService();
