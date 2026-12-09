import React from 'react';
import { FeedbackWidget } from './FeedbackWidget';
import { useFeedbackNote, type FeedbackNoteData } from '../../hooks/useFeedbackNote';
import { useSurfaceVariant, useDefaultSurfaceVariant } from '../../hooks/useStrategyResolver';
import { useLiveContext } from '../../components/contexts/LiveContextContext';

export interface FeedbackWidgetWithNoteProps {
    entityId: string;
    entityType?: string;
    surfaceId?: string;
    /** If true, also call the onFeedback callback (for backward compatibility) */
    callOnFeedback?: boolean;
    onFeedback?: (type: 'positive' | 'negative' | 'comment', value: string) => void;
    className?: string;
}

/**
 * FeedbackWidget that automatically creates a note on the feed when feedback is given.
 * The note includes surface/variant/context properties for evidence collection.
 */
export function FeedbackWidgetWithNote({
    entityId,
    entityType = 'note',
    surfaceId,
    callOnFeedback = false,
    onFeedback,
    className = ''
}: FeedbackWidgetWithNoteProps) {
    const { createFeedbackNote } = useFeedbackNote();
    const { liveContext } = useLiveContext();
    
    // Get the current variant for the surface from graph resolution
    const resolvedVariant = useSurfaceVariant(surfaceId ?? '');
    const defaultVariant = useDefaultSurfaceVariant(surfaceId ?? '');
    const variantId = resolvedVariant ?? defaultVariant;
    
    // Use the current context profile from live context
    const contextProfile = `${liveContext.device}-${liveContext.connectivity}-${liveContext.modality}`;

    const handleFeedbackWithNote = (type: 'positive' | 'negative' | 'comment', value: string) => {
        const data: FeedbackNoteData = {
            type,
            value,
            entityId,
            entityType,
            contextProfile,
        };
        if (surfaceId) data.surfaceId = surfaceId;
        if (variantId) data.variantId = variantId;
        
        createFeedbackNote(data);
        
        if (callOnFeedback && onFeedback) {
            onFeedback(type, value);
        }
    };

    return (
        <FeedbackWidget
            entityId={entityId}
            entityType={entityType}
            onFeedback={handleFeedbackWithNote}
            className={className}
        />
    );
}