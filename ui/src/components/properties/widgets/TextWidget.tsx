import React from 'react';
import type {TextWidgetProps} from './types';
import {BaseInput, PropertyWidgetWrapper, useBasePropertyWidget} from './BasePropertyWidget';

export function TextWidget({
    value,
    onChange,
    onKeyDown,
    placeholder,
    error,
    required,
    label,
    helperText,
    validate,
    disabled,
}: TextWidgetProps & {error?: string | undefined; required?: boolean | undefined; label?: string | undefined; helperText?: string | undefined; validate?: ((value: string) => string | undefined) | undefined; disabled?: boolean | undefined}) {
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
                type="text"
                value={displayValue}
                onChange={handleChange}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onKeyDown={onKeyDown}
                placeholder={placeholder || "Value..."}
                disabled={disabled}
            />
        </PropertyWidgetWrapper>
    );
}