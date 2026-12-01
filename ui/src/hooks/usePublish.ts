import {useCallback, useState} from 'react';
import {finalizeEvent} from 'nostr-tools';
import {useSettings} from './useSettingsContext.js';
import type {Note, ShareAudience} from '@notention/core';
import {DEFAULT_RELAYS, NetworkError, ValidationError, hexToBytes, pool, publishNoteToNostr, networkRegistry} from '@notention/core';
import {getTextFromHtml} from '../utils/html.js';
import {createScopedLogger} from './logging.js';

const log = createScopedLogger('usePublish');

export function usePublish() {
    const {settings} = useSettings() as { settings: any };
    const [isPublishing, setIsPublishing] = useState(false);

    const relays = settings.nostr?.relays || DEFAULT_RELAYS;

    const publishNote = useCallback(async (note: Note, audience: ShareAudience = note.privacy === 'public' ? 'public' : 'recipient') => {
        setIsPublishing(true);

        try {
            const content = getTextFromHtml(note.content);
            const formattedContent = `${note.title}\n\n${content}`;

            const noteToPublish = {
                ...note,
                content: formattedContent
            };

            const providers = networkRegistry.getActiveProviders();
            const publishTasks = providers.map(p => p.sendNote(noteToPublish, settings.ontology, audience));

            if (publishTasks.length === 0) {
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

            const eventIds = await Promise.all(publishTasks);

            return eventIds.find(Boolean);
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
