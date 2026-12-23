import React from 'react';
import {CpuChipIcon, BrainIcon, GlobeIcon, WifiIcon} from '../ui/icons';
import {useBestProviderStatus} from '../../hooks/useExtractionStatus';
import {cn} from '../../utils/ui';

export function ExtractionStatusBadge() {
    const {status, providerName, providerKind} = useBestProviderStatus();

    if (status === 'unknown' || !providerName || providerName === 'none') return null;

    const isHeuristic = providerKind === 'heuristic';
    const isLocalModel = providerKind === 'local-model';
    const isRemote = providerKind === 'remote';

    const label = isHeuristic
        ? 'Local extraction (AI unavailable)'
        : isLocalModel
        ? 'Local model'
        : isRemote
        ? 'Remote model'
        : 'Unknown';

    const icon = isHeuristic ? <CpuChipIcon className="w-3 h-3" /> : isLocalModel ? <BrainIcon className="w-3 h-3" /> : <GlobeIcon className="w-3 h-3" />;

    const badgeClass = cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium transition-colors',
        isHeuristic && 'bg-[var(--color-warning-bg)] text-[var(--color-warning-text)] border border-[var(--color-warning-line)]',
        isLocalModel && 'bg-[var(--color-success-bg)] text-[var(--color-success-text)] border border-[var(--color-success-line)]',
        isRemote && 'bg-[var(--color-info-bg)] text-[var(--color-info-text)] border border-[var(--color-info-line)]'
    );

    return (
        <span className={badgeClass} aria-label={label}>
            {icon}
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{providerName}</span>
        </span>
    );
}

export function ExtractionStatusIndicator() {
    const {status, providerName, providerKind} = useBestProviderStatus();

    if (status === 'unknown' || !providerName || providerName === 'none') return null;

    const isHeuristic = providerKind === 'heuristic';
    const isLocalModel = providerKind === 'local-model';
    const isRemote = providerKind === 'remote';

    const colorClass = isHeuristic
        ? 'bg-[var(--color-warning)]'
        : isLocalModel
        ? 'bg-[var(--color-success)]'
        : isRemote
        ? 'bg-[var(--color-info)]'
        : 'bg-[var(--app-hover)]';

    const label = isHeuristic
        ? 'Local extraction (AI unavailable)'
        : isLocalModel
        ? 'Local model'
        : isRemote
        ? 'Remote model'
        : 'Unknown';

    return (
        <div className="flex items-center gap-1.5 px-2" aria-label={label}>
            <div className={`w-1.5 h-1.5 rounded-full ${colorClass}`} aria-hidden="true"/>
            <span className="text-xs font-bold text-[var(--app-muted)] tracking-tighter hidden sm:inline">
                {label}
            </span>
        </div>
    );
}
