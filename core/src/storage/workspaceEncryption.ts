import {bytesToHex, hexToBytes} from '../utils/encoding.js';
import {
    decryptWithKey,
    derivePassphraseKey,
    encryptWithKey,
    randomBytes,
    type SealedBytes,
} from './envelope.js';

const RECORD_VERSION = 1;
const WORKSPACE_KEY_BYTES = 32;
const RECOVERY_KEY_BYTES = 32;
const SALT_BYTES = 16;
const SEALED_MARKER = 'aes-gcm-v1';

export interface TextStore {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem(key: string): void;
}

export interface KeyValueDriver {
    getItem<T = unknown>(key: string): Promise<T | null>;
    setItem<T = unknown>(key: string, value: T): Promise<T>;
    removeItem(key: string): Promise<void>;
    keys(): Promise<string[]>;
}

export interface SealedValue extends SealedBytes {
    __sealed: typeof SEALED_MARKER;
}

export interface WorkspaceKeyRecord {
    version: number;
    salt: string;
    wrappedKey: SealedBytes;
    recoveryWrappedKey: SealedBytes;
    createdAt: string;
}

export interface WorkspaceKeyringOptions {
    storage?: TextStore;
    recordKey?: string;
}

export class InvalidPassphraseError extends Error {
    constructor() {
        super('Invalid passphrase');
        this.name = 'InvalidPassphraseError';
    }
}

export class StorageLockedError extends Error {
    constructor() {
        super('Encrypted storage is locked');
        this.name = 'StorageLockedError';
    }
}

function browserTextStore(): TextStore {
    if (typeof localStorage === 'undefined') {
        throw new Error('No text storage available');
    }
    return localStorage;
}

export function isSealedValue(value: unknown): value is SealedValue {
    if (!value || typeof value !== 'object') return false;
    const candidate = value as Record<string, unknown>;
    return (
        candidate.__sealed === SEALED_MARKER &&
        typeof candidate.ciphertext === 'string' &&
        typeof candidate.iv === 'string'
    );
}

export function formatRecoveryKey(bytes: Uint8Array): string {
    return bytesToHex(bytes)
        .toUpperCase()
        .match(/.{1,8}/g)!
        .join('-');
}

export function parseRecoveryKey(value: string): Uint8Array {
    const hex = value.replace(/[^0-9a-f]/gi, '');
    if (hex.length !== RECOVERY_KEY_BYTES * 2) {
        throw new InvalidPassphraseError();
    }
    return hexToBytes(hex.toLowerCase());
}

async function wrapKey(key: Uint8Array, wrappingKey: Uint8Array): Promise<SealedBytes> {
    return encryptWithKey(key, wrappingKey);
}

async function unwrapKey(sealed: SealedBytes, wrappingKey: Uint8Array): Promise<Uint8Array> {
    return decryptWithKey(sealed, wrappingKey);
}

export class WorkspaceKeyring {
    private storage: TextStore;
    private recordKey: string;
    private record: WorkspaceKeyRecord | null = null;
    private workspaceKey: Uint8Array | null = null;
    private autoLockMs: number | null = null;
    private lockTimer: ReturnType<typeof setTimeout> | null = null;
    private listeners = new Set<(locked: boolean) => void>();

    constructor(options: WorkspaceKeyringOptions = {}) {
        this.storage = options.storage ?? browserTextStore();
        this.recordKey = options.recordKey ?? 'notention-workspace-key';
        this.record = this.readRecord();
    }

    private readRecord(): WorkspaceKeyRecord | null {
        try {
            const raw = this.storage.getItem(this.recordKey);
            if (!raw) return null;
            const candidate = JSON.parse(raw) as WorkspaceKeyRecord;
            return candidate.version === RECORD_VERSION ? candidate : null;
        } catch {
            return null;
        }
    }

    isEnabled(): boolean {
        return this.record !== null;
    }

    isUnlocked(): boolean {
        return this.workspaceKey !== null;
    }

