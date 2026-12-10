import React from 'react';
import type {WidgetProps} from './types';
import {PropertyWidgetWrapper, useBasePropertyWidget} from './BasePropertyWidget';

/** Boolean attribute widget (TODO46 §3.6): value serializes as 'true'/'false'
 *  to stay within the string-valued WidgetProps contract. */
export function BooleanWidget({
    value,
    onChange,
    error,
    required,
    label,
    helperText,
    validate,
    disabled,
}: WidgetProps & {label?: string | undefined; helperText?: string | undefined; validate?: ((value: string) => string | undefined) | undefined; disabled?: boolean | undefined}) {
    const {displayValue, handleChange, handleFocus, handleBlur} = useBasePropertyWidget({
        value,
        onChange,
        error,
        required,
        validate,
    });

    return (
        <PropertyWidgetWrapper label={label} helperText={helperText} error={error} required={required}>
            <input
                type="checkbox"
                checked={displayValue === 'true'}
                onChange={(e) => handleChange(e.target.checked ? 'true' : 'false')}
                onFocus={handleFocus}
                onBlur={handleBlur}
                disabled={disabled}
                aria-label={label ?? 'Boolean value'}
            />
        </PropertyWidgetWrapper>
    );
}
