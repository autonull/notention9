import React from 'react';
import {cn} from '../../utils/ui';

const MAX_SEGMENTS = 8;

interface MatchStrengthBarProps {
    matched: number;
    required: number;
    missingKeys?: string[];
    /** Full summary sentence, carried sr-only (visible text is the bar). */
    summary?: string | undefined;
}

/**
 * Relative match strength as segmented ticks (TODO50 #23): one tick per
 * requirement, filled = met. Caps at MAX_SEGMENTS with proportional fill;
 * the exact count stays in the accessible label and fraction text.
 */
export function MatchStrengthBar({matched, required, missingKeys = [], summary}: MatchStrengthBarProps) {
    if (required <= 0) return null;
    const segments = Math.min(required, MAX_SEGMENTS);
    const filled = required <= MAX_SEGMENTS ? matched : Math.round(segments * matched / required);
    return (
        <div className="mt-1 flex items-center gap-1.5" data-testid="match-strength">
            <span role="img" aria-label={`Matched ${matched} of ${required} requirements`} className="flex items-center gap-1">
                {Array.from({length: segments}, (_, index) => (
                    <span
                        key={index}
                        aria-hidden="true"
                        className={cn('h-2 w-3 rounded-full', index < filled ? 'bg-[var(--app-accent)]' : 'bg-[var(--app-line-strong)]')}
                    />
                ))}
            </span>
            <span className="text-ui-sm tabular-nums text-[var(--app-text-secondary)]">{matched}/{required}</span>
            {missingKeys.length > 0 && (
                <span className="min-w-0 truncate text-ui-xs text-[var(--app-muted)]">missing {missingKeys.slice(0, 2).join(', ')}</span>
            )}
            {summary && <span className="sr-only" data-testid="match-summary">{summary}</span>}
        </div>
    );
}
