import {describe, it, expect} from 'vitest';
import {
    EncryptedKeyValueDriver,
    InvalidPassphraseError,
    WorkspaceKeyring,
    isSealedValue,
    migratePlaintextToEncrypted,
    parseRecoveryKey,
} from './workspaceEncryption.js';
import type {KeyValueDriver, TextStore} from './workspaceEncryption.js';

function createTextStore(): TextStore {
    const values = new Map<string, string>();
    return {
        getItem: key => values.get(key) ?? null,
        setItem: (key, value) => {
            values.set(key, value);
        },
        removeItem: key => {
            values.delete(key);
        },
    };
}

function createDriver(initial: Record<string, unknown> = {}): KeyValueDriver & {dump(): Record<string, unknown>} {
    const values = new Map(Object.entries(initial));
    return {
        async getItem<T>(key: string): Promise<T | null> {
            return (values.get(key) as T | undefined) ?? null;
        },
        async setItem<T>(key: string, value: T): Promise<T> {
            values.set(key, value);
            return value;
        },
        async removeItem(key: string): Promise<void> {
            values.delete(key);
        },
        async keys(): Promise<string[]> {
            return Array.from(values.keys());
        },
        dump(): Record<string, unknown> {
            return Object.fromEntries(values);
        },
    };
}

const note = {id: 'n1', title: 'Secret title', content: 'Secret body'};

describe('WorkspaceKeyring', () => {
    it('persists only wrapped keys and a salt', async () => {
        const text = createTextStore();
        const keyring = new WorkspaceKeyring({storage: text});

        await keyring.create('correct horse battery staple');

        const record = text.getItem('notention-workspace-key')!;
        expect(record).not.toContain('correct horse battery staple');
        expect(record).not.toContain('Secret');
        expect(JSON.parse(record).wrappedKey.ciphertext).toBeTruthy();
        expect(JSON.parse(record).recoveryWrappedKey.ciphertext).toBeTruthy();
    });

    it('rejects a wrong passphrase and stays locked', async () => {
        const keyring = new WorkspaceKeyring({storage: createTextStore()});
        await keyring.create('right');
        keyring.lock();

        await expect(keyring.unlock('wrong')).rejects.toBeInstanceOf(InvalidPassphraseError);
        expect(keyring.isUnlocked()).toBe(false);
    });

    it('unlocks with the recovery key', async () => {
        const keyring = new WorkspaceKeyring({storage: createTextStore()});
        const recoveryKey = await keyring.create('right');
        const sealed = await keyring.seal(note);
        keyring.lock();

        await keyring.unlockWithRecoveryKey(recoveryKey);

        await expect(keyring.open(sealed)).resolves.toEqual(note);
    });

    it('rejects a malformed recovery key', async () => {
        const keyring = new WorkspaceKeyring({storage: createTextStore()});
        await keyring.create('right');
        keyring.lock();

        await expect(keyring.unlockWithRecoveryKey('not-a-key')).rejects.toBeInstanceOf(InvalidPassphraseError);
    });
});

describe('EncryptedKeyValueDriver', () => {
    it('writes ciphertext and hides title and body from a storage dump', async () => {
        const base = createDriver();
        const keyring = new WorkspaceKeyring({storage: createTextStore()});
        await keyring.create('passphrase');
        const storage = new EncryptedKeyValueDriver(base, keyring);

        await storage.setItem('notention-notes', [note]);

        const dump = JSON.stringify(base.dump());
        expect(dump).not.toContain('Secret title');
        expect(dump).not.toContain('Secret body');
        expect(isSealedValue(base.dump()['notention-notes'])).toBe(true);
        await expect(storage.getItem('notention-notes')).resolves.toEqual([note]);
    });

    it('refuses to write while locked', async () => {
        const keyring = new WorkspaceKeyring({storage: createTextStore()});
        await keyring.create('passphrase');
        keyring.lock();
        const storage = new EncryptedKeyValueDriver(createDriver(), keyring);

        await expect(storage.setItem('notes', [note])).rejects.toThrow('locked');
    });
});

describe('migratePlaintextToEncrypted', () => {
    it('encrypts plaintext, verifies it, and keeps an encrypted backup', async () => {
        const base = createDriver({'notention-notes': [note], settings: {theme: 'dark'}});
        const keyring = new WorkspaceKeyring({storage: createTextStore()});
        await keyring.create('passphrase');

        const result = await migratePlaintextToEncrypted(base, keyring, {now: () => 42});

        expect(result.migrated).toBe(2);
        expect(JSON.stringify(base.dump())).not.toContain('Secret title');
        expect(isSealedValue(base.dump()[`${result.backupPrefix}notention-notes`])).toBe(true);
        await expect(new EncryptedKeyValueDriver(base, keyring).getItem('notention-notes')).resolves.toEqual([note]);
    });

    it('restores legacy plaintext when a write fails', async () => {
        const inner = createDriver({'notention-notes': [note]});
        let writes = 0;
        const failing: KeyValueDriver = {
            ...inner,
            async setItem<T>(key: string, value: T): Promise<T> {
                writes += 1;
                if (writes === 2) throw new Error('disk full');
                return inner.setItem(key, value);
            },
        };
        const keyring = new WorkspaceKeyring({storage: createTextStore()});
        await keyring.create('passphrase');

        await expect(migratePlaintextToEncrypted(failing, keyring)).rejects.toThrow('disk full');
        expect(inner.dump()['notention-notes']).toEqual([note]);
    });
});

describe('parseRecoveryKey', () => {
    it('accepts formatted hex and rejects short input', () => {
        const key = '00112233-44556677-8899AABB-CCDDEEFF-00112233-44556677-8899AABB-CCDDEEFF';
        expect(parseRecoveryKey(key)).toHaveLength(32);
        expect(() => parseRecoveryKey('0011')).toThrow(InvalidPassphraseError);
    });
});
