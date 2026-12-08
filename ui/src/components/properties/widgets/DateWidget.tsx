import React from 'react';
import type {DateWidgetProps} from './types';
import {BaseInput, PropertyWidgetWrapper, useBasePropertyWidget} from './BasePropertyWidget';

export function DateWidget({
    value,
    onChange,
    type = 'date',
    error,
    required,
    label,
    helperText,
    validate,
    disabled,
}: DateWidgetProps & {error?: string | undefined; required?: boolean | undefined; label?: string | undefined; helperText?: string | undefined; validate?: ((value: string) => string | undefined) | undefined; disabled?: boolean | undefined}) {
    const {displayValue, handleChange, handleFocus, handleBlur} = useBasePropertyWidget({
        value,
        onChange,
        error,
        required,
        validate,
    });

    return (
        <PropertyWidgetWrapper label={label} helperText={helperText} error={error} required={required}>
            <BaseInput
                type={type === 'datetime' ? 'datetime-local' : 'date'}
                value={displayValue}
                onChange={handleChange}
                onFocus={handleFocus}
                onBlur={handleBlur}
                disabled={disabled}
            />
        </PropertyWidgetWrapper>
    );
}