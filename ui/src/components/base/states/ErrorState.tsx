import React from 'react';
import {cn} from '../../../utils/ui';
import {Button} from '../../ui/Button';
import {ExclamationTriangleIcon, RefreshIcon, XMarkIcon} from '../../ui/icons';

export interface SharedErrorStateProps {
    /** Error message */
    message: string;
    /** Error title */
    title?: string;
    /** Optional retry action */
    onRetry?: () => void;
    /** Retry button label */
    retryLabel?: string;
    /** Optional dismiss action */
    onDismiss?: () => void;
    /** Show dismiss button */
    dismissible?: boolean;
    /** Variant styling */
    variant?: 'inline' | 'card' | 'toast' | 'page';
    /** Custom className */
    className?: string;
    /** Test ID for state matrix */
    testId?: string;
    /** Error code or details */
    details?: string;
}

export function SharedErrorState({
    message,
    title = 'Something went wrong',
    onRetry,
    retryLabel = 'Try again',
    onDismiss,
    dismissible = false,
    variant = 'card',
    className = '',
    testId = 'shared-error-state',
    details,
}: SharedErrorStateProps) {
    const variantStyles = {
        inline: 'flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--color-error-bg)] border border-[var(--color-error-line)] text-[var(--color-error-text)]',
        card: 'flex flex-col items-center justify-center gap-3 p-6 rounded-xl border border-[var(--color-error-line)] bg-[var(--color-error-bg)] text-[var(--color-error-text)] max-w-md',
        toast: 'flex items-center gap-3 px-4 py-3 rounded-lg border border-[var(--color-error-line)] bg-[var(--color-error-bg)] text-[var(--color-error-text)] shadow-[var(--app-shadow)] animate-slide-in-up',
        page: 'flex flex-col items-center justify-center gap-4 px-6 py-12 text-center min-h-[18.75rem]',
    };

    const iconStyles = {
        inline: 'flex-shrink-0',
        card: 'flex-shrink-0 p-2 rounded-full bg-[var(--color-error-line)]',
        toast: 'flex-shrink-0 p-1.5 rounded-full bg-[var(--color-error-line)]',
        page: 'flex-shrink-0 p-3 rounded-full bg-[var(--color-error-line)]',
    };

    return (
        <div className={cn(variantStyles[variant], className)} data-testid={testId} role="alert">
            <ExclamationTriangleIcon className={cn(iconStyles[variant], 'text-[var(--color-error)]')} aria-hidden="true" />
            
            <div className={variant === 'inline' ? '' : 'text-center'}>
                <h3 className={cn('font-medium', variant === 'inline' ? 'text-sm' : variant === 'toast' ? 'text-base' : 'text-lg')}>
                    {title}
                </h3>
                <p className={cn('mt-1', variant === 'inline' ? 'text-xs' : variant === 'toast' ? 'text-sm' : 'text-sm')}>
                    {message}
                </p>
                {details && (
                    <details className={cn('mt-2 text-left', variant === 'inline' ? 'hidden' : '')}>
                        <summary className={cn('text-xs text-[var(--color-error-text)]/70 cursor-pointer', variant === 'inline' ? 'hidden' : '')}>
                            Details
                        </summary>
                        <pre className={cn('mt-1 p-2 text-xs rounded bg-[var(--app-surface)] overflow-auto max-h-32', variant === 'inline' ? 'hidden' : '')}>
                            {details}
                        </pre>
                    </details>
                )}
            </div>

            <div className={cn('flex items-center gap-2 mt-2', variant === 'inline' ? 'ml-auto' : 'w-full justify-center')}>
                {onRetry && (
                    <Button
                        size={variant === 'inline' ? 'xs' : variant === 'toast' ? 'sm' : 'md'}
                        variant={variant === 'card' || variant === 'page' ? 'primary' : 'secondary'}
                        leftIcon={<RefreshIcon className="h-3.5 w-3.5" />}
                        onClick={onRetry}
                    >
                        {retryLabel}
                    </Button>
                )}
                {dismissible && onDismiss && (
                    <Button
                        size={variant === 'inline' ? 'xs' : variant === 'toast' ? 'sm' : 'md'}
                        variant="ghost"
                        leftIcon={<XMarkIcon className="h-3.5 w-3.5" />}
                        onClick={onDismiss}
                        aria-label="Dismiss error"
                    >
                        Dismiss
                    </Button>
                )}
            </div>
        </div>
    );
}

export function ErrorStateSkeleton() {
    return (
        <div className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl border border-[var(--app-line)] bg-[var(--app-surface)] max-w-md" data-testid="shared-error-state-skeleton">
            <div className="flex-shrink-0 p-2 rounded-full bg-[var(--app-line)]">
                <div className="h-5 w-5 bg-[var(--app-hover)] rounded" />
            </div>
            <div className="text-center">
                <div className="h-5 w-48 bg-[var(--app-hover)] rounded mx-auto mb-2" />
                <div className="h-4 w-64 bg-[var(--app-hover)] rounded mx-auto" />
            </div>
            <div className="flex gap-2">
                <div className="h-8 w-24 bg-[var(--app-hover)] rounded flex-1" />
                <div className="h-8 w-24 bg-[var(--app-hover)] rounded flex-1" />
            </div>
        </div>
    );
}