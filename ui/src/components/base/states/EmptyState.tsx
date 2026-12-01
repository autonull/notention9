import React from 'react';
import {cn} from '../../../utils/ui';
import {Skeleton} from '../../ui/Skeleton';

export interface SharedEmptyStateProps {
    /** Title text */
    title: string;
    /** Description text */
    description?: React.ReactNode;
    /** Optional action button */
    action?: React.ReactNode;
    /** Optional icon */
    icon?: React.ReactNode;
    /** Variant styling */
    variant?: 'default' | 'card' | 'illustrated';
    /** Custom className */
    className?: string;
    /** Test ID for state matrix */
    testId?: string;
}

export function SharedEmptyState({
    title,
    description,
    action,
    icon,
    variant = 'default',
    className = '',
    testId = 'shared-empty-state',
}: SharedEmptyStateProps) {
    const variantStyles = {
        default: 'flex flex-col items-center justify-center px-4 py-8 text-center',
        card: 'flex flex-col items-center justify-center rounded-lg border border-[var(--app-line)] bg-[var(--app-surface)] px-6 py-8 text-center',
        illustrated: 'mx-auto flex max-w-md flex-col items-center justify-center px-6 py-4 text-center',
    };

    const iconContainerStyles = {
        default: 'mb-3 flex items-center justify-center rounded-full border border-[var(--app-line)] bg-[var(--app-raised)] p-3',
        card: 'mb-3 flex items-center justify-center rounded-full border border-[var(--app-line)] bg-[var(--app-raised)] p-3',
        illustrated: 'mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-[var(--app-accent-line)] bg-[var(--app-accent-soft)]',
    };

    return (
        <div className={cn(variantStyles[variant], className)} data-testid={testId}>
            {icon && (
                <div className={cn(iconContainerStyles[variant] || iconContainerStyles.default)}>
                    {icon}
                </div>
            )}
            <h3 className="mb-2 text-[15px] font-medium text-[var(--app-text)]">
                {title}
            </h3>
            {description && (
                <div className="mb-4 max-w-sm text-[12px] leading-5 text-[var(--app-muted)]">
                    {description}
                </div>
            )}
            {action && <div className="flex flex-wrap items-center justify-center gap-2">{action}</div>}
        </div>
    );
}

export function EmptyStateSkeleton() {
    return (
        <div className="flex flex-col items-center justify-center px-4 py-8 text-center" data-testid="shared-empty-state-skeleton">
            <Skeleton variant="circular" width={48} height={48} className="mb-3" />
            <Skeleton variant="text" width="60%" className="mb-2" />
            <Skeleton variant="text" width="80%" />
        </div>
    );
}