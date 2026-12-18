import { McpToolRegistry } from './McpToolRegistry.js';
import { type AgentPlugin } from './AgentPlugin.js';
import { tryCatch, tryCatchSync, createErrorResponse, createSuccessResponse } from '../utils/errorHandling.js';
import { Logger } from '@notention/core';

export interface ToolRegistration {
    name: string;
    description: string;
    schema: any;
    handler: (args: any) => Promise<any>;
    sideEffect?: 'read' | 'write' | 'consequential';
}

/**
 * Base class for Agent MCP plugins to eliminate boilerplate.
 * Provides standardized tool registration with error handling.
 */
export abstract class BasePlugin implements AgentPlugin {
    abstract readonly name: string;
    abstract readonly version: string;

    protected logger = Logger.getInstance();
    protected registry: McpToolRegistry | null = null;

    async initialize(registry: McpToolRegistry): Promise<void> {
        this.registry = registry;
        await this.registerTools(registry);
    }

    /** Override to register plugin-specific tools */
    protected abstract registerTools(registry: McpToolRegistry): Promise<void>;

    /** Register a tool with automatic tryCatch error handling */
    protected registerTool(tool: ToolRegistration): void {
        if (!this.registry) throw new Error('Plugin not initialized');

        this.registry.register(tool.name, {
            description: tool.description,
            schema: tool.schema,
            sideEffect: tool.sideEffect ?? 'write',
            handler: async (args) => {
                return tryCatch(
                    () => tool.handler(args),
                    `${this.name}.${tool.name}`,
                    createErrorResponse(`Failed to execute ${tool.name}`)
                );
            }
        });
    }

    /** Register a tool with sync error handling (for fast, non-async operations) */
    protected registerSyncTool(tool: Omit<ToolRegistration, 'handler'> & { handler: (args: any) => any }): void {
        if (!this.registry) throw new Error('Plugin not initialized');

        this.registry.register(tool.name, {
            description: tool.description,
            schema: tool.schema,
            sideEffect: tool.sideEffect ?? 'read',
            handler: async (args) => {
                return tryCatchSync(
                    () => tool.handler(args),
                    `${this.name}.${tool.name}`,
                    createErrorResponse(`Failed to execute ${tool.name}`)
                );
            }
        });
    }

    /** Register a tool with custom fallback */
    protected registerToolWithFallback(tool: ToolRegistration, fallback: any): void {
        if (!this.registry) throw new Error('Plugin not initialized');

        this.registry.register(tool.name, {
            description: tool.description,
            schema: tool.schema,
            sideEffect: tool.sideEffect ?? 'write',
            handler: async (args) => {
                return tryCatch(
                    () => tool.handler(args),
                    `${this.name}.${tool.name}`,
                    fallback
                );
            }
        });
    }

    /** Register a read-only tool with success response formatting */
    protected registerReadTool(tool: Omit<ToolRegistration, 'sideEffect'>): void {
        this.registerTool({ ...tool, sideEffect: 'read' });
    }

    /** Register a consequential tool (requires approval) */
    protected registerConsequentialTool(tool: Omit<ToolRegistration, 'sideEffect'>): void {
        this.registerTool({ ...tool, sideEffect: 'consequential' });
    }
}
