import { z } from 'zod';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { Logger, type ActionKind, type CapabilityType } from '@notention/core';
import { guardrail, type SideEffect } from '@notention/optimize/policy';
import { approvalBroker, type ApprovalBroker } from './ApprovalBroker.js';

export interface ToolDefinition {
    name: string;
    description: string;
    schema: z.ZodType<any>;
    handler: (args: any) => Promise<any>;
    category?: string;
    sideEffect?: SideEffect;
}

export interface ToolExecutionContext {
    approvalId?: string;
}

function errorResult(code: string, message: string, extra: Record<string, unknown> = {}): CallToolResult {
    return {
        isError: true,
        content: [{type: 'text', text: JSON.stringify({code, message, ...extra})}],
    };
}

export class McpToolRegistry {
    private tools = new Map<string, ToolDefinition>();
    private logger = Logger.getInstance();

    constructor(private approvals: ApprovalBroker = approvalBroker) {}

    /**
     * Register a new tool.
     */
    register(name: string, def: Omit<ToolDefinition, 'name'>): void {
        const sideEffect = def.sideEffect ?? 'write';
        this.tools.set(name, { ...def, name, sideEffect });
        this.logger.debug(`Registered tool: ${name} (sideEffect: ${sideEffect})`);
    }

    getTool(name: string): ToolDefinition | undefined {
        return this.tools.get(name);
    }

    /**
     * Execute a tool by name with arguments.
     * Consequential tools require an approved request id; the first call creates one.
     */
    async execute(name: string, args: any, context: ToolExecutionContext = {}): Promise<CallToolResult> {
        const tool = this.tools.get(name);
        if (!tool) {
            this.logger.warn(`Tool not found: ${name}`);
            return errorResult('tool_not_found', `Tool not found: ${name}`);
        }

        if (!guardrail.isAllowed(name, tool.sideEffect)) {
            this.logger.warn(`Tool ${name} blocked by guardrail (sideEffect: ${tool.sideEffect})`);
            return errorResult('guardrail_denied', `Tool ${name} blocked in report-only mode`);
        }

        if (tool.sideEffect === 'consequential' && !this.approvals.hasApproval(context.approvalId ?? '')) {
            if (!context.approvalId) {
                const request = await this.approvals.create({
                    kind: name as ActionKind,
                    scope: name,
                    preview: `${tool.description}\n${JSON.stringify(args).slice(0, 500)}`,
                    capabilities: [{type: (tool.category ?? 'system:exec') as CapabilityType, scope: name}],
                });
                return {
                    isError: false,
                    content: [{
                        type: 'text',
                        text: JSON.stringify({
                            status: 'pending',
                            code: 'approval_required',
                            requestId: request.id,
                            message: `Approval required for ${name}`,
                        }),
                    }],
                };
            }
            return errorResult('approval_denied', `No approved request ${context.approvalId} for ${name}`);
        }

        try {
            const validatedArgs = tool.schema.parse(args);
            const result = await tool.handler(validatedArgs);
            return {
                content: [{
                    type: 'text',
                    text: typeof result === 'string' ? result : JSON.stringify(result, null, 2)
                }]
            };
        } catch (error: any) {
            this.logger.error(`Error executing tool ${name}`, error);
            return errorResult('tool_failed', error instanceof Error ? error.message : String(error));
        }
    }

    /**
     * Get all tool definitions in a format suitable for MCP ListToolsRequest.
     */
    getToolDefinitions() {
        return Array.from(this.tools.values());
    }
}
