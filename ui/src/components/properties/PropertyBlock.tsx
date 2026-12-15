import React, {useCallback, useEffect, useRef, useState} from 'react';
import {findAttributeDefInTree, OntologyNode, Property} from '@notention/core';
import {getConfidenceBucket, getConfidenceBucketLabel, getConfidenceBucketColor, type PropertyWithCalibration} from '@notention/core/extraction';
import {recordFriction, type FrictionKind} from '@notention/core/telemetry/journal';
import {AttributeWidget} from './widgets/registry';
import {OperatorDropdown} from './OperatorDropdown';
import {getCorrectionSuggestions, type CorrectionSuggestion} from './correctionSuggestions';
import {
    ClockIcon,
    CurrencyDollarIcon,
    MapPinIcon,
    TagIcon,
    BriefcaseIcon,
    TrashIcon,
    BoltIcon,
    ChartBarIcon,
    HomeIcon,
    XMarkIcon,
    LightBulbIcon,
    PinIcon,
    ThumbsUpIcon,
    ThumbsDownIcon,
    CheckIcon,
    EditIcon
} from '../ui/icons';

interface PropertyBlockProps {
    property: PropertyWithCalibration;
    onUpdate: (updated: Property) => void;
    onDelete: () => void;
    ontology: OntologyNode[];
    autoFocus?: boolean;
}

