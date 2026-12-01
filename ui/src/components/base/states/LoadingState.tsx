import React from 'react';
import {cn} from '../../../utils/ui';
import {Skeleton} from '../../ui/Skeleton';

export interface SharedLoadingStateProps {
    /** Loading message */
    message?: string;
    /** Show inline (inline-flex) or block */
    inline?: boolean;
    /** Size variant */
    size?: 'sm' | 'md' | 'lg';
    /** Custom className */
    className?: string;
    /** Test ID for state matrix */
    testId?: string;
    /** Show skeleton placeholders */
    showSkeleton?: boolean;
    /** Number of skeleton lines */
    skeletonLines?: number;
}

export function SharedLoadingState({
    message = 'Loading...',
    inline = false,
    size = 'md',
    className = '',
    testId = 'shared-loading-state',
    showSkeleton = false,
    skeletonLines = 3,
}: SharedLoadingStateProps) {
    const sizeStyles = {
        sm: 'text-xs px-2 py-1',
        md: 'text-sm px-3 py-2',
        lg: 'text-base px-4 py-3',
    };

    const baseStyles = inline ? 'inline-flex items-center gap-2' : 'flex flex-col items-center justify-center gap-3';

    return (
        <div className={cn(baseStyles, sizeStyles[size], className)} data-testid={testId} role="status" aria-live="polite">
            <Skeleton variant="circular" width={size === 'sm' ? 12 : size === 'md' ? 16 : 20} height={size === 'sm' ? 12 : size === 'md' ? 16 : 20} />
            {!inline && showSkeleton && (
                <div className="w-full max-w-md space-y-2">
                    {Array.from({length: skeletonLines}).map((_, i) => (
                        <Skeleton key={i} variant="text" width={i === skeletonLines - 1 ? '60%' : '100%'} />
                    ))}
                </div>
            )}
            <span className="text-[var(--app-muted)]">{message}</span>
        </div>
    );
}

export function LoadingOverlay({message = 'Loading...'}: {message?: string}) {
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--app-overlay)] backdrop-blur-sm"
            data-testid="loading-overlay"
            role="status"
            aria-live="polite"
        >
            <div className="flex flex-col items-center gap-3 p-6 rounded-xl bg-[var(--app-panel)] border border-[var(--app-line)] shadow-[var(--app-shadow)]">
                <Skeleton variant="circular" width={32} height={32} />
                <span className="text-[var(--app-text-secondary)]">{message}</span>
            </div>
        </div>
    );
}

export function LoadingInline({message = 'Loading...'}: {message?: string}) {
    return <SharedLoadingState message={message} inline size="sm" testId="loading-inline" />;
}