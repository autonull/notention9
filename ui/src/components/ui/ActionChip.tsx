import React, { forwardRef } from 'react';
import { cn } from '../../utils/ui';
import { componentTokens, iconSizes } from '../../styles/tokens';
import { Tooltip } from './Overlay';

export interface ActionChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /** Icon component to render */
    icon?: React.ComponentType<{ className?: string }> | React.ReactNode;
    /** Label text (optional, for icon+label variant) */
    label?: string;
    /** Size variant */
    size?: 'xs' | 'sm' | 'md';
    /** Loading state */
    loading?: boolean;
    /** Tooltip text */
    tooltip?: string;
    /** Tooltip position */
    tooltipPosition?: 'top' | 'bottom' | 'left' | 'right';
    /** Visual variant */
    variant?: 'secondary' | 'outline' | 'ghost';
    /** Whether to show as ghost (no border/bg at rest) - alias for variant='ghost' */
    ghost?: boolean;
    /** Active/pressed state */
    isActive?: boolean;
    /** Container className for tooltip wrapper */
    containerClassName?: string;
}

export const ActionChip = forwardRef<HTMLButtonElement, ActionChipProps>(
    (
        {
            icon,
            label,
            size = 'xs',
            loading = false,
            ghost = false,
            variant = 'secondary',
            isActive = false,
            disabled,
            children,
            tooltip,
            tooltipPosition = 'top',
            containerClassName,
            className = '',
            ...props
        },
        ref
    ) => {
        const tokens = componentTokens.button;
        const resolvedGhost = ghost || variant === 'ghost';
        const baseClasses = cn(
            tokens.base,
            tokens.sizes[size],
            resolvedGhost
                ? 'bg-transparent border-transparent text-[var(--app-muted)] hover:bg-[var(--app-hover)] hover:text-[var(--app-text)]'
                : variant === 'outline'
                ? tokens.variants.outline
                : tokens.variants.secondary,
            tokens.disabled,
            loading && tokens.loading,
            isActive && !resolvedGhost && 'bg-[var(--app-hover)] border-[var(--app-line-strong)]',
            label && 'w-auto px-2',
            'touch-target-48',
            'focus-ring-high-contrast',
            className
        );

        // Filter out non-DOM props
        const domProps = { ...props };
        delete (domProps as any).tooltip;
        delete (domProps as any).tooltipPosition;
        delete (domProps as any).icon;
        delete (domProps as any).label;
        delete (domProps as any).size;
        delete (domProps as any).ghost;
        delete (domProps as any).variant;
        delete (domProps as any).isActive;
        delete (domProps as any).loading;
        delete (domProps as any).containerClassName;

        let resolvedIcon: React.ReactNode | null = null;
        if (icon) {
            if (typeof icon === 'function') {
                resolvedIcon = React.createElement(icon, { className: iconSizes[size] });
            } else {
                resolvedIcon = icon;
            }
        }

        const button = (
            <button
                ref={ref}
                data-variant={ghost ? 'ghost' : 'secondary'}
                className={baseClasses}
                disabled={disabled || loading}
                type="button"
                aria-pressed={isActive}
                {...domProps}
            >
                {loading ? (
                    <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24" aria-hidden="true">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                ) : resolvedIcon ? (
                    <span className="flex-shrink-0" aria-hidden="true">{resolvedIcon}</span>
                ) : null}
                {children ?? label}
            </button>
        );

        if (tooltip) {
            return (
                <Tooltip content={tooltip} position={tooltipPosition} className={containerClassName}>
                    {button}
                </Tooltip>
            );
        }

        return button;
    }
);

ActionChip.displayName = 'ActionChip';