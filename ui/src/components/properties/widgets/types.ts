import type React from 'react';

export interface WidgetProps {
    value: string;
    onChange: (val: string) => void;
    onKeyDown?: ((e: React.KeyboardEvent) => void) | undefined;
    
    // BasePropertyWidget optional props
    error?: string | undefined;
    required?: boolean | undefined;
    label?: string | undefined;
    helperText?: string | undefined;
    validate?: ((value: string) => string | undefined) | undefined;
    disabled?: boolean | undefined;
}

export interface TextWidgetProps extends WidgetProps {
    operator?: string | undefined;
    options?: string[] | undefined;
    placeholder?: string | undefined;
}

export interface DateWidgetProps extends WidgetProps {
    type?: string | undefined;
}

export interface EnumWidgetProps extends WidgetProps {
    options?: string[] | undefined;
}