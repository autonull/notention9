// Minimal core entry point for simulator - self-contained, no external deps
// Inlined from @notention/core/utils and @notention/core/config

/** Generate a simple unique ID */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Detect if running on Mac-like platform */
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
