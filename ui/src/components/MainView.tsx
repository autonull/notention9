import React, {useEffect, useState} from 'react';

import {useSettings} from '../hooks/useSettingsContext';
import {useView} from '../hooks/useViewContext';
import {useBackgroundMatcher} from '../hooks/useBackgroundMatcher';
import {useChatNotifications} from '../hooks/useChatNotifications';
import {useMetaprogramming} from '../hooks/useMetaprogramming';
import {LoadingSpinner} from './ui/icons';
import {NotesView} from './views/NotesView';
import {HelpDisabledNotice} from './views/HelpDisabledNotice';
import {useHelp} from '../hooks/useHelp';

// Topics whose steps act on the settings view: the help
// overlay mounts that view underneath instead of the notes view.
const SETTINGS_TOPIC_IDS = new Set([
    'agent-capabilities',
    'automation-basics',
    'connect-network',
    'nostr-keys',
    'relay-management',
    'skill-management',
    'skills-and-ontology',
]);

const loadSettingsView = () => import('./views/SettingsView').then(m => ({ default: m.SettingsView }));
const SettingsView = React.lazy(loadSettingsView);
const HelpView = React.lazy(() => import('./views/HelpView').then(m => ({ default: m.HelpView })));
const lazyFallback = (<div className="flex h-full items-center justify-center"><LoadingSpinner className="h-12 w-12"/></div>);
const GraphEditor = React.lazy(() => import('../dev/GraphEditor').then(m => ({ default: m.GraphEditor })));
const TemplatePlayground = React.lazy(() => import('../dev/TemplatePlayground').then(m => ({ default: m.TemplatePlayground })));
const TimeTravelDebugger = React.lazy(() => import('../dev/TimeTravelDebugger').then(m => ({ default: m.TimeTravelDebugger })));
const FlagsPanel = React.lazy(() => import('../dev/FlagsPanel').then(m => ({ default: m.FlagsPanel })));

interface MainViewProps {
    loading?: boolean;
}

export function MainView({loading = false}: MainViewProps) {
    const {activeView, uisgMode} = useView();
    const {settings, settingsLoading} = useSettings();
    const {currentTopicId} = useHelp();

    useBackgroundMatcher();
    useChatNotifications();
    useMetaprogramming();

    const [, bumpSettingsReady] = useState(0);

    // Warm the lazy settings chunk on help/settings entry and re-render once
    // loaded: executor steps act on the embedded view immediately, and a cold
    // Suspense fallback turns its first clicks into no-ops (#99). The bump
    // also resolves the React.lazy/Suspense race on initial deep links.
    useEffect(() => {
        if (activeView !== 'help' && activeView !== 'settings') return;
        let active = true;
        loadSettingsView().then(() => {
            if (active) bumpSettingsReady(n => n + 1);
        });
        return () => { active = false; };
    }, [activeView]);

    if (loading || settingsLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <LoadingSpinner className="h-12 w-12"/>
            </div>
        );
    }

    if (activeView === 'settings') {
        return <React.Suspense fallback={lazyFallback}><SettingsView/></React.Suspense>;
    }

    if (activeView === 'help') {
        // Topic system off by default (#57): no overlay, no topics —
        // just the enable notice. Opt-in flips helpEnabled.
        if (!settings.helpEnabled) {
            return <HelpDisabledNotice/>;
        }
        // Overlay mount: guided topic steps
        // act on shipped views, so the topic's view stays mounted
        // underneath the help panel and executor targets remain in the
        // document. Settings topics mount the settings view embedded
        // (tab clicks do not switch the main view away from help).
        const underlay = SETTINGS_TOPIC_IDS.has(currentTopicId ?? '')
            ? <React.Suspense fallback={lazyFallback}><SettingsView embedded/></React.Suspense>
            : <NotesView/>;
        return (
            <>
                {underlay}
                <div className="fixed inset-y-0 right-0 z-[600] flex w-[min(40rem,94vw)] flex-col overflow-y-auto border-l border-[var(--app-border)] bg-[var(--app-bg)] shadow-2xl" data-testid="help-overlay">
                    <React.Suspense fallback={lazyFallback}><HelpView/></React.Suspense>
                </div>
            </>
        );
    }

    if (activeView === 'uisg-dev') {
        return (
            <React.Suspense fallback={<div className="flex h-full items-center justify-center"><LoadingSpinner className="h-12 w-12"/></div>}>
                {uisgMode === 'template' ? <TemplatePlayground/> :
                 uisgMode === 'debug' ? <TimeTravelDebugger/> :
                 uisgMode === 'flags' ? <FlagsPanel/> :
                 <GraphEditor/>}
            </React.Suspense>
        );
    }

    return <NotesView/>;
}
