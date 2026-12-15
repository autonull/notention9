import React from 'react';
import { cn } from '../../utils/ui';
import { Button } from '../ui/Button';
import { tone, type ToneTokens } from '../../styles/tone';
import {
    LoadingSpinner,
    CheckCircleIcon,
    ExclamationTriangleIcon,
    XCircleIcon,
    InfoIcon,
    GlobeIcon,
    CpuChipIcon
} from '../ui/icons';

export type StatusKind = 'loading' | 'success' | 'warning' | 'error' | 'info';
export type StatusSize = 'compact' | 'default';

export interface BaseStatusProps {
    /** Current status kind */
    kind: StatusKind;
    /** Primary message */
    message: string;
    /** Secondary detail message */
    detail?: string | undefined;
    /** Whether to show in compact inline mode */
    size?: StatusSize | undefined;
    /** Callback for retry action (error/warning) */
    onRetry?: (() => void) | undefined;
    /** Callback for dismiss action */
    onDismiss?: (() => void) | undefined;
    /** Retry button label */
    retryLabel?: string | undefined;
    /** Dismiss button label */
    dismissLabel?: string | undefined;
    /** Provider info (for AI/extraction status) */
    providerUsed?: string | undefined;
    providerKind?: 'heuristic' | 'local-model' | 'remote' | undefined;
    fallbackUsed?: boolean | undefined;
    /** Show as banner (full width) vs inline */
    banner?: boolean | undefined;
    /** Additional CSS classes */
    className?: string | undefined;
    /** Test ID for the status root */
    testId?: string | undefined;
    /** Custom icon map */
    iconMap?: Partial<Record<StatusKind, React.ReactNode>> | undefined;
    /** Custom compact icon map */
    compactIconMap?: Partial<Record<StatusKind, React.ReactNode>> | undefined;
    /** Custom tone map */
    toneMap?: Partial<Record<StatusKind, keyof typeof tone>> | undefined;
    /** Custom compact tone map */
    compactToneMap?: Partial<Record<StatusKind, keyof typeof tone>> | undefined;
    /** Custom provider icon map */
    providerIconMap?: Partial<Record<string, React.ReactNode>> | undefined;
    /** Custom provider tone map */
    providerToneMap?: Partial<Record<string, keyof typeof tone>> | undefined;
    /** Whether to show actions */
    showActions?: boolean | undefined;
    /** Custom render for provider badge */
    renderProviderBadge?: ((providerUsed: string, providerKind: string | undefined, fallbackUsed: boolean, testId: string) => React.ReactNode) | undefined;
    /** Custom render for compact mode */
    renderCompact?: ((kind: StatusKind, message: string, providerUsed: string | undefined, providerKind: string | undefined, fallbackUsed: boolean, testId: string) => React.ReactNode) | undefined;
    /** Custom render for default mode */
    renderDefault?: ((props: BaseStatusProps & { t: ToneTokens; isError: boolean; isWarning: boolean; isLoading: boolean; isCompact: boolean }) => React.ReactNode) | undefined;
}

const DEFAULT_ICON_MAP: Record<StatusKind, React.ReactNode> = {
    loading: <LoadingSpinner className="h-5 w-5 flex-shrink-0" />,
    success: <CheckCircleIcon className="h-5 w-5 flex-shrink-0" />,
    warning: <ExclamationTriangleIcon className="h-5 w-5 flex-shrink-0" />,
    error: <XCircleIcon className="h-5 w-5 flex-shrink-0" />,
    info: <InfoIcon className="h-5 w-5 flex-shrink-0" />,
};

const DEFAULT_TONE_MAP: Record<StatusKind, keyof typeof tone> = {
    loading: 'accent',
    success: 'success',
    warning: 'warning',
    error: 'danger',
    info: 'neutral',
};

const DEFAULT_COMPACT_ICON_MAP: Record<StatusKind, React.ReactNode> = {
    loading: <LoadingSpinner className="h-3 w-3" />,
    success: <CheckCircleIcon className="h-3 w-3" />,
    warning: <ExclamationTriangleIcon className="h-3 w-3" />,
    error: <ExclamationTriangleIcon className="h-3 w-3" />,
    info: <InfoIcon className="h-3 w-3" />,
};

const DEFAULT_COMPACT_TONE_MAP: Record<StatusKind, keyof typeof tone> = {
    loading: 'accent',
    success: 'success',
    warning: 'warning',
    error: 'danger',
    info: 'neutral',
};

const DEFAULT_PROVIDER_ICON_MAP: Record<string, React.ReactNode> = {
    heuristic: <CpuChipIcon className="h-3 w-3" />,
    'local-model': <CpuChipIcon className="h-3 w-3" />,
    remote: <GlobeIcon className="h-3 w-3" />,
};

const DEFAULT_PROVIDER_TONE_MAP: Record<string, keyof typeof tone> = {
    heuristic: 'neutral',
    'local-model': 'success',
    remote: 'accent',
};

