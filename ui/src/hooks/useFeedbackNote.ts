import { useCallback } from 'react';
import { useNotes } from './useNotes';
import { useStrategy } from './useStrategyResolver';
import { useLiveContext } from '../components/contexts/LiveContextContext';
import type { Note } from '@notention/core';

export interface FeedbackNoteData {
    type: 'positive' | 'negative' | 'comment';
    value: string;
    entityId: string;
    entityType: string;
    surfaceId?: string;
    variantId?: string;
    contextProfile?: string;
}

export function useFeedbackNote() {
    const { addNote } = useNotes();
    const { resolveStrategyOnly } = useStrategy();
    const { liveContext } = useLiveContext();

    const createFeedbackNote = useCallback((data: FeedbackNoteData): Note => {
        const now = new Date().toISOString();
        
        // Get the current variant for the surface if available
        let variantId = data.variantId;
        let surfaceId = data.surfaceId;
        
        // If no surface/variant provided, try to infer from current strategy resolution
        if (!surfaceId || !variantId) {
            // This is a best-effort attempt to capture the current UI context
        }

        const feedbackNote: Note = {
            id: crypto.randomUUID(),
            title: `Feedback: ${data.type} on ${data.entityType}`,
            content: data.value || `${data.type} feedback for ${data.entityType} ${data.entityId}`,
            tags: ['feedback', data.entityType, data.type],
            properties: [
                {
                    key: 'feedback-type',
                    operator: 'is',
                    values: [data.type]
                },
                {
                    key: 'feedback-entity-id',
                    operator: 'is',
                    values: [data.entityId]
                },
                {
                    key: 'feedback-entity-type',
                    operator: 'is',
                    values: [data.entityType]
                },
                ...(surfaceId ? [{
                    key: 'feedback-surface',
                    operator: 'is',
                    values: [surfaceId]
                }] : []),
                ...(variantId ? [{
                    key: 'feedback-variant',
                    operator: 'is',
                    values: [variantId]
                }] : []),
                ...(data.contextProfile ? [{
                    key: 'feedback-context',
                    operator: 'is',
                    values: [data.contextProfile]
                }] : []),
                // Live context properties
                {
                    key: 'feedback-device',
                    operator: 'is',
                    values: [liveContext.device]
                },
                {
                    key: 'feedback-connectivity',
                    operator: 'is',
                    values: [liveContext.connectivity]
                },
                {
                    key: 'feedback-modality',
                    operator: 'is',
                    values: [liveContext.modality]
                },
                {
                    key: 'feedback-theme',
                    operator: 'is',
                    values: [liveContext.theme]
                },
                {
                    key: 'feedback-viewport',
                    operator: 'is',
                    values: [liveContext.viewport]
                },
                {
                    key: 'feedback-rtl',
                    operator: 'is',
                    values: [String(liveContext.rtl)]
                },
                {
                    key: 'feedback-reduced-motion',
                    operator: 'is',
                    values: [String(liveContext.reducedMotion)]
                },
            ],
            createdAt: now,
            updatedAt: now,
            source: { type: 'user', identifier: 'user-default', timestamp: Date.now() },
            privacy: 'private',
            priority: 1,
        };

        addNote(feedbackNote);
        return feedbackNote;
    }, [addNote, liveContext]);

    return { createFeedbackNote };
}