import React from 'react';

import {useSettings} from '../hooks/useSettingsContext';
import {useView} from '../hooks/useViewContext';
import {useBackgroundMatcher} from '../hooks/useBackgroundMatcher';
import {useChatNotifications} from '../hooks/useChatNotifications';
import {useMetaprogramming} from '../hooks/useMetaprogramming';
import {LoadingSpinner} from './ui/icons';
import {NotesView} from './views/NotesView';
import {SettingsView} from './views/SettingsView';
import {HelpView} from './views/HelpView';

const GraphEditor = React.lazy(() => import('../dev/GraphEditor').then(m => ({ default: m.GraphEditor })));
const TemplatePlayground = React.lazy(() => import('../dev/TemplatePlayground').then(m => ({ default: m.TemplatePlayground })));
const TimeTravelDebugger = React.lazy(() => import('../dev/TimeTravelDebugger').then(m => ({ default: m.TimeTravelDebugger })));
const FlagsPanel = React.lazy(() => import('../dev/FlagsPanel').then(m => ({ default: m.FlagsPanel })));

interface MainViewProps {
    loading?: boolean;
}

export function MainView({loading = false}: MainViewProps) {
    const {activeView, uisgMode} = useView();
    const {settingsLoading} = useSettings();

    useBackgroundMatcher();
    useChatNotifications();
    useMetaprogramming();

    if (loading || settingsLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <LoadingSpinner className="h-12 w-12"/>
            </div>
        );
    }

    if (activeView === 'settings') {
        return <SettingsView/>;
    }

    if (activeView === 'help') {
        return <HelpView/>;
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
