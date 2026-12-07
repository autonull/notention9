/**
 * Environment & Runtime Configuration
 * Single source of truth for environment detection
 */

// ============================================================================
// Environment & Runtime
// ============================================================================

interface ImportMetaEnv {
    DEV?: boolean;
    PROD?: boolean;
    MODE?: string;
    PROJECT_ROOT?: string;
    VITE_TELEMETRY?: string;
    VITE_DEV_HOOKS?: string;
}

function getImportMetaEnv(): ImportMetaEnv {
    const meta = import.meta as unknown as { env?: ImportMetaEnv };
    return meta.env ?? {};
}

const env = getImportMetaEnv();

export const IS_DEV = env.DEV ?? true;
export const IS_PROD = env.PROD ?? false;
export const IS_TEST = env.MODE === 'test';

export function getNotentionProjectRoot(): string {
    return env.PROJECT_ROOT ?? '/home/me/notention9';
}

export function getOptimizeDir(): string {
    return `${getNotentionProjectRoot()}/optimize`;
}

// ============================================================================
// Feature Flags
// ============================================================================

export const FEATURES = {
    AI_INFERENCE: true,
    ONTOLOGY_OPTIMIZATION: true,
    TELEMETRY: env.VITE_TELEMETRY === 'true',
    DEV_HOOKS: env.VITE_DEV_HOOKS === 'true',
} as const;