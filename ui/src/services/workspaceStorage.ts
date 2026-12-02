import localforage from 'localforage';
import {
    EncryptedKeyValueDriver,
    WorkspaceKeyring,
    decryptAll,
    migratePlaintextToEncrypted,
    storageRecovery,
    type KeyValueDriver,
} from '@notention/core';

const AUTO_LOCK_MS = 15 * 60 * 1000;
const AUTO_LOCK_KEY = 'notention-auto-lock-ms';
const RECOVERY_STORAGE_KEY = 'notention-workspace-recovery-ack';

export const workspaceKeyring = new WorkspaceKeyring();

function readAutoLock(): number | null {
    const stored = localStorage.getItem(AUTO_LOCK_KEY);
    if (stored === null) return AUTO_LOCK_MS;
    const value = Number(stored);
    return value > 0 ? value : null;
}

export function setWorkspaceAutoLock(timeoutMs: number | null): void {
    localStorage.setItem(AUTO_LOCK_KEY, String(timeoutMs ?? 0));
    workspaceKeyring.setAutoLock(timeoutMs);
}

export function getWorkspaceAutoLock(): number | null {
    return readAutoLock();
}

const encryptedDriver = new EncryptedKeyValueDriver(localforage, workspaceKeyring);

export function withWorkspaceEncryption(base: KeyValueDriver): KeyValueDriver {
    return workspaceKeyring.isEnabled() && workspaceKeyring.isUnlocked()
        ? new EncryptedKeyValueDriver(base, workspaceKeyring)
        : base;
}

export function configureRecoveryStorage(): void {
    storageRecovery.setDriver(withWorkspaceEncryption(localforage));
}

export function getStorageDriver(): KeyValueDriver {
    return workspaceKeyring.isEnabled() && workspaceKeyring.isUnlocked()
        ? encryptedDriver
        : localforage;
}

export function isWorkspaceLocked(): boolean {
    return workspaceKeyring.isEnabled() && !workspaceKeyring.isUnlocked();
}

export async function enableWorkspaceEncryption(passphrase: string): Promise<string> {
    const recoveryKey = await workspaceKeyring.create(passphrase);
    try {
        await migratePlaintextToEncrypted(localforage, workspaceKeyring, {
            backupPrefix: `notention-encrypted-backup:${Date.now()}:`,
        });
    } catch (error) {
        workspaceKeyring.disable();
        throw error;
    }
    workspaceKeyring.setAutoLock(AUTO_LOCK_MS);
    configureRecoveryStorage();
    return recoveryKey;
}

export async function disableWorkspaceEncryption(passphrase: string): Promise<void> {
    if (!(await workspaceKeyring.verifyPassphrase(passphrase))) {
        throw new Error('Invalid passphrase');
    }
    await workspaceKeyring.unlock(passphrase);
    await decryptAll(localforage, workspaceKeyring);
    workspaceKeyring.disable();
    configureRecoveryStorage();
}

export async function unlockWorkspace(passphrase: string): Promise<void> {
    await workspaceKeyring.unlock(passphrase);
    workspaceKeyring.setAutoLock(readAutoLock());
    await finishEncryptionMigration();
    configureRecoveryStorage();
}

export async function unlockWorkspaceWithRecoveryKey(recoveryKey: string): Promise<void> {
    await workspaceKeyring.unlockWithRecoveryKey(recoveryKey);
    workspaceKeyring.setAutoLock(readAutoLock());
    await finishEncryptionMigration();
    configureRecoveryStorage();
}

async function finishEncryptionMigration(): Promise<void> {
    try {
        await migratePlaintextToEncrypted(localforage, workspaceKeyring, {
            backupPrefix: `notention-encrypted-backup:${Date.now()}:`,
        });
    } catch {
        // Keep the unlocked session; the next explicit migration reports the failure.
    }
}

export function lockWorkspace(): void {
    workspaceKeyring.lock();
}

export function acknowledgeRecoveryKey(): void {
    localStorage.setItem(RECOVERY_STORAGE_KEY, new Date().toISOString());
}

export function hasAcknowledgedRecoveryKey(): boolean {
    return Boolean(localStorage.getItem(RECOVERY_STORAGE_KEY));
}

export {AUTO_LOCK_MS};

configureRecoveryStorage();
