import React, {useState} from 'react';
import {CheckIcon, CpuChipIcon, SparklesIcon} from '../ui/icons';
import {isGeminiApiKeyAvailable} from '@/services/ai/RemoteProvider';
import {AVAILABLE_MODELS, DEFAULT_WEBLLM_MODEL_ID, resolveAIProvider} from '@/services/ai/models';
import type {AppSettings} from '@notention/core';
import {useToast} from '../../hooks/useToast';
import {Toggle} from '../ui/Primitives';
import {Input} from '../ui/Input';
import {Button} from '../ui/Button';
import {Select} from '../ui/Select';
import {SectionHeader} from '../ui/kit';

interface AITabProps {
    settings: AppSettings;
    setSettings: (updater: (settings: AppSettings) => AppSettings) => void;
}

export function AITab({settings, setSettings}: AITabProps) {
    const {addToast} = useToast();
    const [keyInput, setKeyInput] = useState(settings.googleGeminiApiKey || '');

    const apiKeyAvailable = isGeminiApiKeyAvailable(settings.googleGeminiApiKey);
    const providerSelection = resolveAIProvider(settings.aiProvider);
    const isWebLLM = providerSelection === 'webllm';
    const isEnabled = settings.aiEnabled;

    const handleToggleAI = () => {
        // If provider is remote and no key, don't allow enabling unless switching to webllm?
        // Actually let user enable/disable regardless if WebLLM is selected.

        if (isWebLLM) {
            setSettings((prev) => ({...prev, aiEnabled: !prev.aiEnabled}));
            return;
        }

        if (!apiKeyAvailable && !isEnabled) {
            addToast('Please enter an API key or select Local Browser Model first.', 'error');
            return;
        }
        setSettings((prev) => ({...prev, aiEnabled: !prev.aiEnabled}));
    };

    const saveKey = () => {
        setSettings(prev => ({...prev, googleGeminiApiKey: keyInput}));
        addToast('Gemini API key saved', 'success');
    };

    const handleProviderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const provider = e.target.value as 'remote' | 'webllm';
        setSettings(prev => ({...prev, aiProvider: provider}));

        if (provider === 'webllm') {
            // Auto-enable if disabled? No, let user decide.
        } else {
            if (!apiKeyAvailable) {
                // If switching to remote and no key, maybe disable AI to avoid errors?
                // Or just warn.
                setSettings(prev => ({...prev, aiEnabled: false}));
            }
        }
    };

    return (
        <div className="space-y-8">
            <SectionHeader
                title="AI enhancements"
                description="Choose the model and how it helps."
                icon={SparklesIcon}
            />

            <div className="p-4 bg-[var(--app-raised)] rounded-lg border border-[var(--app-line)]">
                <Select
                    data-testid="ai-provider-select"
                    label="AI Provider"
                    value={providerSelection}
                    onChange={handleProviderChange}
                    options={[
                        {value: 'remote', label: 'Google Gemini (Remote API)'},
                        {value: 'webllm', label: 'Llama 3.2 (Local Browser Model)'},
                    ]}
                    className="mb-4"
                />

                {isWebLLM ? (
                    <>
                        <Select
                            data-testid="ai-local-model-select"
                            label="Local Model"
                            value={settings.aiModel || DEFAULT_WEBLLM_MODEL_ID}
                            onChange={(e) => setSettings(prev => ({...prev, aiModel: e.target.value}))}
                            options={AVAILABLE_MODELS.map(m => ({value: m.id, label: m.label}))}
                            className="mb-4"
                        />

                        <div
                            data-testid="ai-local-processing"
                            className="p-3 bg-[var(--app-accent-soft)] border border-[var(--app-accent-line)] rounded-lg text-sm text-[var(--app-accent-text)] flex gap-2">
                            <CpuChipIcon className="w-5 h-5 flex-shrink-0"/>
                            <div>
                                <p className="font-bold mb-1">Local Processing</p>
                                <p>Uses WebGPU to run the selected model directly in your browser. No data leaves your
                                    device. Requires a modern GPU.</p>
                                <p className="mt-2 text-xs opacity-70">Note: First load requires downloading model
                                    weights.</p>
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="flex gap-2 items-end">
                            <div className="flex-1">
                                <Input
                                    data-testid="ai-api-key-input"
                                    label="Google Gemini API Key"
                                    type="password"
                                    value={keyInput}
                                    onChange={(e) => setKeyInput(e.target.value)}
                                    placeholder="Enter API Key"
                                />
                            </div>
                            <Button
                                data-testid="ai-save-key"
                                onClick={saveKey}
                                variant="primary"
                                icon={CheckIcon}
                            >
                                Save
                            </Button>
                        </div>
                        <p className="text-xs text-[var(--app-muted)] mt-2">
                            Your key is stored locally in your browser and sent directly to Google. It never touches our
                            servers.
                        </p>
                    </>
                )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[var(--app-line)]">
                <div className="flex-grow">
                    <label htmlFor="ai-toggle"
                           className={`font-medium ${isEnabled || (isWebLLM) ? 'text-[var(--app-text-secondary)]' : 'text-[var(--app-muted)]'}`}>
                        Enable AI Features
                    </label>
                    <p className="text-[12px] text-[var(--app-muted)] mt-1">
                        Enables features like note summarization, auto-tagging, and ontology gardening.
                    </p>
                </div>
                <div
                    className="relative"
                >
                    <Toggle
                        testId="ai-enable-toggle"
                        id="ai-toggle"
                        checked={settings.aiEnabled ?? false}
                        onChange={handleToggleAI}
                        disabled={!isWebLLM && !apiKeyAvailable}
                        ariaLabel="Enable AI Features"
                    />
                </div>
            </div>

            {!isWebLLM && !apiKeyAvailable && (
                <div className="mt-4 p-3 bg-yellow-900/50 border border-yellow-700 text-yellow-300 text-sm rounded-md">
                    <strong>Action Required:</strong> A Google Gemini API key is not
                    configured. AI features are disabled. Please enter a key above or switch to Local Browser Model.
                </div>
            )}

            {!isWebLLM && isEnabled && (
                <div className="flex items-center justify-between pt-4 border-t border-[var(--app-line)]">
                    <div className="flex-grow">
                        <label htmlFor="ai-remote-consent" className="font-medium text-[var(--app-text-secondary)]">
                            Allow sending note text to Google Gemini
                        </label>
                        <p className="text-[12px] text-[var(--app-muted)] mt-1">
                            Off by default. When allowed, the text you describe is sent to the remote provider once you
                            confirm it in the composer.
                        </p>
                    </div>
                    <Toggle
                        id="ai-remote-consent"
                        checked={!!settings.aiRemoteConsent}
                        onChange={(checked) => setSettings((prev) => ({...prev, aiRemoteConsent: checked}))}
                        ariaLabel="Allow sending note text to Google Gemini"
                    />
                </div>
            )}

            {!isWebLLM && isEnabled && (
                <div className="space-y-4 pt-4 border-t border-[var(--app-line)]">
                    <div className="flex items-center justify-between">
                        <div className="flex-grow">
                            <label htmlFor="ai-pii-redaction" className="font-medium text-[var(--app-text-secondary)]">
                                Redact PII before sending
                            </label>
                            <p className="text-[12px] text-[var(--app-muted)] mt-1">
                                Automatically mask emails, phone numbers, and SSNs in text sent to the remote provider.
                                Recommended for privacy.
                            </p>
                        </div>
                        <Toggle
                            id="ai-pii-redaction"
                            checked={settings.aiPiiRedactionEnabled ?? true}
                            onChange={(checked) => setSettings((prev) => ({...prev, aiPiiRedactionEnabled: checked}))}
                            ariaLabel="Redact PII before sending"
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex-grow">
                            <label htmlFor="ai-pii-override" className="font-medium text-[var(--app-text-secondary)]">
                                Allow sending unredacted (override)
                            </label>
                            <p className="text-[12px] text-[var(--app-muted)] mt-1">
                                Explicitly allow sending text with detected PII unmasked. Use with caution.
                            </p>
                        </div>
                        <Toggle
                            id="ai-pii-override"
                            checked={!!settings.aiPiiOverrideEnabled}
                            onChange={(checked) => setSettings((prev) => ({...prev, aiPiiOverrideEnabled: checked}))}
                            ariaLabel="Allow sending unredacted"
                        />
                    </div>
                </div>
            )}
        </div>
    );
};
