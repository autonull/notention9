import {useCallback, useState} from 'react';
import {finalizeEvent} from 'nostr-tools';
import {useSettings} from './useSettingsContext.js';
import type {Note} from '@notention/core/notes';
import type {ShareAudience} from '@notention/core/network/nostr';
import {DEFAULT_RELAYS, NetworkError, ValidationError, createShareRequest, hexToBytes, networkRegistry, pool} from '@notention/core/network/nostr';
import {getTextFromHtml} from '../utils/html.js';
import {createScopedLogger} from './logging.js';

const log = createScopedLogger('usePublish');

export function usePublish() {
    const {settings} = useSettings() as { settings: any };
    const [isPublishing, setIsPublishing] = useState(false);

    const relays = settings.nostr?.relays || DEFAULT_RELAYS;

    const publishNote = useCallback(async (note: Note, audience: ShareAudience = note.privacy === 'public' ? 'public' : 'recipient', options?: {confirmed?: boolean}) => {
        setIsPublishing(true);

        try {
            const content = getTextFromHtml(note.content);
            const noteToPublish = {...note, content: `${note.title}\n\n${content}`};
            const request = createShareRequest(noteToPublish, {
                audience,
                transport: '*',
                purpose: 'Publish note',
                confirmed: options?.confirmed,
            });

            if (networkRegistry.getActiveProviders().length === 0) {
                throw new NetworkError('No active network providers for publishing.').withFix({
                    description: 'Enable a network provider to publish',
                    steps: [
                        'Open Settings → Network',
                        'Enable Nostr or Meshtastic',
                        'Retry publishing',
                    ],
                    autoFixable: false,
                });
            }

            const receipts = await networkRegistry.publish(noteToPublish, request);
            return receipts.find(receipt => receipt.eventId)?.eventId;
        } catch (error) {
            log.error('Failed to publish note', error as Error);
            throw error;
        } finally {
            setIsPublishing(false);
        }
    }, [settings.nostr, settings.meshtastic, relays]);

    const publishProfile = useCallback(async (metadata: { name: string; about: string; picture: string }) => {
        if (!settings.nostr?.privkey) {
            throw new ValidationError('No private key found.').withFix({
                description: 'Add a Nostr private key',
                steps: ['Open Settings → Nostr Keys', 'Generate or import a key', 'Retry publishing'],
                autoFixable: false,
            });
        }

        setIsPublishing(true);
        try {
            const privkeyBytes = hexToBytes(settings.nostr.privkey);
            const created_at = Math.floor(Date.now() / 1000);

            const eventTemplate = {
                kind: 0,
                created_at,
                tags: [],
                content: JSON.stringify(metadata)
            };

            const signedEvent = finalizeEvent(eventTemplate, privkeyBytes);
            const pubs = pool.publish(relays, signedEvent);
            await Promise.any(pubs);

        } catch (error) {
            log.error('Failed to publish profile', error as Error);
            throw error;
        } finally {
            setIsPublishing(false);
        }
    }, [settings.nostr?.privkey, relays]);

    return {publishNote, publishProfile, isPublishing};
};
