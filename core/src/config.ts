/**
 * Centralized configuration and constants for Notention
 * Single source of truth for all packages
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
    // In browser/Vite: import.meta.env is available
    // In Node.js/Vitest: it may be undefined or we provide a fallback
    // Use type assertion to satisfy TypeScript in Node.js context
    const meta = import.meta as unknown as { env?: ImportMetaEnv };
    const env = meta.env ?? {};
    return env;
}

const env = getImportMetaEnv();

export const IS_DEV = env.DEV ?? true;
export const IS_PROD = env.PROD ?? false;
export const IS_TEST = env.MODE === 'test';

export function getNotentionProjectRoot(): string {
    // Vite defines import.meta.env.PROJECT_ROOT at build time
    return env.PROJECT_ROOT ?? '/home/me/notention9';
}

export function getOptimizeDir(): string {
    return `${getNotentionProjectRoot()}/optimize`;
}

// ============================================================================
// Semantic Note Constants
// ============================================================================

export const SEMANTIC_NOTE_KIND = 35000;

export const NOTE_STATUS = {
    RUNNING: 'running' as const,
    QUEUED: 'queued' as const,
    KEY: 'status' as const,
} as const;

// ============================================================================
// Ontology Constants
// ============================================================================

export const EMERGENT_NODE_ID = 'emergent';
export const EMERGENT_NODE_LABEL = 'Emergent';

// ============================================================================
// Property Key Constants
// ============================================================================

export const DATE_PROPERTY_KEYS = ['date', 'deadline', 'start', 'end'] as const;

// ============================================================================
// Suggestion Thresholds
// ============================================================================

export const SUGGESTION_THRESHOLD = {
    DEV: 1,
    PROD: 3,
} as const;

// ============================================================================
// Regex Constants
// ============================================================================

export const ISODATE_REGEX = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2})?/;
export const GEO_REGEX = /^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$/;
export const RANGE_REGEX = /^\d+(\.\d+)?\s*-\s*\d+(\.\d+)?$/;

// ============================================================================
// Matching Constants
// ============================================================================

export const NUMERIC_OPS = new Set([
    'less than', 'greater than', 'less than or equal', 'greater than or equal',
    'gte', 'lte', 'gt', 'lt',
    '<', '>', '<=', '>=', 'between', 'range'
]);

export const DATE_OPS = new Set(['is after', 'is before', 'after', 'before']);

export const GEO_OPS = new Set(['is near', 'near']);

export const CANONICAL: Record<string, string> = {
    js: 'javascript',
    javascript: 'javascript',
    ts: 'typescript',
    typescript: 'typescript',
    py: 'python',
    python: 'python',
    react: 'react',
    reactjs: 'react',
    node: 'nodejs',
    nodejs: 'nodejs',
    dev: 'developer',
    developer: 'developer',
    engineer: 'developer',
    eng: 'engineer',
    swe: 'software engineer',
    'software engineer': 'software engineer',
    remote: 'remote',
    wfh: 'remote',
    distributed: 'remote',
    // Service/skill canonicalizations (person -> activity)
    'dog walker': 'dog walking',
    'dog walkers': 'dog walking',
    'cat sitter': 'cat sitting',
    'pet sitter': 'pet sitting',
    'babysitter': 'babysitting',
    'babysitters': 'babysitting',
    'cleaner': 'cleaning',
    'tutor': 'tutoring',
    'tutors': 'tutoring',
    'mentor': 'mentoring',
    'mentors': 'mentoring',
    'photographer': 'photography',
    'photographers': 'photography',
    'driver': 'driving',
    'drivers': 'driving',
    'gardener': 'gardening',
    'gardeners': 'gardening',
    'handyman': 'handyman services',
    'handymen': 'handyman services',
    'caregiver': 'caregiving',
    'caregivers': 'caregiving',
    'nurse': 'nursing',
    'nurses': 'nursing',
    'chef': 'cooking',
    'chefs': 'cooking',
    'cook': 'cooking',
    'cooks': 'cooking',
    'delivery driver': 'delivery',
    'delivery drivers': 'delivery',
    'mover': 'moving',
    'movers': 'moving',
    'organizer': 'organizing',
    'organizers': 'organizing',
    'plumber': 'plumbing',
    'plumbers': 'plumbing',
    'electrician': 'electrical',
    'electricians': 'electrical',
    'carpenter': 'carpentry',
    'carpenters': 'carpentry',
    'painter': 'painting',
    'painters': 'painting',
    'roofer': 'roofing',
    'roofers': 'roofing',
    'mechanic': 'auto repair',
    'mechanics': 'auto repair',
    'technician': 'technical services',
    'technicians': 'technical services',
    // Lessons -> skill
    'piano lessons': 'piano',
    'guitar lessons': 'guitar',
    'violin lessons': 'violin',
    'music lessons': 'music',
    'singing lessons': 'singing',
    'voice lessons': 'singing',
    'dance lessons': 'dance',
    'language lessons': 'language',
    'english lessons': 'english',
    'spanish lessons': 'spanish',
    'french lessons': 'french',
    'german lessons': 'german',
    'math lessons': 'math',
    'tutoring': 'tutoring',
    'coaching': 'coaching',
    // Donation -> item/recipient
    'donate winter coats': 'winter coats',
    'donate coats': 'coats',
    'donate clothes': 'clothes',
    'donate clothing': 'clothing',
    'donate food': 'food',
    'donate blankets': 'blankets',
    'donate hats': 'hats',
    'donate gloves': 'gloves',
    'donate scarves': 'scarves',
    'homeless shelter': 'homeless shelter',
    'homeless': 'homeless',
    'shelter': 'shelter',
    'food bank': 'food bank',
    'charity': 'charity',
    // Frequency/Schedule
    'twice a week': 'twice weekly',
    'twice weekly': 'twice weekly',
    'once a week': 'weekly',
    'weekly': 'weekly',
    'daily': 'daily',
    'monthly': 'monthly',
    // Language learning
    'spanish conversation practice': 'spanish',
    'spanish conversation': 'spanish',
    'english conversation practice': 'english',
    'french conversation practice': 'french',
    'german conversation practice': 'german',
    'language practice': 'language',
    'conversation practice': 'conversation',
    // Volunteer/mentorship
    'volunteer coding mentorship': 'coding',
    'volunteer mentorship': 'mentoring',
    'coding mentorship': 'coding',
    'coding mentorship weekends': 'coding',
    'free coding mentorship weekends': 'coding',
    'mentorship weekends': 'weekends',
    'volunteer': 'free',
    'volunteering': 'free',
    'pro bono': 'free',
    'weekends': 'weekends',
    'flexible': 'weekends',
    // Smart home / tech services
    'smart home setup': 'smart home',
    'smart home installation': 'smart home',
    'home automation setup': 'smart home',
    'home automation': 'smart home',
    'lights thermostat locks': 'lights,thermostat,locks',
    // Resume / career
    'free resume review': 'resume review',
    'resume review': 'resume review',
    'resume help': 'resume review',
    'cv review': 'resume review',
    'career coaching': 'career coaching',
    'interview prep': 'interview prep',
    // Legal services
    'legal help': 'legal',
    'legal aid': 'legal',
    'tenants rights': 'tenants rights',
    'tenant rights': 'tenants rights',
    'housing law': 'housing law',
    'free clinic': 'free clinic',
    'pro bono legal': 'legal',
    // Cleaning services
    'house cleaner': 'cleaning',
    'cleaning service': 'cleaning',
    'deep cleaning': 'deep cleaning',
    // Driving services
    'driving instructor': 'driving instruction',
    'driving lessons': 'driving instruction',
    'driving teacher': 'driving instruction',
};

// ============================================================================
// Parsing Constants
// ============================================================================

export const SYMBOL_TO_OP: Record<string, string> = {
    '<=': 'less than or equal',
    '>=': 'greater than or equal',
    '<': 'less than',
    '>': 'greater than',
    '=': 'is',
    ':': 'is',
    '!=': 'is not',
    '≈': 'is near',
    '∋': 'contains',
};

export const COMMON_WORDS = new Set([
    'not', 'neither', 'the', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
    'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did',
    'will', 'would', 'could', 'should', 'may', 'might', 'can',
    'this', 'that', 'these', 'those',
    'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them',
]);

export const REGEX = {
    WORD_OP: /^([^\s]+)\s+(is|contains|before|after|less than|greater than|between|range|not)\s+(.+)$/i,
    COLON: /^([^\s]+):(.+)$/,
    PHONE: /(\+?\d{10,15})/,
    EMAIL: /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/,
    BUDGET: /(?:\$|USD\s*)(\d+(?:,\d{3})*(?:\.\d+)?)|(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:USD|dollars?)/i,
    SPACE: /^([^\s]+)\s+(.+)$/,
    VALID_KEY: /^[a-zA-Z[\]][a-zA-Z0-9_.[\]\s-]*$/,
    BRACKET: /\[([^\]]+)\]/g,
    MACRO: /@([a-zA-Z0-9_]+)/g,
    SPAN: /<span\s+[^>]*data-type=["']property["'][^>]*>/g,
    SPAN_ATTR_NAME: /data-name=["']([^"']+)["']/,
    SPAN_ATTR_OP: /data-operator=["']([^"']+)["']/,
    SPAN_ATTR_VAL: /data-value=["']([^"']+)["']/,
    HTML_TAGS: /<[^>]+>/g,
    BLOCK_TAGS: /<\/(p|div|h[1-6]|li|blockquote|pre)>/gi,
    BR_TAGS: /<br\s*\/?>/gi,
} as const;

export const SYMBOLIC_REGEXES = Object.entries(SYMBOL_TO_OP)
    .sort(([a], [b]) => b.length - a.length)
    .map(([sym, op]) => ({
        regex: new RegExp(`^(.+?)\\s*(${sym.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\s*(.*)$`),
        op,
    }));

// ============================================================================
// Daily Prompts
// ============================================================================

export const DAILY_PROMPTS = [
    "What's one thing you learned today?",
    'Describe a problem you\'re trying to solve.',
    'Draft a message to a potential collaborator.',
    'List 3 goals for this week.',
    'Capture a quick thought about a project.',
    'Who would be a valuable connection right now?',
    'What knowledge is missing from your network?',
] as const;

// ============================================================================
// Seam Roles - re-exported from dedicated module
// ============================================================================

export { SEAM_ROLES, resolveSeamId, getSeamIdsForRole } from './constants/seams.js';
// SeamRole is re-exported from ui/strategy via ui/index

// ============================================================================
// UI Constants (shared)
// ============================================================================

export const UI_CONSTANTS = {
    SIDEBAR_WIDTH: 320,
    SIDEBAR_COLLAPSED_WIDTH: 48,
    MAX_SIDEBAR_WIDTH: 600,
    ITEM_HEIGHT: 84,
} as const;

// ============================================================================
// Platform Constants
// ============================================================================

/**
 * Detects if running on a Mac-like platform (Mac, iPhone, iPad, iPod)
 * Works in browser environments; returns false in Node.js
 */
