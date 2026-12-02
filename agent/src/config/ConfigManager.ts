import { z } from 'zod';

export interface AgentConfig {
    server: {
        host: string;
        port: number;
        allowedOrigins: string[];
    };
    mcp: {
        serverName: string;
        version: string;
    };
    capabilities: {
        browser: boolean;
        files: boolean;
        api: boolean;
    };
    nostr: {
        relays: string[];
    };
}

export class ConfigManager {
    private static instance: ConfigManager;
    private config: AgentConfig;

    private constructor() {
        this.config = this.loadConfig();
    }

    public static getInstance(): ConfigManager {
        if (!ConfigManager.instance) {
            ConfigManager.instance = new ConfigManager();
        }
        return ConfigManager.instance;
    }

    public getConfig(): AgentConfig {
        return this.config;
    }

    private loadConfig(): AgentConfig {
        // Load from environment variables or defaults
        return {
            server: {
                host: process.env.NOTENTION_AGENT_HOST || '127.0.0.1',
                port: Number(process.env.PORT) || 3000,
                allowedOrigins: process.env.NOTENTION_ALLOWED_ORIGINS
                    ? process.env.NOTENTION_ALLOWED_ORIGINS.split(',').map(origin => origin.trim()).filter(Boolean)
                    : ['http://localhost:5173', 'http://127.0.0.1:5173'],
            },
            mcp: {
                serverName: process.env.MCP_SERVER_NAME || 'notention-agent',
                version: process.env.MCP_SERVER_VERSION || '1.0.0'
            },
            capabilities: {
                browser: process.env.ENABLE_BROWSER === 'true' || true,
                files: process.env.ENABLE_FILES === 'true' || true,
                api: process.env.ENABLE_API === 'true' || true
            },
            nostr: {
                relays: process.env.NOSTR_RELAYS ? process.env.NOSTR_RELAYS.split(',') : ['wss://relay.damus.io']
            }
        };
    }
}
