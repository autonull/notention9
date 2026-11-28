import React from 'react';
import {useAgentStatus} from '../../hooks/useAgentStatus';

export function ConnectionStatus() {
    const {status, queueSize, connected} = useAgentStatus();

    let colorClass = 'bg-[var(--app-hover)]';
    let title = 'Disconnected';

    if (connected && status === 'connected') {
        colorClass = 'bg-[var(--color-success)]';
        title = 'Online';
    } else if (status === 'connecting' || status === 'reconnecting') {
        colorClass = 'bg-[var(--color-warning)] animate-pulse';
        title = 'Connecting...';
    } else if (status === 'offline') {
        colorClass = 'bg-[var(--app-muted)]';
        title = 'Offline Mode';
    } else if (!connected) {
        colorClass = 'bg-[var(--app-hover)]';
        title = 'Disconnected';
    }

    return (
        <div className="flex items-center gap-1.5 px-2" title={title}>
            <div className={`w-1.5 h-1.5 rounded-full ${colorClass}`}/>
            {queueSize > 0 && (
 <span className="text-xs font-bold text-[var(--app-muted)] tracking-tighter">
                    {queueSize}
                </span>
            )}
        </div>
    );
}