    subscribe(listener: (locked: boolean) => void): () => void {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    private notify(): void {
        const locked = this.isEnabled() && !this.isUnlocked();
        this.listeners.forEach(listener => listener(locked));
    }

    async create(passphrase: string): Promise<string> {
        if (this.record) throw new Error('Workspace encryption already enabled');
        if (!passphrase) throw new Error('Passphrase is required');

        const salt = randomBytes(SALT_BYTES);
        const passphraseKey = await derivePassphraseKey(passphrase, salt);
        const workspaceKey = randomBytes(WORKSPACE_KEY_BYTES);
        const recoveryKey = randomBytes(RECOVERY_KEY_BYTES);

        this.record = {
            version: RECORD_VERSION,
            salt: bytesToHex(salt),
            wrappedKey: await wrapKey(workspaceKey, passphraseKey),
            recoveryWrappedKey: await wrapKey(workspaceKey, recoveryKey),
            createdAt: new Date().toISOString(),
        };
        this.storage.setItem(this.recordKey, JSON.stringify(this.record));
        this.workspaceKey = workspaceKey;
        this.recordActivity();
        this.notify();
        return formatRecoveryKey(recoveryKey);
    }

    async unlock(passphrase: string): Promise<void> {
        if (!this.record) throw new Error('Workspace encryption is not enabled');
        const key = await this.deriveWrappingKey(passphrase);
        this.workspaceKey = null;
        try {
            this.workspaceKey = await unwrapKey(this.record.wrappedKey, key);
        } catch {
            throw new InvalidPassphraseError();
        }
        this.recordActivity();
    }

    async unlockWithRecoveryKey(recoveryKey: string): Promise<void> {
        if (!this.record) throw new Error('Workspace encryption is not enabled');
        this.workspaceKey = null;
        try {
            this.workspaceKey = await unwrapKey(this.record.recoveryWrappedKey, parseRecoveryKey(recoveryKey));
        } catch {
            throw new InvalidPassphraseError();
        }
        this.recordActivity();
    }

    async verifyPassphrase(passphrase: string): Promise<boolean> {
        if (!this.record) return false;
        try {
            await unwrapKey(this.record.wrappedKey, await this.deriveWrappingKey(passphrase));
            return true;
        } catch {
            return false;
        }
    }

    async changePassphrase(currentPassphrase: string, nextPassphrase: string): Promise<void> {
        await this.unlock(currentPassphrase);
        if (!this.record || !this.workspaceKey) throw new InvalidPassphraseError();
        const salt = randomBytes(SALT_BYTES);
        this.record = {
            ...this.record,
            salt: bytesToHex(salt),
            wrappedKey: await wrapKey(this.workspaceKey, await derivePassphraseKey(nextPassphrase, salt)),
        };
        this.storage.setItem(this.recordKey, JSON.stringify(this.record));
        this.recordActivity();
    }

    private async deriveWrappingKey(passphrase: string): Promise<Uint8Array> {
        return derivePassphraseKey(passphrase, hexToBytes(this.record!.salt));
    }

    lock(): void {
        this.workspaceKey = null;
        if (this.lockTimer) {
            clearTimeout(this.lockTimer);
            this.lockTimer = null;
        }
        this.notify();
    }

    disable(): void {
        this.record = null;
        this.workspaceKey = null;
        this.storage.removeItem(this.recordKey);
        this.notify();
    }

    setAutoLock(timeoutMs: number | null): void {
        this.autoLockMs = timeoutMs;
        this.recordActivity();
    }

    getAutoLockMs(): number | null {
        return this.autoLockMs;
    }

    recordActivity(): void {
        if (this.lockTimer) {
            clearTimeout(this.lockTimer);
            this.lockTimer = null;
        }
        if (this.autoLockMs && this.workspaceKey) {
            this.lockTimer = setTimeout(() => this.lock(), this.autoLockMs);
        }
    }

    async seal(value: unknown): Promise<SealedValue> {
        if (!this.workspaceKey) throw new StorageLockedError();
        const plaintext = new TextEncoder().encode(JSON.stringify(value));
        return {__sealed: SEALED_MARKER, ...(await encryptWithKey(plaintext, this.workspaceKey))};
    }

    async open<T>(sealed: SealedValue): Promise<T> {
        if (!this.workspaceKey) throw new StorageLockedError();
        const plaintext = await decryptWithKey(sealed, this.workspaceKey);
        return JSON.parse(new TextDecoder().decode(plaintext)) as T;
    }
}

export class EncryptedKeyValueDriver implements KeyValueDriver {
    constructor(
        private base: KeyValueDriver,
        private keyring: WorkspaceKeyring
    ) {}

    async getItem<T = unknown>(key: string): Promise<T | null> {
        const value = await this.base.getItem<unknown>(key);
        if (value === null || !isSealedValue(value)) return value as T | null;
        return this.keyring.open<T>(value);
    }

    async setItem<T = unknown>(key: string, value: T): Promise<T> {
        const sealed = await this.keyring.seal(value);
        await this.base.setItem(key, sealed);
        return value;
    }

    removeItem(key: string): Promise<void> {
        return this.base.removeItem(key);
    }

    keys(): Promise<string[]> {
        return this.base.keys();
    }
}

export interface MigrationOptions {
    backupPrefix?: string;
    now?: () => number;
}

export async function migratePlaintextToEncrypted(
    base: KeyValueDriver,
    keyring: WorkspaceKeyring,
    options: MigrationOptions = {}
): Promise<{migrated: number; backupPrefix: string}> {
    const backupPrefix = options.backupPrefix ?? `notention-encrypted-backup:${(options.now ?? Date.now)()}:`;
    const keys = await base.keys();
    const originals = new Map<string, unknown>();
    const sealed = new Map<string, SealedValue>();

    try {
        for (const key of keys) {
            const value = await base.getItem<unknown>(key);
            if (value === null || isSealedValue(value)) continue;
            originals.set(key, value);
            sealed.set(key, await keyring.seal(value));
        }

        for (const [key, value] of sealed) {
            const original = originals.get(key);
            await base.setItem(key, value);
            const readBack = await base.getItem<unknown>(key);
            if (!isSealedValue(readBack) || JSON.stringify(await keyring.open(readBack)) !== JSON.stringify(original)) {
                throw new Error(`Encrypted read-back failed for ${key}`);
            }
            await base.setItem(`${backupPrefix}${key}`, value);
        }
    } catch (error) {
        await Promise.all(
            Array.from(originals.entries()).map(([key, value]) => base.setItem(key, value))
        );
        throw error;
    }

    return {migrated: sealed.size, backupPrefix};
}

export async function removeEncryptedBackups(base: KeyValueDriver, backupPrefix: string): Promise<void> {
    const keys = await base.keys();
    await Promise.all(
        keys.filter(key => key.startsWith(backupPrefix)).map(key => base.removeItem(key))
    );
}

export async function decryptAll(base: KeyValueDriver, keyring: WorkspaceKeyring): Promise<number> {
    let decrypted = 0;
    for (const key of await base.keys()) {
        const value = await base.getItem<unknown>(key);
        if (!isSealedValue(value)) continue;
        await base.setItem(key, await keyring.open(value));
        decrypted += 1;
    }
    return decrypted;
}