export function isMac(): boolean {
    return typeof navigator !== 'undefined' 
        && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
}

const _isMac = isMac();
export const MOD_LABEL = _isMac ? '⌘' : 'Ctrl';
export const ALT_LABEL = _isMac ? '⌥' : 'Alt';

export function modShortcut(key: string): string {
    return `${MOD_LABEL}+${key}`;
}

// ============================================================================
// Loop Config Schema (re-exported for optimize)
// ============================================================================

export interface LoopConfigSchema {
    definitions: {
        loopConfig: Record<string, unknown>;
    };
}

let cachedLoopSchema: LoopConfigSchema | null = null;

export async function loadLoopConfigSchema(): Promise<LoopConfigSchema> {
    if (cachedLoopSchema) return cachedLoopSchema;
    // In Node.js (CLI), use fs/promises; in browser, use fetch
    if (typeof process !== 'undefined' && process.versions?.node) {
        const { readFile } = await import('fs/promises');
        const { join } = await import('path');
        // Schema is at loop/schema.json relative to monorepo root
        const schemaText = await readFile(join(getNotentionProjectRoot(), 'data/loop/schema.json'), 'utf-8');
        cachedLoopSchema = JSON.parse(schemaText);
    } else {
        const response = await fetch(`${getNotentionProjectRoot()}/data/loop/schema.json`);
        cachedLoopSchema = await response.json() as LoopConfigSchema;
    }
    return cachedLoopSchema!;
}

export async function validateLoopConfig(config: unknown): Promise<void> {
    const { default: Ajv } = await import('ajv');
    const schema = await loadLoopConfigSchema();
    const ajv = new Ajv({ allErrors: true, validateSchema: false });
    const validate = ajv.compile({
        ...schema.definitions.loopConfig,
        definitions: schema.definitions,
    });
    const valid = validate(config);
    if (!valid) {
        throw new Error(`Loop config validation failed: ${JSON.stringify(validate.errors, null, 2)}`);
    }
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

// ============================================================================
// Type exports for consumers
// ============================================================================

export type {
    // Re-export commonly used types
} from './types/index.js';

// Re-export settings schema for validation
export * from './config/settingsSchema.js';