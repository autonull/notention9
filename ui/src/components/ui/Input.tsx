import React, { forwardRef } from 'react';
import { cn } from '../../utils/ui';
import { componentTokens } from '../../styles/tokens';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string | undefined;
    error?: string | undefined;
    hint?: string | undefined;
    leftIcon?: React.ReactNode | undefined;
    rightIcon?: React.ReactNode | undefined;
    /** Icon component to render on the left (alternative to leftIcon) */
    icon?: React.ComponentType<{ className?: string }> | React.ReactNode | undefined;
    fullWidth?: boolean | undefined;
    touchTarget?: boolean | undefined;
    /** Applied to the wrapper, so a labeled field can size itself inside a row. */
    wrapperClassName?: string | undefined;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
    label,
    error,
    hint,
    leftIcon,
    rightIcon,
    icon,
    fullWidth = true,
    className = '',
    id,
    touchTarget = false,
    wrapperClassName,
    ...props
}, ref) => {
    const generatedId = `input-${Math.random().toString(36).slice(2)}`;
    const inputId = id || generatedId;
    const errorId = error ? `${inputId}-error` : undefined;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const tokens = componentTokens.input;

    // Resolve leftIcon: explicit leftIcon takes precedence, then icon component
    let resolvedLeftIcon = leftIcon;
    if (!resolvedLeftIcon && icon) {
        if (typeof icon === 'function') {
            resolvedLeftIcon = React.createElement(icon, { className: "w-5 h-5" });
        } else {
            resolvedLeftIcon = icon;
        }
    }

    // Filter out non-DOM props
    const domProps = { ...props };
    delete (domProps as any).icon;
    delete (domProps as any).leftIcon;
    delete (domProps as any).rightIcon;
    delete (domProps as any).label;
    delete (domProps as any).error;
    delete (domProps as any).hint;
    delete (domProps as any).fullWidth;
    delete (domProps as any).touchTarget;
    delete (domProps as any).wrapperClassName;

    return (
        <div className={cn(!wrapperClassName && fullWidth && 'w-full', wrapperClassName)}>
            {label && (
                <label
                    htmlFor={inputId}
                    className={tokens.label}
                >
                    {label}
                </label>
            )}
            <div className="relative">
                {resolvedLeftIcon && (
                    <div className={cn(tokens.iconWrapper, 'left-0 pl-3')}>
                        {resolvedLeftIcon}
                    </div>
                )}
                <input
                    ref={ref}
                    id={inputId}
                    className={cn(
                        tokens.base,
                        tokens.padding,
                        resolvedLeftIcon ? 'pl-9' : undefined,
                        rightIcon ? 'pr-9' : undefined,
                        error ? tokens.error : undefined,
                        touchTarget ? 'py-3 text-base' : undefined,
                        className
                    )}
                    aria-invalid={error ? 'true' : 'false'}
                    aria-describedby={cn(errorId, hintId)}
                    {...domProps}
                />
                {rightIcon && (
                    <div className={cn(tokens.iconWrapper, 'right-0 pr-3')}>
                        {rightIcon}
                    </div>
                )}
            </div>
            {error && (
                <p id={errorId} className={tokens.errorText} role="alert">
                    {error}
                </p>
            )}
            {hint && !error && (
                <p id={hintId} className={tokens.hintText}>
                    {hint}
                </p>
            )}
        </div>
    );
});

Input.displayName = 'Input';