export function PropertyBlock({
    property,
    onUpdate,
    onDelete,
    ontology,
    autoFocus
}: PropertyBlockProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [localValue, setLocalValue] = useState(property.values[0] || '');
    const [hasChanges, setHasChanges] = useState(false);
    const blockRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (autoFocus) {
            setIsEditing(true);
        }
    }, [autoFocus]);

    const handleSave = useCallback(() => {
        if (hasChanges) {
            onUpdate({...property, values: [localValue]});
            blockRef.current?.classList.add('property-saved');
            setTimeout(() => {
                blockRef.current?.classList.remove('property-saved');
            }, 600);
        }
        setIsEditing(false);
        setHasChanges(false);
    }, [hasChanges, localValue, property, onUpdate]);

    const handleCancel = useCallback(() => {
        setLocalValue(property.values[0] || '');
        setIsEditing(false);
        setHasChanges(false);
    }, [property]);

    const handleChange = useCallback((value: string) => {
        setLocalValue(value);
        setHasChanges(value !== (property.values[0] || ''));
    }, [property]);

    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSave();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            handleCancel();
        }
    }, [handleSave, handleCancel]);

    const getWidget = () => {
        const attributeDef = findAttributeDefInTree(property.key, ontology);

        return (
            <AttributeWidget
                attribute={attributeDef}
                value={localValue}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                operator={property.operator}
            />
        );
    };

    // Get correction suggestions when editing
    const correctionSuggestions = isEditing 
        ? getCorrectionSuggestions(property, [property], ontology)
        : [];

    const getValidOperators = (key: string, ontology: OntologyNode[]): string[] => {
        const attributeDef = findAttributeDefInTree(key, ontology);
        if (!attributeDef) return ['is', 'contains', 'matches'];
        const operators = [
            ...(attributeDef.operators?.real ?? []),
            ...(attributeDef.operators?.imaginary ?? [])
        ];
        return operators.length > 0 ? operators : ['is'];
    };

    const IconComponent = getPropertyIcon(property.key);

    // Provenance display
    const provenance = property.provenance || 'user';
    const provenanceColors: Record<string, string> = {
        'deterministic': 'text-[var(--color-success-text)] bg-[var(--color-success-bg)] border-[var(--color-success-line)]',
        'pattern': 'text-[var(--color-info-text)] bg-[var(--color-info-bg)] border-[var(--color-info-line)]',
        'ai': 'text-[var(--app-accent-alt-text)] bg-[var(--app-accent-alt-soft)] border-[var(--app-accent-alt)]',
        'fuzzy': 'text-[var(--color-warning-text)] bg-[var(--color-warning-bg)] border-[var(--color-warning-line)]',
        'ontology-key': 'text-[var(--color-info-text)] bg-[var(--color-info-bg)] border-[var(--color-info-line)]',
        'user': 'text-[var(--app-muted)] bg-[var(--app-raised)] border-[var(--app-line)]',
        'inferred': 'text-[var(--color-warning-text)] bg-[var(--color-warning-bg)] border-[var(--color-warning-line)]',
    };
    const provenanceColor = provenanceColors[provenance] || provenanceColors['user'];
    
    // Confidence bucket display (calibrated)
    const confidenceBucket = property.confidenceBucket ?? getConfidenceBucket(property.confidence ?? 0.5);
    const confidenceBucketColor = getConfidenceBucketColor(confidenceBucket);
    const confidenceBucketLabel = getConfidenceBucketLabel(confidenceBucket);
    
    const hasSourceSpan = property.sourceSpan && property.sourceSpan[0] !== undefined && property.sourceSpan[1] !== undefined;

    const handleFocusSource = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        if (hasSourceSpan && property.sourceSpan) {
            window.dispatchEvent(new CustomEvent('focus-property-source', {
                detail: { start: property.sourceSpan[0], end: property.sourceSpan[1] }
            }));
        }
    }, [hasSourceSpan, property.sourceSpan]);

    return (
        <div
            ref={blockRef}
            data-testid="extracted-property"
            data-key={property.key}
            className={`
                property-block relative group transition-all duration-200 border rounded-md mb-1.5 overflow-hidden
                ${isEditing
                    ? 'bg-[var(--app-raised)] border-[var(--app-accent)]/50 shadow-lg z-10 p-3'
                    : 'bg-[var(--app-raised)]/30 border-transparent hover:bg-[var(--app-raised)] hover:border-[var(--app-line)] cursor-pointer p-2'
                }
            `}
            onClick={(e) => {
                if (!isEditing) {
                    e.stopPropagation();
                    setIsEditing(true);
                }
            }}
        >
            {!isEditing ? (
                <div
                    className="flex items-center gap-3"
                    aria-label={`${property.key} ${property.operator} ${formatValue(property)}. Source ${provenance}. Confidence ${confidenceBucketLabel}.`}
                >
                    <div className="flex items-center justify-center w-6 h-6 rounded bg-[var(--app-raised)]/50 text-[var(--app-muted)]">
                        <IconComponent className="w-3.5 h-3.5" />
                    </div>

                    <div className="flex items-baseline gap-2 min-w-0 flex-1">
                        <span className="text-sm font-semibold text-[var(--app-text-secondary)] truncate" title={property.key}>
                            {property.key}
                        </span>
                        <span className="text-xs text-[var(--app-muted)] font-mono">
                            {property.operator}
                        </span>
                        <span className={`text-sm truncate ${property.key.match(/rate|price|cost|budget/) ? 'text-[var(--color-success-text)] font-mono' : 'text-[var(--color-info-text)]'}`}>
                            {formatValue(property)}
                        </span>
                    </div>

                    <div className="hidden group-hover:flex items-center gap-1.5 flex-shrink-0">
                        {/* Provenance badge */}
                        {property.provenance && (
                            <span className={`px-1.5 py-0.5 text-xs font-medium rounded border ${provenanceColor}`}>
                                {provenance}
                            </span>
                        )}
                        {/* Confidence bucket badge (calibrated) */}
                        {property.confidence !== undefined && (
                            <span className={`px-1.5 py-0.5 text-xs font-medium rounded border ${confidenceBucketColor}`}>
                                {confidenceBucketLabel}
                            </span>
                        )}
                        {/* Focus source button */}
                        {hasSourceSpan && (
                            <button
                                className="p-1 text-[var(--app-muted)] hover:text-[var(--color-info-text)] hover:bg-[var(--color-info-bg)] rounded transition-colors"
                                onClick={handleFocusSource}
                                title="Focus source text" aria-label="Focus source text"
                            >
                                <PinIcon className="w-3.5 h-3.5" />
                            </button>
                        )}
                        {/* Feedback controls */}
                        <div className="flex items-center gap-0.5 ml-1 border-l border-[var(--app-line)]/50 pl-1.5">
                            <button
                                className="p-1 text-[var(--app-muted)] hover:text-[var(--color-success-text)] hover:bg-[var(--color-success-bg)] rounded transition-colors"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    recordFriction({ workflow: 'match', seam: 'property', kind: 'match_accepted', count: 1 });
                                }}
                                title="Accept property" aria-label="Accept property"
                            >
                                <CheckIcon className="w-3.5 h-3.5" />
                            </button>
                            <button
                                className="p-1 text-[var(--app-muted)] hover:text-[var(--color-warning-text)] hover:bg-[var(--color-warning-bg)] rounded transition-colors"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsEditing(true);
                                    recordFriction({ workflow: 'match', seam: 'property', kind: 'correction', count: 1 });
                                }}
                                title="Correct property" aria-label="Correct property"
                            >
                                <EditIcon className="w-3.5 h-3.5" />
                            </button>
                            <button
                                className="p-1 text-[var(--app-muted)] hover:text-[var(--color-error-text)] hover:bg-[var(--color-error-bg)] rounded transition-colors"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    recordFriction({ workflow: 'match', seam: 'property', kind: 'match_rejected', count: 1 });
                                    onDelete();
                                }}
                                title="Reject property" aria-label="Reject property"
                            >
                                <ThumbsDownIcon className="w-3.5 h-3.5" />
                            </button>
                        </div>
                        {isValid(property) && <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-success)]/50 shadow-[0_0_0.25rem_rgba(34,197,94,0.5)]"></div>}
                        <button
                            className="p-1 text-[var(--app-muted)] hover:text-[var(--color-error-text)] hover:bg-[var(--color-error-bg)] rounded transition-colors"
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete();
                            }}
                            title="Delete property" aria-label="Delete property"
                        >
                            <TrashIcon className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            ) : (
                <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-[var(--app-line)]/50 pb-2">
                        <div className="flex items-center gap-2">
                            <IconComponent className="w-4 h-4 text-[var(--color-info-text)]" />
                            <span className="font-bold text-sm text-[var(--app-text)] tracking-wide">{property.key}</span>
                            {/* Provenance badge in editing mode */}
                            {property.provenance && (
                                <span className={`px-1.5 py-0.5 text-xs font-medium rounded border ${provenanceColor}`}>
                                    {provenance}
                                </span>
                            )}
                            {/* Confidence bucket badge in editing mode */}
                            {property.confidence !== undefined && (
                                <span className={`px-1.5 py-0.5 text-xs font-medium rounded border ${confidenceBucketColor}`}>
                                    {confidenceBucketLabel}
                                </span>
                            )}
                            {/* Focus source button in editing mode */}
                            {hasSourceSpan && (
                                <button
                                    className="p-1 text-[var(--app-muted)] hover:text-[var(--color-info-text)] hover:bg-[var(--color-info-bg)] rounded transition-colors"
                                    onClick={handleFocusSource}
                                    title="Focus source text" aria-label="Focus source text"
                                >
                                    <PinIcon className="w-3.5 h-3.5" />
                                </button>
                            )}
                            {/* Feedback controls in editing mode */}
                            <div className="flex items-center gap-0.5 ml-1 border-l border-[var(--app-line)]/50 pl-1.5">
                                <button
                                    className="p-1 text-[var(--app-muted)] hover:text-[var(--color-success-text)] hover:bg-[var(--color-success-bg)] rounded transition-colors"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        recordFriction({ workflow: 'match', seam: 'property', kind: 'match_accepted', count: 1 });
                                        handleSave();
                                    }}
                                    title="Accept property" aria-label="Accept property"
                                >
                                    <CheckIcon className="w-3.5 h-3.5" />
                                </button>
                                <button
                                    className="p-1 text-[var(--app-muted)] hover:text-[var(--color-warning-text)] hover:bg-[var(--color-warning-bg)] rounded transition-colors"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        recordFriction({ workflow: 'match', seam: 'property', kind: 'correction', count: 1 });
                                    }}
                                    title="Mark as corrected" aria-label="Mark as corrected"
                                >
                                    <EditIcon className="w-3.5 h-3.5" />
                                </button>
                                <button
                                    className="p-1 text-[var(--app-muted)] hover:text-[var(--color-error-text)] hover:bg-[var(--color-error-bg)] rounded transition-colors"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        recordFriction({ workflow: 'match', seam: 'property', kind: 'match_rejected', count: 1 });
                                        onDelete();
                                    }}
                                    title="Reject property" aria-label="Reject property"
                                >
                                    <ThumbsDownIcon className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete();
                            }}
                             className="text-xs text-[var(--color-error-text)] hover:text-[var(--color-error-text)]/70 hover:underline flex items-center gap-1"
                        >
                            <TrashIcon className="w-3 h-3" /> Remove
                        </button>
                    </div>

                    <div className="flex gap-2">
                        <div className="w-[6.25rem] flex-shrink-0">
                            <OperatorDropdown
                                value={property.operator}
                                options={getValidOperators(property.key, ontology)}
                                onChange={(op) => onUpdate({...property, operator: op})}
                            />
                        </div>
                        <div className="flex-1 min-w-0">
                            {getWidget()}
                        </div>
                    </div>

                    {/* Correction Suggestions */}
                    {correctionSuggestions.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-[var(--app-line)]/50">
                            <div className="flex items-center gap-2 text-xs text-[var(--color-warning-text)]">
                                <LightBulbIcon className="w-3.5 h-3.5 flex-shrink-0" />
                                <span className="font-medium">Suggested fixes:</span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {correctionSuggestions.slice(0, 3).map((suggestion, idx) => (
                                    <button
                                        key={`${suggestion.type}-${idx}`}
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            const correctedProperty = suggestion.action();
                                            onUpdate(correctedProperty);
                                            setLocalValue(correctedProperty.values[0] || '');
                                            setHasChanges(true);
                                        }}
                                        className="px-2.5 py-1 text-xs text-[var(--color-warning-text)] bg-[var(--color-warning-bg)] border border-[var(--color-warning-line)] rounded hover:bg-[var(--color-warning-bg)]/80 transition-colors"
                                        title={`Confidence: ${Math.round(suggestion.confidence * 100)}%`}
                                    >
                                        {suggestion.message}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end gap-2 pt-1">
                        <button
                            className="px-3 py-1.5 text-xs font-medium text-[var(--app-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-hover)] rounded transition-colors"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleCancel();
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            className="px-3 py-1.5 text-xs font-medium bg-[var(--app-accent)] hover:bg-[var(--app-accent-strong)] text-[var(--app-text-on-accent)] rounded shadow-sm shadow-[var(--app-accent)]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleSave();
                            }}
                            disabled={!hasChanges}
                        >
                            Save Changes
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

// Helpers
const getPropertyIcon = (key: string): React.ComponentType<{ className?: string }> => {
    const k = key.toLowerCase();
    if (k.match(/rate|price|cost|budget|amount|fee/)) return CurrencyDollarIcon;
    if (k.match(/location|place|city|country|geo/)) return MapPinIcon;
    if (k.match(/deadline|date|time|start|end|due/)) return ClockIcon;
    if (k.match(/role|job|title|position/)) return BriefcaseIcon;
    if (k.match(/skill|tech|stack/)) return BoltIcon;
    if (k.match(/experience|level|seniority/)) return ChartBarIcon;
    if (k.match(/remote|onsite|hybrid/)) return HomeIcon;
    return TagIcon;
};

const formatValue = (prop: Property): string => {
    if (prop.key.match(/rate|price|cost|budget/)) return `$${prop.values[0]}`;
    return prop.values[0] || '(empty)';
};

const isValid = (prop: Property): boolean => Boolean(prop.values[0] && prop.values[0].length > 0);
