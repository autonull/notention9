import React, {useState} from 'react';
import type {WidgetProps} from './types';
import {BaseInput, PropertyWidgetWrapper, useBasePropertyWidget} from './BasePropertyWidget';

export function LocationWidget({
    value,
    onChange,
    onKeyDown,
    error,
    required,
    label,
    helperText,
    validate,
    disabled,
}: WidgetProps & {error?: string | undefined; required?: boolean | undefined; label?: string | undefined; helperText?: string | undefined; validate?: ((value: string) => string | undefined) | undefined; disabled?: boolean | undefined}) {
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const {displayValue, handleChange, handleFocus, handleBlur} = useBasePropertyWidget({
        value,
        onChange,
        error,
        required,
        validate,
    });

    const handleInputChange = (val: string) => {
        handleChange(val);

        if (val.length > 2) {
            // Mock geocoding for UI demo
            // Real implementation would hit Nominatim
            if (val.toLowerCase().includes('aus')) {
                setSuggestions(['Austin, TX', 'Austin, MN', 'Australia']);
            } else {
                setSuggestions([]);
            }
        } else {
            setSuggestions([]);
        }
    };

    return (
        <PropertyWidgetWrapper label={label} helperText={helperText} error={error} required={required}>
            <div className="relative">
                <BaseInput
                    type="text"
                    value={displayValue}
                    onChange={handleInputChange}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    onKeyDown={onKeyDown}
                    placeholder="City, Region..."
                    disabled={disabled}
                />
                {suggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-[var(--app-raised)] border border-[var(--app-line)] rounded shadow-[var(--app-shadow)] z-20">
                        {suggestions.map((s, i) => (
                            <button
                                key={i}
                                className="w-full text-left px-3 py-2 text-sm text-[var(--app-text-secondary)] hover:bg-[var(--app-hover)] hover:text-[var(--app-text)]"
                                onClick={() => {
                                    handleChange(s);
                                    setSuggestions([]);
                                }}
                            >
                                📍 {s}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </PropertyWidgetWrapper>
    );
}