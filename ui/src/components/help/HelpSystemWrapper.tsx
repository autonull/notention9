import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useSurfaceVariant } from '@/hooks/useStrategyResolver';
import { useHelp } from '@/hooks/useHelp';
import { initializeHelp } from '@/lib/helpConfig';
import { LoadingSpinner } from '../ui/icons';
import { HelpSidebar } from './HelpSidebar';
import { HelpSearch } from './HelpSearch';
import { HelpTopicCard } from './HelpTopicCard';
import { HelpStepRenderer } from './HelpStepRenderer';
import { HelpProgressBar } from './HelpProgressBar';
import { HelpFeedback } from './HelpFeedback';

const HelpVideoPlayer = lazy(() => import('./HelpVideoPlayer'));
const HelpInteractiveDemo = lazy(() => import('./HelpInteractiveDemo'));

interface HelpSystemWrapperProps {
    variant?: 'default' | 'interactive' | 'video' | 'searchable' | 'contextual';
}

export function HelpSystemWrapper({ variant: propVariant }: HelpSystemWrapperProps) {
    const [initialized, setInitialized] = useState(false);
    const graphVariant = useSurfaceVariant('surface.help-system');
    const variant = propVariant ?? graphVariant ?? 'default';
    const { currentTopic } = useHelp();

    useEffect(() => {
        initializeHelp().then(() => setInitialized(true));
    }, []);

    if (!initialized) {
        return (
            <div className="flex h-full items-center justify-center">
                <LoadingSpinner className="h-12 w-12" />
            </div>
        );
    }

    // Render different configurations based on variant
    const showVideo = variant === 'video' || variant === 'default';
    const showInteractive = variant === 'interactive' || variant === 'default';
    const showSearch = variant === 'searchable' || variant === 'default';
    const showContextual = variant === 'contextual';

    return (
        <Suspense fallback={
            <div className="flex h-full items-center justify-center">
                <LoadingSpinner className="h-12 w-12" />
            </div>
        }>
            <HelpSystemWithVariant
                showVideo={showVideo}
                showInteractive={showInteractive}
                showSearch={showSearch}
                showContextual={showContextual}
                topic={currentTopic}
            />
        </Suspense>
    );
}

interface HelpSystemWithVariantProps {
    showVideo: boolean;
    showInteractive: boolean;
    showSearch: boolean;
    showContextual: boolean;
    topic: HelpTopicCardProps['topic'];
}

import type { HelpTopicCardProps } from './HelpTopicCard';

function HelpSystemWithVariant({
    showVideo,
    showInteractive,
    showSearch,
    showContextual,
    topic,
}: HelpSystemWithVariantProps) {
    const { openTopic } = useHelp();
    return (
        <div className="help-system" data-testid="help-system" data-help-variant={showContextual ? 'contextual' : showVideo ? 'video' : showInteractive ? 'interactive' : showSearch ? 'searchable' : 'default'}>
            <HelpSidebar />
            <div className="help-content">
                {showSearch && <HelpSearch onResultSelect={result => openTopic(result.topicId)} />}
                <HelpTopicCard topic={topic} />
                <HelpStepRenderer />
                {showVideo && (
                    <Suspense fallback={<div className="help-video-loading" data-testid="help-video-loading" />}>
                        <HelpVideoPlayer />
                    </Suspense>
                )}
                {showInteractive && (
                    <Suspense fallback={<div className="help-demo-loading" data-testid="help-demo-loading" />}>
                        <HelpInteractiveDemo />
                    </Suspense>
                )}
                <HelpProgressBar />
                <HelpFeedback />
            </div>
        </div>
    );
}