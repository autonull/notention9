import React, {useEffect, useState} from 'react';
import {
    isWorkspaceLocked,
    unlockWorkspace,
    unlockWorkspaceWithRecoveryKey,
    workspaceKeyring,
} from '../services/workspaceStorage';

interface WorkspaceLockGateProps {
    children: React.ReactNode;
}

export function WorkspaceLockGate({children}: WorkspaceLockGateProps) {
    const [locked, setLocked] = useState(isWorkspaceLocked);
    const [mode, setMode] = useState<'passphrase' | 'recovery'>('passphrase');
    const [value, setValue] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => workspaceKeyring.subscribe(nextLocked => setLocked(nextLocked)), []);

    useEffect(() => {
        if (locked) return;
        const record = () => workspaceKeyring.recordActivity();
        window.addEventListener('pointerdown', record);
        window.addEventListener('keydown', record);
        return () => {
            window.removeEventListener('pointerdown', record);
            window.removeEventListener('keydown', record);
        };
    }, [locked]);

    if (!locked) return <>{children}</>;

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setBusy(true);
        setError(null);
        try {
            if (mode === 'passphrase') {
                await unlockWorkspace(value);
            } else {
                await unlockWorkspaceWithRecoveryKey(value);
            }
            setLocked(false);
        } catch {
            setError(mode === 'passphrase' ? 'Invalid passphrase' : 'Invalid recovery key');
            setBusy(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--app-bg)] p-6">
            <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-xl border border-[var(--app-line)] bg-[var(--app-surface)] p-6">
                <div>
                    <h1 className="text-lg font-semibold text-[var(--app-text)]">Workspace locked</h1>
                    <p className="mt-1 text-sm text-[var(--app-muted)]">
                        {mode === 'passphrase'
                            ? 'Enter your passphrase to decrypt local notes and settings.'
                            : 'Enter the recovery key saved when encryption was enabled.'}
                    </p>
                </div>
                <label className="block text-sm text-[var(--app-text-secondary)]">
                    {mode === 'passphrase' ? 'Passphrase' : 'Recovery key'}
                    <input
                        autoFocus
                        type={mode === 'passphrase' ? 'password' : 'text'}
                        value={value}
                        onChange={event => setValue(event.target.value)}
                        className="mt-1 w-full rounded-md border border-[var(--app-line)] bg-[var(--app-raised)] px-3 py-2 text-sm text-[var(--app-text)]"
                    />
                </label>
                {error && <p className="text-sm text-red-400">{error}</p>}
                <button
                    type="submit"
                    disabled={busy || !value}
                    className="w-full rounded-md bg-[var(--app-accent)] px-3 py-2 text-sm font-medium text-[#ffffff] disabled:opacity-50"
                >
                    {busy ? 'Unlocking...' : 'Unlock'}
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setMode(mode === 'passphrase' ? 'recovery' : 'passphrase');
                        setValue('');
                        setError(null);
                    }}
                    className="w-full text-xs text-[var(--app-muted)] underline"
                >
                    {mode === 'passphrase' ? 'Use recovery key' : 'Use passphrase'}
                </button>
            </form>
        </div>
    );
}
