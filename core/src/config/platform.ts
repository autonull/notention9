/**
 * Platform & UI Constants
 */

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