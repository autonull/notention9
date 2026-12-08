export type SideEffect = 'read' | 'write' | 'consequential';

export interface ToolPolicy {
    name: string;
    sideEffect: SideEffect;
    requiresConfirmation: boolean;
}

export const CONSEQUENTIAL = new Set([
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

export function isConsequentialEffect(registryId: string): boolean {
    return CONSEQUENTIAL.has(registryId);
}

export interface GuardrailConfig {
    reportOnly: boolean;
}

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

export const guardrail = new Guardrail({ reportOnly: process.env.NOTENTION_REPORT_ONLY === '1' });