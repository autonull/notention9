import React from 'react';
import { ScoredMatch, PropertyMatch, MatchDetails, MatchState } from '@notention/core';
import {FOLLOW_THROUGH, followThroughActions, type FollowThroughAction} from '../../services/matchFollowThrough';
import {
    SparklesIcon,
    TagIcon,
    NetworkIcon,
    UserPlusIcon,
    ChatIcon,
    ClockIcon,
    CheckCircleIcon,
    ExclamationTriangleIcon,
    QuestionMarkCircleIcon,
    ChevronDownIcon,
    XMarkIcon,
    ArrowRightIcon,
} from '../ui/icons';
import {Button} from '../ui/Button';
import {formatPropertyRange, formatPropertyValue, formatPropertyValues} from '../../utils/propertyDisplay';
import {getSelectedVariant} from '../../dev/generatedMatchCard';

interface MatchItemProps {
    match: ScoredMatch;
    isLocal: boolean;
    isContact?: boolean | undefined;
    onClick?: (() => void) | undefined;
    onConnect?: (() => void) | undefined;
    onChat?: (() => void) | undefined;
    onRespond?: (() => void) | undefined;
    onFollowThrough?: ((action: FollowThroughAction) => void) | undefined;
    receiptState?: MatchState | undefined;
    receiptEventId?: string | undefined;
    onView?: (() => void) | undefined;
    onExplanation?: ((action: 'explained' | 'dismissed') => void) | undefined;
    onCorrect?: ((key: string) => void) | undefined;
}

function getMatchTypeLabel(details?: MatchDetails): string {
    if (!details) return 'Matched';
    switch (details.type) {
        case 'exact': return 'Exact match';
        case 'alias': return 'Alias match';
        case 'fuzzy': return 'Fuzzy match';
        case 'range': return 'Range match';
        case 'partial': return 'Partial match';
        case 'geo': return 'Geographic match';
        case 'date': return 'Date match';
        default: return 'Matched';
    }
}