export function BaseStatus({
    kind,
    message,
    detail,
    size = 'default',
    onRetry,
    onDismiss,
    retryLabel = 'Retry',
    dismissLabel = 'Dismiss',
    providerUsed,
    providerKind,
    fallbackUsed,
    banner = false,
    className,
    testId = 'base-status',
    iconMap = {},
    compactIconMap = {},
    toneMap = {},
    compactToneMap = {},
    providerIconMap = {},
    providerToneMap = {},
    showActions,
    renderProviderBadge,
    renderCompact,
    renderDefault,
}: BaseStatusProps) {
    const isError = kind === 'error';
    const isWarning = kind === 'warning';
    const isLoading = kind === 'loading';
    const isCompact = size === 'compact';
    
    const effectiveShowActions = showActions ?? ((isError || isWarning || !!fallbackUsed) && !isCompact);
    const kindTone = toneMap[kind] ?? DEFAULT_TONE_MAP[kind];
    const compactTone = compactToneMap[kind] ?? DEFAULT_COMPACT_TONE_MAP[kind];
    
    const effectiveIconMap = { ...DEFAULT_ICON_MAP, ...iconMap };
    const effectiveCompactIconMap = { ...DEFAULT_COMPACT_ICON_MAP, ...compactIconMap };
    const effectiveProviderIconMap = { ...DEFAULT_PROVIDER_ICON_MAP, ...providerIconMap };
    const effectiveProviderToneMap = { ...DEFAULT_PROVIDER_TONE_MAP, ...providerToneMap };

    if (isCompact) {
        if (renderCompact) {
            return renderCompact(
                kind,
                message,
                providerUsed,
                providerKind,
                !!fallbackUsed,
                testId
            );
        }

        const t = tone[compactTone];
        return (
            <span
                className={cn(
                    'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium',
                    t.border,
                    t.surface,
                    t.text,
                    className
                )}
                data-testid={testId}
                role="status"
                aria-live={isError ? 'assertive' : 'polite'}
            >
                {effectiveCompactIconMap[kind]}
                <span className="truncate max-w-[12.5rem]">{message}</span>
                {providerKind && (
                    <span className="ml-1 opacity-75">
                        {effectiveProviderIconMap[providerKind]}
                        {providerUsed}
                    </span>
                )}
                {fallbackUsed && <span className={cn('ml-1', tone.warning.text)} aria-label="Fell back">↓</span>}
            </span>
        );
    }

    if (renderDefault) {
        return renderDefault({
            kind,
            message,
            detail,
            size,
            onRetry,
            onDismiss,
            retryLabel,
            dismissLabel,
            providerUsed,
            providerKind,
            fallbackUsed,
            banner,
            className,
            testId,
            t: tone[kindTone],
            isError,
            isWarning,
            isLoading,
            isCompact,
        });
    }

    const t = tone[kindTone];
    const baseClasses = cn(
        'flex items-start gap-3 p-3 rounded-lg border transition-colors',
        t.border,
        t.surface,
        t.text,
        banner && 'w-full',
        className
    );

    const providerKindKey = providerKind ?? 'heuristic';
    const providerTone = effectiveProviderToneMap[providerKindKey] ?? 'neutral';

    return (
        <div
            className={baseClasses}
            data-testid={testId}
            role="status"
            aria-live={isError ? 'assertive' : 'polite'}
        >
            {effectiveIconMap[kind]}

            <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{message}</div>
                {detail && (
                    <div className="mt-1 text-xs opacity-80">{detail}</div>
                )}

                {(providerUsed || fallbackUsed) && (
                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                        {renderProviderBadge
                            ? renderProviderBadge(providerUsed ?? '', providerKind, !!fallbackUsed, testId)
                            : providerUsed && (
                                <span
                                    className={cn(
                                        'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium',
                                        providerKind && tone[providerTone].border,
                                        providerKind && tone[providerTone].surface,
                                        providerKind && tone[providerTone].text,
                                        fallbackUsed && tone.warning.border,
                                        fallbackUsed && tone.warning.surface,
                                        fallbackUsed && tone.warning.text
                                    )}
                                    title={`Provider: ${providerUsed} (${providerKind})${fallbackUsed ? ' — fell back from higher-priority provider' : ''}`}
                                >
                                    {effectiveProviderIconMap[providerKindKey]}
                                    {providerUsed}
                                    {fallbackUsed && <span className={tone.warning.text} aria-label="Fell back from AI">↓</span>}
                                </span>
                            )}
                    </div>
                )}

                {effectiveShowActions && (
                    <div className="mt-3 flex items-center gap-2">
                        {onRetry && (
                            <Button
                                size="xs"
                                variant={isError ? 'destructive' : fallbackUsed ? 'secondary' : 'outline'}
                                onClick={onRetry}
                                aria-label={retryLabel}
                            >
                                {retryLabel}
                            </Button>
                        )}
                        {onDismiss && (
                            <Button
                                size="xs"
                                variant="ghost"
                                onClick={onDismiss}
                                aria-label={dismissLabel}
                            >
                                {dismissLabel}
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}