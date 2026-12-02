export interface GeneratedMatchCardChoice {
    render: boolean;
    reason: 'flag-off' | 'flag-on' | 'hand-built-only-callbacks';
}

export function generatedMatchCardChoice(hasHandBuiltOnlyCallbacks: boolean): GeneratedMatchCardChoice {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('generated') === 'match-card' ||
        import.meta.env.VITE_UISG_GENERATED_SURFACE === '1';
    if (!requested) return { render: false, reason: 'flag-off' };
    if (hasHandBuiltOnlyCallbacks) return { render: false, reason: 'hand-built-only-callbacks' };
    return { render: true, reason: 'flag-on' };
}
