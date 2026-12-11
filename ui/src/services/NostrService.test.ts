/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { nostrService } from './NostrService';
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

describe('NostrService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        nostrService.setIdentity(null);
        nostrService.setRelays(['ws://localhost:7000']);
    });

    it('rejects addContact without an identity', async () => {
        await expect(nostrService.addContact(CONTACT)).rejects.toThrow('No identity configured');
    });

    it('rejects addContact after an invalid privkey (pubkey never derived)', async () => {
        nostrService.setIdentity('zz'.repeat(32));
        await expect(nostrService.addContact(CONTACT)).rejects.toThrow('No identity configured');
    });

    it('addContact is a no-op when the contact is already in the kind-3 event', async () => {
        nostrService.setIdentity(PRIVKEY);
        vi.mocked(queryEvents).mockResolvedValue([{ tags: [['p', CONTACT]], content: '' }] as any);
        await nostrService.addContact(CONTACT);
        expect(queryEvents).toHaveBeenCalledTimes(1);
    });
});
