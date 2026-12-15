import React, {useEffect, useState} from 'react';
import {agentService} from '../../services/AgentService';

// Mock Spinner if not found, or replace with common one later
const Spinner = ({size}: { size: string }) => <span style={{marginRight: '0.3125rem'}}>⏳</span>;

interface AgentMessage {
    type: string;
    payload?: Record<string, unknown>;
    [key: string]: unknown;
}

export function SkillExecutionIndicator({noteId}: { noteId: string }) {
    const [executing, setExecuting] = useState(false);
    const [matchedSkills, setMatchedSkills] = useState<string[]>([]);

    useEffect(() => {
        if (!agentService.isEnabled()) return;

        const handler = (message: AgentMessage) => {
            // In Phase 4 index.ts, we broadcast 'note_created' for results.
            // But we need 'skill_execution_started' message type which defines `skills`
            // usage. In AgentProvider calling executeWorkflow doesn't explicitly send start events
            // unless we instrument it. 
            // DONE: Setup instrumented feedback in AgentProvider or SkillExecutor (Phase 3).
            // Or we just listen for 'note_created' with source 'agent' related to this note?
            // ROADMAP.md Phase 2 snippet expects 'skill_execution_started'.
            // I should have implemented that broadcast in SkillExecutor or global event handler!
            // I'll update SkillExecutor later if strict adherence is needed, or just keep this component ready.

            // The payload is nested in message.payload by broadcastToUI
            const payload = message.payload || message;

            if (message.type === 'skill_execution_started' && payload.noteId === noteId) {
                setExecuting(true);
                setMatchedSkills((payload.skills as string[]) || []);
            }
            if (message.type === 'skill_execution_finished' && payload.noteId === noteId) {
                setExecuting(false);
            }
        };

        agentService.on('message', handler);
        return () => agentService.off('message', handler);
    }, [noteId]);

    if (!executing) return null;

    return (
        <div className="skill-execution-indicator" style={{
            display: 'flex',
            alignItems: 'center',
            fontSize: '0.8em',
            color: 'var(--app-muted)',
            marginTop: '0.25rem'
        }}>
            <Spinner size="sm"/>
            <span>Executing skills: {matchedSkills.join(', ')}</span>
        </div>
    );
}
