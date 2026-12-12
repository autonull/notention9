/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { addContact } from '../../services/NostrService';
import { queryEvents } from '@notention/core';

vi.mock('@notention/core', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...(actual as any),
        queryEvents: vi.fn(),
        Logger: {
            getInstance: () => ({
                error: vi.fn(),
                warn: vi.fn(),
                info: vi.fn(),
            })
        }
    };
});

const PRIVKEY = 'a'.repeat(64);
const CONTACT = 'b'.repeat(64);
const RELAYS = ['ws://localhost:7000'];

describe('addContact', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('rejects without an identity', async () => {
        await expect(addContact({ privkey: null, pubkey: null, relays: RELAYS }, CONTACT))
            .rejects.toThrow('No identity configured');
    });

    it('rejects when the caller could not derive a pubkey from the privkey', async () => {
        await expect(addContact({ privkey: 'zz'.repeat(32), pubkey: null, relays: RELAYS }, CONTACT))
            .rejects.toThrow('No identity configured');
    });

    it('is a no-op when the contact is already in the kind-3 event', async () => {
        vi.mocked(queryEvents).mockResolvedValue([{ tags: [['p', CONTACT]], content: '' }] as any);
        await addContact({ privkey: PRIVKEY, pubkey: 'c'.repeat(64), relays: RELAYS }, CONTACT);
        expect(queryEvents).toHaveBeenCalledTimes(1);
    });
});
