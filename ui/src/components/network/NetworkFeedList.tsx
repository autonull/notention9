import React from 'react';
import type {NostrEvent, NostrProfile} from '@notention/core';
import {NostrEventCard} from './NostrEventCard';
import {Button} from '../ui/Button';
import {Skeleton} from '../ui/Skeleton';
import {EmptyState, NetworkEmptyIllustration} from '../ui/Primitives';
import {useView} from '../../hooks/useViewContext';
import {HelpShortcutCard} from '../help/HelpShortcutCard';
import {NetworkFeedErrorBoundary} from '../ui/ErrorBoundary';

interface NetworkFeedListProps {
    isLoading: boolean;
    sortedEvents: NostrEvent[];
    profiles: Record<string, NostrProfile>;
    onApplyMatch?: ((event: NostrEvent) => void) | undefined;
    onFork: (event: NostrEvent) => void;
}

export function NetworkFeedList({
                                    isLoading,
                                    sortedEvents,
                                    profiles,
                                    onApplyMatch,
                                    onFork
                                }: NetworkFeedListProps) {
    const {setActiveView} = useView();

    const LoadingFallback = () => (
        <div className="space-y-1" aria-busy="true" aria-label="Loading network feed">
            {Array.from({length: 3}).map((_, index) => (
                <Skeleton key={index} variant="network-event" height={96} width="100%"/>
            ))}
        </div>
    );

    const EmptyFallback = () => (
        <div className="flex flex-col items-center">
            <EmptyState
                variant="illustrated"
                illustration={<NetworkEmptyIllustration/>}
                title="No network notes found"
                description="We couldn't find any notes from your connected relays. Publish a note to share it with the network."
                action={
                    <Button variant="ghost" size="sm" onClick={() => setActiveView('notes')}>
                        Create a note to publish
                    </Button>
                }
            />
            <div className="mt-6 w-full max-w-md" data-testid="network-empty-shortcuts">
                <HelpShortcutCard view="network" />
            </div>
        </div>
    );

    return (
        <NetworkFeedErrorBoundary>
            {isLoading ? <LoadingFallback /> : sortedEvents.length === 0 ? <EmptyFallback /> : (
                <div className="space-y-1" role="feed" aria-label="Public notes">
                    {sortedEvents.map((event) => (
                        <div key={event.id} data-testid="network-feed-item">
                            <NostrEventCard
                                event={event}
                                profile={profiles[event.pubkey]}
                                onApplyMatch={onApplyMatch}
                                onFork={() => onFork(event)}
                            />
                        </div>
                    ))}
                </div>
            )}
        </NetworkFeedErrorBoundary>
    );
}