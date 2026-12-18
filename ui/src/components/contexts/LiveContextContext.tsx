import React, { createContext, type ReactNode, useState, useEffect, useCallback, useRef } from 'react';
import { useSettings } from '../../hooks/useSettingsContext';
import { useDegradedMode } from '../../hooks/useDegradedMode';
import { useAccessibility } from '../../hooks/useAccessibility';

export type DeviceType = 'desktop' | 'tablet' | 'mobile';
export type ConnectivityType = 'online' | 'offline' | 'degraded';
export type ModalityType = 'pointer' | 'keyboard' | 'touch';
export type ExpertiseType = 'novice' | 'expert';

export interface LiveContext {
    device: DeviceType;
    connectivity: ConnectivityType;
    modality: ModalityType;
    expertise: ExpertiseType;
    theme: 'light' | 'dark' | 'system';
    density: 'compact' | 'comfortable';
    language: string;
    a11yConstraints: string[];
    viewport: string;
    reducedMotion: boolean;
    highContrast: boolean;
    rtl: boolean;
}

const LiveContextContext = createContext<{
    liveContext: LiveContext;
    refresh: () => void;
} | undefined>(undefined);

function getDeviceType(): DeviceType {
    if (typeof window === 'undefined') return 'desktop';
    const width = window.innerWidth;
    if (width < 600) return 'mobile';
    if (width < 900) return 'tablet';
    return 'desktop';
}

function getViewport(device: DeviceType): string {
    switch (device) {
        case 'mobile': return 'mobile-390';
        case 'tablet': return 'tablet-834';
        default: return 'desktop-1440';
    }
}

function getModality(modalityRef: React.MutableRefObject<ModalityType>): ModalityType {
    return modalityRef.current;
}

function getExpertise(settings: { developerMode?: boolean }): ExpertiseType {
    // Heuristic: developer mode or explicit setting indicates expert
    return settings.developerMode ? 'expert' : 'novice';
}

function getA11yConstraints(settings: { accessibility?: { reducedMotion?: boolean; highContrast?: boolean } }, screenReaderOptimized: boolean): string[] {
    const constraints: string[] = [];
    if (settings.accessibility?.reducedMotion) constraints.push('reduced-motion');
    if (settings.accessibility?.highContrast) constraints.push('high-contrast');
    if (screenReaderOptimized) constraints.push('screen-reader');
    return constraints;
}

function getConnectivityFromDegraded(isDegraded: (type: string) => boolean): ConnectivityType {
    if (typeof navigator === 'undefined') return 'online';
    if (!navigator.onLine) return 'offline';
    if (isDegraded('sync-failed') || isDegraded('offline')) return 'degraded';
    return 'online';
}

function getRtl(language: string): boolean {
    const rtlLanguages = ['ar', 'he', 'fa', 'ur'];
    const langCode = (language.split('-')[0] ?? '').toLowerCase();
    return rtlLanguages.includes(langCode);
}

export function LiveContextProvider({ children }: { children: ReactNode }) {
    const { settings } = useSettings();
    const { isDegraded } = useDegradedMode();
    const { settings: a11ySettings } = useAccessibility();
    const screenReaderOptimized = a11ySettings.screenReaderOptimized;
    const modalityRef = useRef<ModalityType>('pointer');
    const isDegradedFn = isDegraded as (type: string) => boolean;
    const [liveContext, setLiveContext] = useState<LiveContext>(() => ({
        device: getDeviceType(),
        connectivity: getConnectivityFromDegraded(isDegradedFn),
        modality: 'pointer',
        expertise: getExpertise(settings),
        theme: settings.theme,
        density: settings.density,
        language: settings.language ?? 'en-US',
        a11yConstraints: getA11yConstraints(settings, screenReaderOptimized),
        viewport: getViewport(getDeviceType()),
        reducedMotion: settings.accessibility?.reducedMotion ?? false,
        highContrast: settings.accessibility?.highContrast ?? false,
        rtl: getRtl(settings.language ?? 'en-US'),
    }));

    // Detect modality from keyboard/mouse/touch interactions
    useEffect(() => {
        const handleKeyDown = () => { modalityRef.current = 'keyboard'; refresh(); };
        const handleMouseDown = () => { modalityRef.current = 'pointer'; refresh(); };
        const handleTouchStart = () => { modalityRef.current = 'touch'; refresh(); };

        window.addEventListener('keydown', handleKeyDown, true);
        window.addEventListener('mousedown', handleMouseDown, true);
        window.addEventListener('touchstart', handleTouchStart, true);

        return () => {
            window.removeEventListener('keydown', handleKeyDown, true);
            window.removeEventListener('mousedown', handleMouseDown, true);
            window.removeEventListener('touchstart', handleTouchStart, true);
        };
    }, []);

    const refresh = useCallback(() => {
        setLiveContext({
            device: getDeviceType(),
            connectivity: getConnectivityFromDegraded(isDegradedFn),
            modality: getModality(modalityRef),
            expertise: getExpertise(settings),
            theme: settings.theme,
            density: settings.density,
            language: settings.language ?? 'en-US',
            a11yConstraints: getA11yConstraints(settings, screenReaderOptimized),
            viewport: getViewport(getDeviceType()),
            reducedMotion: settings.accessibility?.reducedMotion ?? false,
            highContrast: settings.accessibility?.highContrast ?? false,
            rtl: getRtl(settings.language ?? 'en-US'),
        });
    }, [settings, isDegraded, screenReaderOptimized]);

    // Update on settings change
    useEffect(() => {
        refresh();
    }, [settings, refresh]);

    // Update on window resize (viewport/device change)
    useEffect(() => {
        const handleResize = () => refresh();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [refresh]);

    // Update on online/offline events
    useEffect(() => {
        const handleOnline = () => refresh();
        const handleOffline = () => refresh();
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [refresh]);

    // Update on degraded mode changes
    useEffect(() => {
        refresh();
    }, [refresh]);

    return (
        <LiveContextContext.Provider value={{ liveContext, refresh }}>
            {children}
        </LiveContextContext.Provider>
    );
}

export function useLiveContext() {
    const context = React.useContext(LiveContextContext);
    if (!context) {
        throw new Error('useLiveContext must be used within a LiveContextProvider');
    }
    return context;
}

export { LiveContextContext };