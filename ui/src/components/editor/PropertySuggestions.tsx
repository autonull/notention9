import type {Property} from '@notention/core';

interface PropertySuggestionsProps {
    suggestions: Property[];
    onAccept: (property: Property) => void;
    onDismiss: (property: Property) => void;
}

/**
 * Review strip for Magic-queued property suggestions (#65). The magic
 * button queues proposals in SuggestionContext and toasts 'Review them
 * below' — this renders that review: accept applies the property to
 * the note (operator preserved), dismiss drops the proposal.
 */
export function PropertySuggestions({suggestions, onAccept, onDismiss}: PropertySuggestionsProps) {
    if (suggestions.length === 0) return null;

    return (
        <div data-testid="property-suggestions" role="region" aria-label="Suggested details"
            className="shrink-0 space-y-1 border-b border-[var(--app-line)] bg-[var(--app-panel)] px-4 py-2">
            <div className="text-xs font-bold tracking-widest text-[var(--app-muted)]">SUGGESTED DETAILS</div>
            {suggestions.map((property, index) => (
                <div key={`${property.key}:${property.operator}:${property.values.join(',')}:${index}`}
                    className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate text-[var(--app-text)]">
                        <span className="font-semibold">{property.key}</span>
                        <span className="text-[var(--app-muted)]"> {property.operator} </span>
                        {property.values.join(', ')}
                    </span>
                    <span className="flex shrink-0 gap-1">
                        <button type="button" data-testid="property-suggestion-accept"
                            aria-label={`Accept ${property.key}`}
                            onClick={() => onAccept(property)}
                            className="rounded-md px-2 py-1 text-xs font-medium text-[var(--color-success-text)] hover:bg-[var(--color-success-bg)]">
                            Accept
                        </button>
                        <button type="button" data-testid="property-suggestion-dismiss"
                            aria-label={`Dismiss ${property.key}`}
                            onClick={() => onDismiss(property)}
                            className="rounded-md px-2 py-1 text-xs font-medium text-[var(--app-muted)] hover:bg-[var(--app-hover)]">
                            Dismiss
                        </button>
                    </span>
                </div>
            ))}
        </div>
    );
}
