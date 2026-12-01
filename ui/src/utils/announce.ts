/**
 * Screen-reader live-region announcer.
 *
 * Pure DOM so any surface can announce async results without a React provider.
 * The `AccessibilityProvider` owns the persistent element; this creates it on
 * demand if a call arrives first.
 */
const ANNOUNCER_ID = 'a11y-announcer';

function ensureAnnouncer(): HTMLElement | null {
    if (typeof document === 'undefined') return null;
    let announcer = document.getElementById(ANNOUNCER_ID);
    if (!announcer) {
        announcer = document.createElement('div');
        announcer.id = ANNOUNCER_ID;
        announcer.setAttribute('role', 'status');
        announcer.setAttribute('aria-live', 'polite');
        announcer.setAttribute('aria-atomic', 'true');
        announcer.className = 'sr-only';
        document.body.appendChild(announcer);
    }
    return announcer;
}

/** Announces a message to assistive tech. Repeats clear first so they re-read. */
export function announceToScreenReader(message: string, priority: 'polite' | 'assertive' = 'polite'): void {
    const announcer = ensureAnnouncer();
    if (!announcer || !message) return;
    announcer.setAttribute('aria-live', priority);
    announcer.textContent = '';
    // Force reflow so repeated identical messages are re-announced.
    void announcer.offsetWidth;
    announcer.textContent = message;
}
