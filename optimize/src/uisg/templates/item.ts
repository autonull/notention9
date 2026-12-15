import type { UisgSurface, UisgGraph } from '../types.js';
import type { TemplateTarget } from './render.js';
import { BaseTemplate } from './base.js';

export const itemTemplate = new (class extends BaseTemplate {
  constructor() {
    super({
      shape: 'item',
      name: 'item',
      description: 'Card/list item with match details, explanation, and actions',
      defaultImports: [
        'import React, { useState } from \'react\';',
        'import { cn } from \'../../utils/ui\';',
        'import { Button } from \'../ui/Button\';',
        'import { ArrowRightIcon, ExternalLinkIcon, MessageSquareIcon, QuestionMarkCircleIcon, UserPlusIcon } from \'../ui/icons\';',
        'import type { Note, ScoredMatch, PropertyMatch, Property } from \'@notention/core\';',
        'import { formatPropertyValues } from \'../../utils/propertyDisplay\';',
        'import { getSelectedVariant } from \'../../dev/generatedMatchCard\';',
      ],
      defaultTestImports: [
        'import { render, screen, fireEvent } from \'@testing-library/react\';',
        'import { describe, it, expect, vi } from \'vitest\';',
      ],
    });
  }

  generateComponent(surface: UisgSurface, _graph: UisgGraph, target: TemplateTarget): string {
    if (target !== 'react') return this.generateNonReactComponent(surface, target);

    const componentName = this.deriveComponentName(surface);
    const testId = this.deriveTestId(surface);

    return `${this.generateHeader(surface)}
${this.getCommonImports(surface, target).join('\n')}

interface ${componentName}Props {
    match: {
        note: { id: string; title?: string; content?: string; author?: string };
        result: {
            score: number;
            summary?: string | undefined;
            matches: PropertyMatch[];
            conflicts?: PropertyMatch[] | undefined;
            missing?: Property[] | undefined;
            scoreBreakdown?: { matched: number; required: number } | undefined;
        };
        direction?: string | undefined;
    };
    isLocal: boolean;
    isContact?: boolean | undefined;
    onClick?: () => void | undefined;
    onConnect?: () => void | undefined;
    onChat?: () => void | undefined;
    onRespond?: () => void | undefined;
    onView?: () => void | undefined;
    onExplanation?: (action: 'explained' | 'dismissed') => void | undefined;
}

const MATCH_TYPE_LABELS: Record<string, string> = {
    request: 'Request',
    offer: 'Offer',
    event: 'Event',
    note: 'Note',
};

function formatExplanationReason(reason: string): string {
    return reason
        .split('_')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
}

export function ${componentName}({
    match,
    isLocal,
    isContact = false,
    onClick,
    onConnect,
    onChat,
    onRespond,
    onView,
    onExplanation,
}: ${componentName}Props) {
    const { note, result, direction } = match;
    const matchType = direction ?? 'note';

    const [showExplanation, setShowExplanation] = useState(false);

    // value-humanized variant (TODO46 §3.2): detail values formatted for
    // reading (dates, coordinates, ontology paths); default stays raw.
    const valueVariant = getSelectedVariant('surface.propertyeditor');
    const displayValues = (values: string[]): string =>
        valueVariant === 'value-humanized' ? formatPropertyValues(values) : values.join(', ');

    // Quiet row (TODO50 \u00a72.3 slice 2): collapsed card is title + one-line
    // why + primary action; score/type and match/conflict/missing detail
    // live behind the explanation disclosure (View moves there too).
    const firstMatch = result.matches[0];
    const why = result.summary
        || (firstMatch ? firstMatch.requestProp.key + ' ' + firstMatch.requestProp.operator + ' ' + displayValues(firstMatch.requestProp.values) + (firstMatch.reason ? ' \u2014 ' + formatExplanationReason(firstMatch.reason) : '') : undefined)
        || note.content?.replace(/<[^>]*>/g, ' ').replace(/\\s+/g, ' ').trim()
        || undefined;
    // Strength bar (TODO50 #23): standard summary becomes segmented ticks;
    // the sentence stays sr-only. Inline mirror of ui MatchStrengthBar.
    const matchedCount = result.scoreBreakdown?.matched ?? result.matches.length;
    const requiredCount = result.scoreBreakdown?.required ?? matchedCount + (result.missing?.length ?? 0);
    const standardSummary = why?.startsWith('Matched ');
    const missingKeys = (result.missing?.map(prop => prop.key) ?? []).filter(Boolean);
    const strengthSegments = Math.min(requiredCount, 8);
    const strengthFilled = requiredCount <= 0 ? 0 : requiredCount <= 8 ? matchedCount : Math.round(strengthSegments * matchedCount / requiredCount);
    // Match actions are uniform icon-only chips (TODO50 §2.14):
    // completeness lives in the ticks above, not in button color.

    return (
        <article
            className={cn(
                'group relative rounded-lg bg-[var(--app-surface)] p-3 transition-colors',
                'hover:bg-[var(--app-raised)]',
                onClick && 'cursor-pointer'
            )}
            data-testid="${testId}"
            data-uisg-value-variant={valueVariant ?? undefined}
            data-selected={!!onClick}
            onClick={onClick}
            tabIndex={onClick ? 0 : undefined}
            onKeyDown={onClick ? e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); }} : undefined}
        >
            {/* Actions ride the title row (TODO50 §2.26): no separate
                action row, so collapsed cards are title + strength only. */}
            <div>
                <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                        {note.title && (
                            <h4 className="line-clamp-2 text-ui-md font-semibold leading-4 text-[var(--app-text)]">{note.title}</h4>
                        )}
                    </div>

                <div className="flex shrink-0 items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => { setShowExplanation(!showExplanation); onExplanation?.(showExplanation ? 'dismissed' : 'explained'); }}
                        className="inline-flex items-center rounded p-1 text-[var(--app-muted)] transition-colors hover:text-[var(--app-text)]"
                        data-testid="${testId}-explanation-toggle"
                        aria-label="Explain"
                        title="Explain"
                        aria-expanded={showExplanation}
                        aria-controls="${testId}-explanation-details"
                    >
                        <QuestionMarkCircleIcon className="w-4 h-4" />
                    </button>
                    {!isLocal && !isContact && onConnect && (
                        <Button size="xs" variant="secondary" onClick={onConnect} data-testid="${testId}-connect-button" aria-label="Connect" title="Connect">
                            <UserPlusIcon className="h-4 w-4" />
                        </Button>
                    )}
                    {!isLocal && isContact && onChat && (
                        <Button size="xs" variant="secondary" onClick={onChat} data-testid="${testId}-chat-button" aria-label="Chat" title="Chat">
                            <MessageSquareIcon className="h-4 w-4" />
                        </Button>
                    )}
                    {isLocal && onRespond && (
                        <Button size="xs" variant="secondary" onClick={onRespond} data-testid="${testId}-respond-button" aria-label="Respond" title="Respond">
                            <ArrowRightIcon className="h-4 w-4" />
                        </Button>
                    )}
                    </div>
                </div>
                {standardSummary && requiredCount > 0 ? (
                    <div className="mt-1 flex items-center gap-1.5" data-testid="match-strength">
                        <span role="img" aria-label={\`Matched \${matchedCount} of \${requiredCount} requirements\`} className="flex items-center gap-1">
                            {Array.from({length: strengthSegments}, (_, index) => (
                                <span key={index} aria-hidden="true" className={cn('h-2 w-3 rounded-full', index < strengthFilled ? 'bg-[var(--app-accent)]' : 'bg-[var(--app-line-strong)]')} />
                            ))}
                        </span>
                        <span className="text-ui-sm tabular-nums text-[var(--app-text-secondary)]">{matchedCount}/{requiredCount}</span>
                        {missingKeys.length > 0 && (
                            <span className="min-w-0 truncate text-ui-xs text-[var(--app-muted)]">missing {missingKeys.slice(0, 2).join(', ')}</span>
                        )}
                        <span className="sr-only" data-testid="match-summary">{why}</span>
                    </div>
                ) : why && (
                    <p className="mt-1 line-clamp-1 text-ui-xs leading-4 text-[var(--app-muted)]" data-testid="match-summary">{why}</p>
                )}
            </div>

            {showExplanation && (
                <div id="${testId}-explanation-details" data-testid="${testId}-explanation-details" className="mt-3 w-full p-3 rounded bg-[var(--app-raised)] text-ui-xs text-[var(--app-text-secondary)]">
                    <div className="mb-1 flex items-center gap-2 text-[var(--app-muted)]">
                        <span>Score: {Math.round(result.score * 100)}%</span>
                        <span aria-hidden="true">·</span>
                        <span>{MATCH_TYPE_LABELS[matchType] ?? matchType}</span>
                    </div>
                    <div className="font-medium text-[var(--app-text)] mb-1">How this match works</div>
                    <div className="space-y-1">
                        {result.matches.map((m, i) => (
                            <div key={i}>
                                <span className="font-mono">{m.requestProp.key}</span>
                                <span className="mx-1">{m.requestProp.operator}</span>
                                <span>{displayValues(m.requestProp.values)}</span>
                                {' → '}
                                <span className="font-medium">{displayValues(m.offerProp.values)}</span>
                                {m.reason && <span className="ml-2 text-[var(--app-muted)]">({formatExplanationReason(m.reason)})</span>}
                            </div>
                        ))}
                        {result.conflicts?.map((c, i) => (
                            <div key={i} className="text-[var(--color-danger)]">
                                CONFLICT: <span className="font-mono">{c.requestProp.key}</span> expected {displayValues(c.requestProp.values)} but got {displayValues(c.offerProp.values)}{c.reason && <span className="ml-2">({formatExplanationReason(c.reason)})</span>}
                            </div>
                        ))}
                        {result.missing?.map((m, i) => (
                            <div key={i} className="text-[var(--color-warning)]">
                                MISSING: <span className="font-mono">{m.key}</span> {m.operator} {displayValues(m.values)}
                            </div>
                        ))}
                    </div>
                    {onView && (
                        <div className="mt-2">
                            <Button size="xs" variant="ghost" onClick={onView} data-testid="${testId}-view-button">
                                <ExternalLinkIcon className="w-3 h-3" />
                                View
                            </Button>
                        </div>
                    )}
                </div>
            )}
        </article>
    );
}
`;
  }

  generateTest(surface: UisgSurface, _graph: UisgGraph, target: TemplateTarget): string {
    if (target !== 'react') return this.generateNonReactTest(surface, target);

    const componentName = this.deriveComponentName(surface);
    const testId = this.deriveTestId(surface);
    const imports = this.getTestImports(surface, target);

    return `${this.generateHeader(surface)}
${imports.join('\n')}

const mockMatch = {
    note: { id: 'test-1', title: 'Test Note', content: 'Test content', author: 'author-1' },
    result: {
        score: 0.85,
        matches: [
            { requestProp: { key: 'skill', operator: 'eq', values: ['typescript'] }, offerProp: { key: 'skill', operator: 'eq', values: ['typescript'] }, compatibility: 1, reason: 'exact_match' },
            { requestProp: { key: 'availability', operator: 'includes', values: ['weekends'] }, offerProp: { key: 'schedule', operator: 'includes', values: ['weekends'] }, compatibility: 1, reason: 'cross_key_match' },
        ],
        conflicts: [
            { requestProp: { key: 'price', operator: 'lte', values: ['50'] }, offerProp: { key: 'rate', operator: 'eq', values: ['75'] }, compatibility: 0, reason: 'value_mismatch' },
        ],
        missing: [
            { key: 'certification', operator: 'eq', values: ['aws'] },
        ],
    },
    direction: 'request',
};

describe('${componentName} (generated)', () => {
    // Quiet row (TODO50 \u00a72.3 slice 2): collapsed card shows title +
    // one-line why + primary action; score, type, and the full
    // match/conflict/missing breakdown sit behind the disclosure.
    it('renders a quiet row: title and one-line why, score behind details', () => {
        render(<${componentName} match={mockMatch} isLocal={false} />);
        expect(screen.getByTestId('${testId}')).toBeInTheDocument();
        expect(screen.getByText('Test Note')).toBeInTheDocument();
        expect(screen.getByTestId('match-summary')).toHaveTextContent(/Exact Match/);
        expect(screen.queryByText('Score: 85%')).not.toBeInTheDocument();
        fireEvent.click(screen.getByTestId('${testId}-explanation-toggle'));
        expect(screen.getByText('Score: 85%')).toBeInTheDocument();
        expect(screen.getByText('Request')).toBeInTheDocument();
    });

    it('shows matches with reasons in details', () => {
        render(<${componentName} match={mockMatch} isLocal={false} />);
        fireEvent.click(screen.getByTestId('${testId}-explanation-toggle'));
        expect(screen.getByText('(Exact Match)')).toBeInTheDocument();
        expect(screen.getByText('(Cross Key Match)')).toBeInTheDocument();
    });

    it('shows conflicts in details', () => {
        render(<${componentName} match={mockMatch} isLocal={false} />);
        expect(screen.queryByText(/expected 50/)).not.toBeInTheDocument();
        fireEvent.click(screen.getByTestId('${testId}-explanation-toggle'));
        expect(screen.getByText(/Value Mismatch/)).toBeInTheDocument();
        expect(screen.getByText(/expected 50/)).toBeInTheDocument();
    });

    it('shows missing properties in details', () => {
        render(<${componentName} match={mockMatch} isLocal={false} />);
        expect(screen.getByTestId('${testId}')).not.toHaveTextContent(/certification/);
        fireEvent.click(screen.getByTestId('${testId}-explanation-toggle'));
        expect(screen.getByTestId('${testId}')).toHaveTextContent(/MISSING/);
        expect(screen.getByTestId('${testId}')).toHaveTextContent(/certification/);
    });

    it('shows Connect button for non-local non-contact match', () => {
        render(<${componentName} match={mockMatch} isLocal={false} isContact={false} onConnect={() => {}} />);
        expect(screen.getByTestId('${testId}-connect-button')).toBeInTheDocument();
    });

    it('shows Respond button for local match', () => {
        render(<${componentName} match={mockMatch} isLocal={true} onRespond={() => {}} />);
        expect(screen.getByTestId('${testId}-respond-button')).toBeInTheDocument();
    });

    it('shows a uniform icon-only Respond arrow (TODO50 §2.14)', () => {
        // mockMatch: 2 matched, 1 missing; completeness lives in the ticks.
        render(<${componentName} match={mockMatch} isLocal={true} onRespond={() => {}} />);
        const respond = screen.getByTestId('${testId}-respond-button');
        expect(respond).toHaveAttribute('aria-label', 'Respond');
        expect(respond).toHaveAttribute('data-variant', 'secondary');
        expect(respond.textContent).toBe('');
    });

    it('keeps the same quiet Respond arrow for a complete match (TODO50 §2.14)', () => {
        render(<${componentName} match={{...mockMatch, result: {...mockMatch.result, missing: []}}} isLocal={true} onRespond={() => {}} />);
        const respond = screen.getByTestId('${testId}-respond-button');
        expect(respond).toHaveAttribute('aria-label', 'Respond');
        expect(respond).toHaveAttribute('data-variant', 'secondary');
    });

    it('toggles explanation details on button click', () => {
        render(<${componentName} match={mockMatch} isLocal={false} />);
        const toggleButton = screen.getByTestId('${testId}-explanation-toggle');
        expect(screen.queryByTestId('${testId}-explanation-details')).not.toBeInTheDocument();
        fireEvent.click(toggleButton);
        expect(screen.getByTestId('${testId}-explanation-details')).toBeInTheDocument();
        // #78: details span the card width below the header row; inside
        // the toggle column they shrink-wrapped and clipped at the rail edge.
        expect(screen.getByTestId('${testId}-explanation-details').parentElement?.tagName).toBe('ARTICLE');
    });

    it('strips HTML tags from note content excerpt when no summary or matches', () => {
        render(<${componentName} match={{...mockMatch, note: {...mockMatch.note, content: '<p>Frontend developer available</p>'}, result: {...mockMatch.result, matches: [], conflicts: [], missing: []}}} isLocal={false} />);
        expect(screen.getByText('Frontend developer available')).toBeInTheDocument();
        expect(screen.queryByText(/<p>/)).not.toBeInTheDocument();
    });

    it('has proper accessibility attributes', () => {
        render(<${componentName} match={mockMatch} isLocal={false} />);
        const toggleButton = screen.getByTestId('${testId}-explanation-toggle');
        expect(toggleButton).toHaveAttribute('aria-label', 'Explain');
        expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
        fireEvent.click(toggleButton);
        expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    });
});
`;
  }

  generatePropsSchema(surface: UisgSurface, _graph: UisgGraph): string {
    const schemaName = surface.id.replace(/[.-]/g, '_');
    const typeName = schemaName.replace(/-./g, (m: string) => m[1]!.toUpperCase());

    return `${this.generateHeader(surface)}
import { z } from 'zod';

export const ${schemaName}_PropsSchema = z.object({
    match: z.object({
        note: z.object({
            id: z.string(),
            title: z.string().optional(),
            content: z.string().optional(),
            author: z.string().optional(),
        }),
        result: z.object({
            score: z.number(),
            summary: z.string().optional(),
            matches: z.array(z.object({
                requestProp: z.object({
                    key: z.string(),
                    operator: z.string(),
                    values: z.array(z.string()),
                }),
                offerProp: z.object({
                    key: z.string(),
                    operator: z.string(),
                    values: z.array(z.string()),
                }),
                reason: z.string().optional(),
                details: z.object({
                    type: z.string(),
                    valueMatch: z.string().optional(),
                }).optional(),
            })),
            conflicts: z.array(z.object({
                reason: z.string(),
                requestProp: z.object({
                    key: z.string(),
                    operator: z.string(),
                    values: z.array(z.string()),
                }),
                offerProp: z.object({
                    key: z.string(),
                    operator: z.string(),
                    values: z.array(z.string()),
                }),
            })).optional(),
            missing: z.array(z.object({
                key: z.string(),
                operator: z.string(),
                values: z.array(z.string()),
            })).optional(),
        }),
        direction: z.string().optional(),
    }),
    isLocal: z.boolean(),
    isContact: z.boolean().optional(),
    onClick: z.function().optional(),
    onConnect: z.function().optional(),
    onChat: z.function().optional(),
    onRespond: z.function().optional(),
    onView: z.function().optional(),
    onExplanation: z.function().args(z.union([z.literal('explained'), z.literal('dismissed')])).returns(z.void()).optional(),
});

export type ${typeName}Props = z.infer<typeof ${schemaName}_PropsSchema>;
`;
  }
})();