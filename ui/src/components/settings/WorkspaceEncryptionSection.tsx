import React, {useState} from 'react';
import {Button} from '../ui/Button';
import {SectionHeader} from '../ui/kit';
import {useToast} from '../../hooks/useToast';
import {
    disableWorkspaceEncryption,
    enableWorkspaceEncryption,
    getWorkspaceAutoLock,
    lockWorkspace,
    setWorkspaceAutoLock,
    workspaceKeyring,
} from '../../services/workspaceStorage';

const AUTO_LOCK_OPTIONS = [
    {label: '5 minutes', value: 5 * 60 * 1000},
    {label: '15 minutes', value: 15 * 60 * 1000},
    {label: '1 hour', value: 60 * 60 * 1000},
    {label: 'Never', value: 0},
];

export function WorkspaceEncryptionSection() {
    const {addToast} = useToast();
    const [enabled, setEnabled] = useState(workspaceKeyring.isEnabled());
    const [passphrase, setPassphrase] = useState('');
    const [confirmPassphrase, setConfirmPassphrase] = useState('');
    const [recoveryKey, setRecoveryKey] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [autoLock, setAutoLock] = useState(getWorkspaceAutoLock() ?? 0);

    const handleEnable = async () => {
        if (passphrase.length < 8) {
            addToast('Use a passphrase of at least 8 characters', 'error');
            return;
        }
        if (passphrase !== confirmPassphrase) {
            addToast('Passphrases do not match', 'error');
            return;
        }
        setBusy(true);
        try {
            const key = await enableWorkspaceEncryption(passphrase);
            setRecoveryKey(key);
            setEnabled(true);
            setPassphrase('');
            setConfirmPassphrase('');
            addToast('Local storage is now encrypted', 'success');
        } catch (error) {
            addToast(`Encryption failed: ${error instanceof Error ? error.message : String(error)}`, 'error');
        } finally {
            setBusy(false);
        }
    };

    const handleDisable = async () => {
        setBusy(true);
        try {
            await disableWorkspaceEncryption(passphrase);
            addToast('Encryption disabled; data is stored as plaintext', 'success');
            window.location.reload();
        } catch (error) {
            addToast(error instanceof Error ? error.message : String(error), 'error');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="space-y-3">
            <SectionHeader
                title="Local encryption"
                description={enabled
                    ? 'Notes and settings are encrypted at rest with your passphrase.'
                    : 'Storage is not encrypted. Titles and note bodies are readable in this browser profile.'}
            />

            {enabled ? (
                <div className="space-y-3 rounded-lg border border-[var(--app-line)] p-4">
                    <p className="text-sm text-[var(--app-text-secondary)]">
                        Status: <span className="font-medium text-emerald-400">Encrypted at rest</span>
                    </p>
                    <label className="block text-sm text-[var(--app-text-secondary)]">
                        Auto-lock
                        <select
                            value={autoLock}
                            onChange={event => {
                                const value = Number(event.target.value);
                                setAutoLock(value);
                                setWorkspaceAutoLock(value > 0 ? value : null);
                            }}
                            className="mt-1 block w-full rounded-md border border-[var(--app-line)] bg-[var(--app-raised)] px-3 py-2 text-sm"
                        >
                            {AUTO_LOCK_OPTIONS.map(option => (
                                <option key={option.value} value={option.value}>{option.label}</option>
                            ))}
                        </select>
                    </label>
                    <div className="flex gap-2">
                        <Button variant="secondary" onClick={lockWorkspace}>Lock now</Button>
                    </div>
                    <div className="border-t border-[var(--app-line)] pt-3">
                        <p className="mb-2 text-xs text-[var(--app-muted)]">
                            Disabling encryption rewrites every stored value as plaintext.
                        </p>
                        <input
                            type="password"
                            placeholder="Passphrase"
                            value={passphrase}
                            onChange={event => setPassphrase(event.target.value)}
                            className="mb-2 w-full rounded-md border border-[var(--app-line)] bg-[var(--app-raised)] px-3 py-2 text-sm"
                        />
                        <Button variant="danger" disabled={busy || !passphrase} onClick={handleDisable}>
                            Disable encryption
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="space-y-2 rounded-lg border border-[var(--app-line)] p-4">
                    <input
                        type="password"
                        placeholder="Passphrase (8+ characters)"
                        value={passphrase}
                        onChange={event => setPassphrase(event.target.value)}
                        className="w-full rounded-md border border-[var(--app-line)] bg-[var(--app-raised)] px-3 py-2 text-sm"
                    />
                    <input
                        type="password"
                        placeholder="Confirm passphrase"
                        value={confirmPassphrase}
                        onChange={event => setConfirmPassphrase(event.target.value)}
                        className="w-full rounded-md border border-[var(--app-line)] bg-[var(--app-raised)] px-3 py-2 text-sm"
                    />
                    <Button variant="primary" disabled={busy || !passphrase} onClick={handleEnable}>
                        Enable encryption
                    </Button>
                </div>
            )}

            {recoveryKey && (
                <div className="rounded-lg border border-amber-700 bg-amber-900/30 p-4 text-sm">
                    <p className="font-medium text-amber-300">Save your recovery key</p>
                    <p className="mt-1 text-amber-400">
                        This key is shown once. It is the only way back in if you forget the passphrase.
                    </p>
                    <code className="mt-2 block break-all rounded bg-black/30 p-2 font-mono text-xs text-amber-200">
                        {recoveryKey}
                    </code>
                </div>
            )}
        </div>
    );
}