export function MatchItem({
    match,
    isLocal,
    isContact = false,
    onClick,
    onConnect,
    onChat,
    onRespond,
    onFollowThrough,
    receiptState,
    receiptEventId,
    onView,
    onExplanation,
    onCorrect,
}: MatchItemProps) {
    const { note, result, direction } = match;
    const heading = note.title || note.content?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    // Variant expanded-reason (P1.4): badge/conflict reasons render in full
    // instead of trunc-switching to the title attribute.
    const uisgVariant = getSelectedVariant('surface.match-card');
    const expandedReason = uisgVariant === 'expanded-reason';
    // Variant value-humanized (§3.2): expanded detail lines format dates,
    // coordinates, and ontology paths for reading; the default (value-raw)
    // keeps the storage dump. Editor inputs are never gated — they stay raw.
    const valueVariant = getSelectedVariant('surface.propertyeditor');
    const humanizedValues = valueVariant === 'value-humanized';
    const displayValues = (values: string[]): string =>
        humanizedValues ? formatPropertyValues(values) : values.join(', ');
    const score = Math.round(result.score * 100);
    const followThrough = followThroughActions(receiptState);
    const [explanationsOpen, setExplanationsOpen] = React.useState(false);

    const handleExplanationToggle = (open: boolean) => {
        setExplanationsOpen(open);
        onExplanation?.(open ? 'explained' : 'dismissed');
    };

    return (
        <div
            onClick={onClick}
            className={`
                group relative flex flex-col gap-2 rounded-lg border border-[var(--app-line)] bg-[var(--app-surface)] p-2.5 transition-colors
                hover:border-[var(--app-line-strong)]
                ${isLocal ? 'cursor-pointer' : ''}
            `}
            data-testid="match-item"
            data-uisg-variant={uisgVariant ?? undefined}
            data-uisg-value-variant={valueVariant ?? undefined}
        >
            <div className="flex items-center gap-2">
                <span className="text-[12px] font-semibold tabular-nums text-[var(--app-text-secondary)]">
                    {score}%
                </span>
                <span className="text-[11px] text-[var(--app-faint)]">match</span>
                {direction && (
                    <span
                        className="text-[11px] text-[var(--app-faint)]"
                        title={direction === 'outgoing' ? 'Your note matches this one' : 'This note matches yours'}
                    >
                        · {direction}
                    </span>
                )}
                {note.author && !isLocal && (
                    <span className="ml-auto flex max-w-[9rem] items-center gap-1 truncate font-mono text-[11px] text-[var(--app-faint)]">
                        <NetworkIcon className="h-3 w-3 shrink-0" />
                        {note.author.slice(0, 8)}…
                    </span>
                )}
            </div>

            <div className="min-w-0">
                {onClick ? (
                    <button
                        type="button"
                        onClick={(event) => { event.stopPropagation(); onClick(); }}
                        className="line-clamp-2 text-left text-[12px] font-medium leading-4 text-[var(--app-text-secondary)] hover:text-[var(--app-text)]"
                        data-testid="match-open"
                    >
                        {heading}
                    </button>
                ) : (
                    <p className="line-clamp-2 text-[12px] font-medium leading-4 text-[var(--app-text-secondary)]">
                        {heading}
                    </p>
                )}
                {result.summary && (
                    <p className="mt-1 text-[11px] leading-4 text-[var(--app-muted)]" data-testid="match-summary">
                        {result.summary}
                    </p>
                )}
                {receiptEventId && (
                    <p className="mt-1 text-xs leading-4 text-[var(--app-faint)]" data-testid="match-delivery">
                        Receipt recorded · {receiptEventId.slice(0, 8)}
                    </p>
                )}
            </div>

            <div className="flex flex-wrap gap-1" data-testid="match-explanations">
                {result.matches.map((m, i) => (
                    <MatchBadge key={`match-${i}`} match={m} expanded={expandedReason} />
                ))}

                {result.conflicts?.map((m, i) => (
                    <span
                        key={`conflict-${i}`}
                        className="inline-flex items-center gap-1 rounded border border-[var(--app-line)] bg-[var(--app-raised)] px-1.5 py-0.5 text-[11px] text-[var(--app-muted)]"
                        title={m.reason}
                    >
                        <XMarkIcon className="h-2.5 w-2.5 text-[var(--color-error-text)]/80" />
                        {m.reason}
                    </span>
                ))}

                {(result.unmet?.length ? result.unmet : result.missing?.map(p => ({key: p.key, reason: `Missing property: ${p.key}`})) ?? []).map((item, i) => (
                    <button
                        key={`missing-${i}`}
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onCorrect?.(item.key); }}
                        className="inline-flex items-center gap-1 rounded border border-dashed border-[var(--app-line-strong)] px-1.5 py-0.5 text-[11px] text-[var(--app-faint)] hover:text-[var(--app-text)]"
                        title={item.reason}
                        data-testid={`match-correct-${item.key}`}
                    >
                        <QuestionMarkCircleIcon className="h-2.5 w-2.5" />
                        Missing: {item.key}
                    </button>
                ))}

                {result.assumptions?.map((assumption, i) => (
                    <span
                        key={`assumption-${i}`}
                        className="inline-flex items-center gap-1 rounded border border-dashed border-[var(--app-line)] px-1.5 py-0.5 text-[11px] text-[var(--app-muted)]"
                        title={`${assumption.source} assumption (${Math.round(assumption.confidence * 100)}%)`}
                    >
                        <SparklesIcon className="h-2.5 w-2.5"/>
                        Assumed: {assumption.key}
                    </span>
                ))}
            </div>

            <div className="flex items-center justify-between">
                <Button
                    size="xs"
                    variant="ghost"
                    onClick={(e) => {
                        e.stopPropagation();
                        handleExplanationToggle(!explanationsOpen);
                    }}
                    icon={explanationsOpen ? ChevronDownIcon : ArrowRightIcon}
                    className="text-[var(--app-faint)] hover:text-[var(--app-text)]"
                    data-testid="match-explanation-toggle"
                    aria-expanded={explanationsOpen}
                    aria-controls={`match-explanation-${note.id}`}
                >
                    {explanationsOpen ? 'Hide details' : 'Why this match?'}
                </Button>

                <div className="flex gap-1.5">
                    {followThrough.length > 0 && onFollowThrough ? (
                        <>
                            {followThrough.map(action => (
                                <Button
                                    key={action}
                                    size="xs"
                                    variant={action === 'accept' ? 'primary' : 'secondary'}
                                    onClick={(e) => { e.stopPropagation(); onFollowThrough(action); }}
                                    data-testid={`match-${action}-button`}
                                >
                                    {FOLLOW_THROUGH[action].label}
                                </Button>
                            ))}
                        </>
                    ) : isLocal ? (
                        <Button
                            size="xs"
                            variant="secondary"
                            onClick={(e) => { e.stopPropagation(); onRespond?.(); }}
                            icon={ArrowRightIcon}
                            data-testid="match-respond-button"
                        >
                            Respond
                        </Button>
                    ) : isContact ? (
                        <Button
                            size="xs"
                            variant="secondary"
                            onClick={(e) => { e.stopPropagation(); onChat?.(); }}
                            icon={ChatIcon}
                        >
                            Chat
                        </Button>
                    ) : (
                        <Button
                            size="xs"
                            variant="secondary"
                            onClick={(e) => { e.stopPropagation(); onConnect?.(); }}
                            icon={UserPlusIcon}
                        >
                            Connect
                        </Button>
                    )}
                </div>
            </div>

            {explanationsOpen && (
                <div
                    id={`match-explanation-${note.id}`}
                    className="animate-slide-in-down space-y-3 border-t border-[var(--app-line)] pt-3"
                    data-testid="match-explanation-details"
                >
                    <div className="space-y-2">
                        {result.matches.map((m, i) => (
                            <MatchDetail key={`detail-${i}`} match={m} index={i} humanizedValues={humanizedValues} />
                        ))}
                    </div>

                    {result.conflicts && result.conflicts.length > 0 && (
                        <div className="space-y-2">
                            <div className="text-[12px] font-medium text-[var(--app-text-secondary)]">Conflicts</div>
                            {result.conflicts.map((m, i) => (
                                <div
                                    key={`conflict-detail-${i}`}
                                    className="rounded border border-[var(--color-error)]/20 bg-[var(--color-error-bg)] p-2 text-[11px] text-[var(--color-error-text)]"
                                >
                                    <div className="flex items-center gap-1">
                                        <XMarkIcon className="h-3 w-3" />
                                        <span>{m.reason}</span>
                                    </div>
                                    <div className="text-xs text-[var(--app-faint)] ml-4">
                                        Request: {m.requestProp.key} {m.requestProp.operator} {displayValues(m.requestProp.values)}
                                    </div>
                                    <div className="text-xs text-[var(--app-faint)] ml-4">
                                        Offer: {m.offerProp.key} {m.offerProp.operator} {displayValues(m.offerProp.values)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {result.missing && result.missing.length > 0 && (
                        <div className="space-y-2">
                            <div className="text-[12px] font-medium text-[var(--app-text-secondary)]">Missing properties</div>
                            {result.missing.map((p, i) => (
                                <div
                                    key={`missing-detail-${i}`}
                                    className="rounded border border-dashed border-[var(--app-line-strong)] bg-[var(--app-surface)] p-2 text-sm text-[var(--app-faint)]"
                                >
                                    <div className="flex items-center gap-1">
                                        <QuestionMarkCircleIcon className="h-3 w-3" />
                                        Missing: {p.key}
                                    </div>
                                    <div className="text-xs text-[var(--app-faint)] ml-4">
                                        Request expected: {p.key} {p.operator} {displayValues(p.values)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                </div>
            )}
        </div>
    );
}

const MatchBadge: React.FC<{ match: PropertyMatch; expanded?: boolean }> = ({ match, expanded = false }) => {
    const type = match.details?.type || 'unknown';
    const details = match.details;
    const key = match.requestProp.key;
    const offerValue = formatPropertyValue(match.offerProp.values[0] ?? '');
    const requestRange = formatPropertyRange(match.requestProp.values);
    let icon: React.ReactNode = null;
    let text = match.reason;

    switch (type) {
        case 'alias':
            icon = <TagIcon className="h-2.5 w-2.5" />;
            text = `${key} ≈ ${offerValue}`;
            break;
        case 'fuzzy':
            icon = <SparklesIcon className="h-2.5 w-2.5" />;
            text = `${key} ≈ ${offerValue}`;
            break;
        case 'range':
            text = `${key} ${details?.valueMatch === 'out' ? 'outside' : 'within'} ${requestRange}`;
            break;
        case 'date':
            icon = <ClockIcon className="h-2.5 w-2.5" />;
            text = `${key} ${offerValue}`;
            break;
        case 'partial':
            icon = <ExclamationTriangleIcon className="h-2.5 w-2.5" />;
            text = match.requestProp.operator === 'contains'
                ? `${key} contains ${offerValue}`
                : match.requestProp.operator === 'excludes'
                    ? `${key} excludes ${offerValue}`
                    : `${key}: ${offerValue}`;
            break;
        case 'substring':
            icon = <ExclamationTriangleIcon className="h-2.5 w-2.5" />;
            text = match.requestProp.operator === 'contains'
                ? `${key} contains ${offerValue}`
                : `${key}: ${offerValue}`;
            break;
        case 'exact':
            icon = <CheckCircleIcon className="h-2.5 w-2.5" />;
            text = `${key}: ${offerValue}`;
            break;
    }

    return (
        <span
            className="inline-flex items-center gap-1 rounded border border-[var(--app-line)] bg-[var(--app-raised)] px-1.5 py-0.5 text-[11px] text-[var(--app-muted)]"
            title={match.reason}
        >
            {icon}
            <span className={expanded ? 'whitespace-normal break-words' : 'truncate'} data-uisg-expanded={expanded || undefined}>{text}</span>
        </span>
    );
};

const MatchDetail: React.FC<{ match: PropertyMatch; index: number; humanizedValues?: boolean | undefined }> = ({ match, index, humanizedValues }) => {
    const displayValues = (values: string[]): string =>
        humanizedValues ? formatPropertyValues(values) : values.join(', ');
    const type = match.details?.type || 'unknown';
    const key = match.requestProp.key;
    const offerValue = formatPropertyValue(match.offerProp.values[0] ?? '');
    const requestRange = formatPropertyRange(match.requestProp.values);
    let icon: React.ReactNode = null;
    let typeLabel = getMatchTypeLabel(match.details);
    let detailText = match.reason;

    switch (type) {
        case 'alias':
            icon = <TagIcon className="h-3.5 w-3.5" />;
            detailText = `${key} matches via alias: ${offerValue}`;
            break;
        case 'fuzzy':
            icon = <SparklesIcon className="h-3.5 w-3.5" />;
            detailText = `${key} fuzzy matches: ${offerValue}`;
            break;
        case 'range':
            detailText = `${key} is ${match.details?.valueMatch === 'out' ? 'outside' : 'within'} ${requestRange} (offer: ${offerValue})`;
            break;
        case 'date':
            icon = <ClockIcon className="h-3.5 w-3.5" />;
            detailText = `${key} date match: ${offerValue}`;
            break;
        case 'partial':
            icon = <ExclamationTriangleIcon className="h-3.5 w-3.5" />;
            detailText = match.requestProp.operator === 'contains'
                ? `${key} contains ${offerValue}`
                : match.requestProp.operator === 'excludes'
                    ? `${key} excludes ${offerValue}`
                    : `${key}: ${offerValue}`;
            break;
        case 'substring':
            icon = <ExclamationTriangleIcon className="h-3.5 w-3.5" />;
            detailText = match.requestProp.operator === 'contains'
                ? `${key} contains ${offerValue}`
                : `${key}: ${offerValue}`;
            break;
        case 'exact':
            icon = <CheckCircleIcon className="h-3.5 w-3.5" />;
            detailText = `${key} exact match: ${offerValue}`;
            break;
    }

    return (
        <div className="flex items-start gap-2 p-2 rounded border border-[var(--app-line)] bg-[var(--app-raised)]">
            {icon && <span className="shrink-0 mt-0.5">{icon}</span>}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                    <span className="text-sm font-medium text-[var(--app-text-secondary)]">{typeLabel}</span>
                    <span className="text-xs text-[var(--app-faint)] uppercase">{type}</span>
                </div>
                <div className="text-meta text-[var(--app-muted)] mt-0.5">{detailText}</div>
                <div className="text-xs text-[var(--app-faint)] mt-1 font-mono">
                    Request: {match.requestProp.key} {match.requestProp.operator} {displayValues(match.requestProp.values)}
                    {' · '}
                    Offer: {match.offerProp.key} {match.offerProp.operator} {displayValues(match.offerProp.values)}
                </div>
            </div>
        </div>
    );
};