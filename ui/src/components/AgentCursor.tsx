import React, {useEffect, useState} from 'react';

export function AgentCursor() {
    const [position, setPosition] = useState<{ x: number, y: number } | null>(null);
    const [action, setAction] = useState<string | null>(null);

    useEffect(() => {
        // Mocking the WebSocket subscription for now
        // In reality: socket.on('agent_activity', (data) => ...)

        const handleAgentEvent = (e: CustomEvent) => {
            if (e.detail?.type === 'cursor_move') {
                setPosition(e.detail.position);
            }
            if (e.detail?.type === 'action_start') {
                setAction(e.detail.action);
                // Reset action after a delay
                setTimeout(() => setAction(null), 2000);
            }
        };

        window.addEventListener('agent-event', handleAgentEvent as EventListener);
        return () => window.removeEventListener('agent-event', handleAgentEvent as EventListener);
    }, []);

    if (!position) return null;

    return (
        <div
            style={{
                position: 'fixed',
                left: position.x,
                top: position.y,
                pointerEvents: 'none',
                zIndex: 9999,
                transition: 'all 0.3s ease'
            }}
        >
            <div style={{
                width: '1.25rem',
                height: '1.25rem',
                background: 'red',
                borderRadius: '50%',
                opacity: 0.7,
                boxShadow: '0 0 0.625rem rgba(255,0,0,0.5)'
            }}/>
            {action && (
                <div style={{
                    position: 'absolute',
                    top: '1.5625rem',
                    left: '0.625rem',
                    background: 'rgba(0,0,0,0.8)',
                    color: 'white',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem',
                    whiteSpace: 'nowrap'
                }}>
                    Agent: {action}
                </div>
            )}
        </div>
    );
}
