/**
 * Side effect classification for tools and operations
 * Used for guardrails, approval routing, and security policies
 */

export type SideEffect = 'read' | 'write' | 'consequential';

/**
 * Tools that have consequential side effects and require approval
 */
export const CONSEQUENTIAL_EFFECTS = new Set([
    'publish_note',
    'delete_note',
    'merge_ontology',
    'grant_permission',
    'publish-public',
    'share-recipient',
    'send-response',
    'delete-note',
    'execute-skill',
]);

/**
 * Maps effect names to capability action strings
 */
export const EFFECT_ACTIONS = {
    'publish-public': 'network:publish-public',
    'share-recipient': 'network:share-recipient',
    'send-response': 'network:send-response',
    'delete-note': 'network:delete-note',
    'trash-note': 'note:trash-note',
    'restore-note': 'note:restore-note',
    'apply-next-step': 'note:apply-next-step',
    'import-public-note': 'network:import-public-note',
    'export-workspace': 'data:export-workspace',
    'encrypt-workspace': 'data:encrypt-workspace',
    'execute-skill': 'skill:execute-skill',
} as const;

export type EffectAction = (typeof EFFECT_ACTIONS)[keyof typeof EFFECT_ACTIONS];

/**
 * Check if a tool/effect name is consequential
 */
export function isConsequentialEffect(registryId: string): boolean {
    return CONSEQUENTIAL_EFFECTS.has(registryId);
}

/**
 * Guardrail configuration
 */
export interface GuardrailConfig {
    reportOnly: boolean;
}

/**
 * Guardrail for enforcing side effect policies
 */
export class Guardrail {
    private config: GuardrailConfig;

    constructor(config: GuardrailConfig = { reportOnly: true }) {
        this.config = config;
    }

    assertAllowed(toolName: string, sideEffect: SideEffect = 'write'): void {
        if (this.config.reportOnly && sideEffect !== 'read') {
            throw new Error(`Tool ${toolName} blocked in report-only mode (sideEffect: ${sideEffect})`);
        }
    }

    isAllowed(toolName: string, sideEffect: SideEffect = 'write'): boolean {
        if (this.config.reportOnly && sideEffect !== 'read') {
            return false;
        }
        return true;
    }
}

/**
 * Default guardrail instance (report-only by default)
 */
export const guardrail = new Guardrail({ reportOnly: process.env.NOTENTION_REPORT_ONLY === '1' });