import React, {useCallback, useRef} from 'react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import {useMapView} from '../../hooks/useMapView';
import {MapPinIcon} from '../ui/icons';
import {EmptyState} from '../ui/Primitives';
import {Button} from '../ui/Button';
import {HelpShortcutCard} from '../help/HelpShortcutCard';

export function MapView() {
    const {mapContainerRef, hasPoints} = useMapView();
    const mapRef = useRef<L.Map | null>(null);

    const onDropPin = useCallback(async (e: L.LeafletMouseEvent) => {
        const {lat, lng} = e.latlng;
        // Navigate to inbox with location pre-filled via custom event
        window.dispatchEvent(new CustomEvent('drop-pin', {
            detail: {lat, lng}
        }));
    }, []);

    useCallback(() => {
        if (mapRef.current) {
            mapRef.current.on('click', onDropPin);
            return () => mapRef.current?.off('click', onDropPin);
        }
        return undefined;
    }, [onDropPin]);

    return (
        <div className="relative flex h-full min-h-0 w-full flex-col gap-3 overflow-hidden rounded-lg border border-[var(--app-line)] bg-[var(--app-surface)] p-2">
            {!hasPoints && (
                <div className="absolute inset-0 z-10 flex items-center justify-center flex-col bg-[var(--app-bg)]/85 backdrop-blur-sm">
                    <EmptyState
                        icon={MapPinIcon}
                        title="No Location Notes"
                        description={
                            <>
                                Add a location detail to a note to see it here.
                                <br/>
                                Use Add detail in the editor and choose location.
                            </>
                        }
                    />
                    <div className="mt-6 w-full max-w-md" data-testid="map-empty-shortcuts">
                        <HelpShortcutCard view="map" />
                    </div>
                </div>
            )}
            <div 
                ref={(el) => {
                    mapContainerRef.current = el;
                    mapRef.current = el ? (mapRef.current || null) : null;
                }} 
                className="min-h-0 flex-grow w-full"
            />
            {hasPoints && (
            <div className="absolute right-3 top-3 z-20">
                <Button
                    variant="primary"
                    size="sm"
                    className="shadow-lg touch-target-48"
                    onClick={() => window.dispatchEvent(new CustomEvent('drop-pin', {detail: {lat: 0, lng: 0}}))}
                    aria-label="Drop a pin to capture a location"
                >
                    <MapPinIcon className="w-5 h-5"/> Drop Pin
                </Button>
            </div>
            )}
        </div>
    );
}
