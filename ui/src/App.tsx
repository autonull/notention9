import React from 'react';
import {AppShell} from './components/AppShell';
import {ErrorBoundary, ErrorDisplay, ErrorHandlingProvider, SkipLink} from './components/ui/Primitives';
import {ConfigSync} from './components/config/ConfigSync';
import {AgentCursor} from './components/AgentCursor';
import {useNetworkManagement} from './hooks/useNetworkManagement';
import {useStrategyInit} from './hooks/useStrategyInit';
import {useAutoBackup} from './hooks/useAutoBackup';
import {useActionRegistryInit} from './hooks/useActionRegistry';
import {StrategyProvider} from './hooks/useStrategyResolver';
import {I18nProvider} from './components/i18n';
import {AccessibilityProvider} from './hooks/useAccessibility';
import {useTheme} from './hooks/useTheme';
import {DegradedModeProvider} from './hooks/useDegradedMode';
import {WorkspaceLockGate} from './components/WorkspaceLockGate';
import {LiveContextProvider} from './components/contexts/LiveContextContext';
import {useLiveContextSync} from './hooks/useLiveContextSync';

function App() {
    useStrategyInit();
    useActionRegistryInit();
    
    return (
        <I18nProvider>
            <WorkspaceLockGate>
                <AccessibilityProvider>
                    <DegradedModeProvider>
                        <ErrorHandlingProvider>
                            <ErrorBoundary>
                                <AppContent/>
                            </ErrorBoundary>
                            <ErrorDisplay/>
                        </ErrorHandlingProvider>
                    </DegradedModeProvider>
                </AccessibilityProvider>
            </WorkspaceLockGate>
        </I18nProvider>
    );
}

function AppContent() {
    // Enable P2P Sync
    useNetworkManagement();
    // Check for auto-backup due
    useAutoBackup();
    // Apply theme, density, and accent color
    useTheme();

    return (
        <LiveContextProvider>
            <LiveContextSync/>
            <StrategyProvider>
                <>
                    <SkipLink targetId="main-content" />
                    <AgentCursor/>
                    <AppShell/>
                    <ConfigSync/>
                </>
            </StrategyProvider>
        </LiveContextProvider>
    );
}

function LiveContextSync() {
    // Sync live context (viewport, connectivity, settings, modality) to profile registry
    // Must be inside LiveContextProvider
    useLiveContextSync();
    return null;
}

export default App;
