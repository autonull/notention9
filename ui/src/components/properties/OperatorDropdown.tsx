import React from 'react';

interface OperatorDropdownProps {
    value: string;
    options: string[];
    onChange: (op: string) => void;
}

export function OperatorDropdown({value, options, onChange}: OperatorDropdownProps) {
    return (
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full bg-[var(--app-raised)] border border-[var(--app-line)] rounded px-2 py-1 text-sm text-[var(--app-text)] focus:ring-1 focus:ring-[var(--app-accent)] focus:border-[var(--app-accent)]"
        >
            {options.map(op => (
                <option key={op} value={op}>{op}</option>
            ))}
        </select>
    );
}
