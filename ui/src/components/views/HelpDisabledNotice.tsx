import {Button} from '../ui/Button';
import {useSettings} from '../../hooks/useSettingsContext';

/** Shown instead of the Topic system while help is off (#57): the
 *  shipped default. The UI should be intuitive without guided
 *  topics; they return only when working better (possibly
 *  AI-guided). Enabling is explicit and reversible in settings.
 *  Kept in its own module (#100) so this static default path does
 *  not pull the lazy HelpView graph into the initial bundle. */
export function HelpDisabledNotice() {
    const { setSettings } = useSettings();
    return (
        <div data-testid="help-disabled-notice" className="flex h-full items-center justify-center px-6">
            <div className="max-w-md text-center space-y-4">
                <h2 className="text-lg font-semibold text-[var(--app-text)]">Guided help topics are off</h2>
                <p className="text-sm text-[var(--app-muted)]">
                    Notention is designed to be intuitive without guided topics, so the Topic
                    system is disabled by default. You can enable it again at any time.
                </p>
                <Button
                    variant="primary"
                    data-testid="help-enable-button"
                    onClick={() => setSettings(s => ({...s, helpEnabled: true}))}
                >
                    Enable help topics
                </Button>
            </div>
        </div>
    );
}
