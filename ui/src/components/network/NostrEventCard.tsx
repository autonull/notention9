import React, {useMemo} from 'react';
import {nip19} from 'nostr-tools';

import {useView} from '../../hooks/useViewContext';
import type {NostrEvent, NostrProfile} from '@notention/core';
import {extractPropertiesFromTags, formatNpub} from '@notention/core';
import {ChatIcon, DocumentDuplicateIcon, MergeIcon} from '../ui/icons';
import {Avatar} from '../ui/Avatar';
import {ActionChip} from '../ui/ActionChip';
import {Chip} from '../ui/kit';
import {FeedRow} from '../patterns/FeedRow';
import {formatPropertyValues} from '../../utils/propertyDisplay';

// Extend NostrEvent to include a relevance value if available
export type ScoredNostrEvent = NostrEvent & { score?: number };

interface NostrEventCardProps {
    event: ScoredNostrEvent;
    profile: NostrProfile | undefined;
    onApplyMatch?: ((event: ScoredNostrEvent) => void) | undefined;
    onFork?: (() => void) | undefined;
}

const MAX_CHIPS = 4;

export function NostrEventCard({
                                   event,
                                   profile,
                                   onApplyMatch,
                                   onFork,
                               }: NostrEventCardProps) {
    const {setActiveView, setSelectedChatPubkey} = useView();

    const eventDate = new Date(event.created_at * 1000).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
    });
    const authorNpub = useMemo(
        () => nip19.npubEncode(event.pubkey),
        [event.pubkey]
    );

    const matchScore = event.score;
    const properties = extractPropertiesFromTags(event.tags);
    const hashtags = event.tags.filter(t => t[0] === 't').map(t => t[1]);
    const chipCount = properties.length + hashtags.length;

    const handleChat = () => {
        setSelectedChatPubkey(event.pubkey);
        setActiveView('notes');
    };

    // Icon chips ride the property-chip row (TODO50 §2.27), right-aligned;
    // ActionChip so they read as chips, not bare glyphs (§2.15
    // intent). Bare events (no chips) keep the action row below the body.
    const actions = (
        <>
            {onApplyMatch && properties.length > 0 && (
                <ActionChip
                    onClick={() => onApplyMatch(event)}
                    icon={MergeIcon}
                    aria-label="Apply match"
                    tooltip="Apply these details to your note"
                    size="xs"
                />
            )}
            {onFork && (
                <ActionChip
                    onClick={onFork}
                    icon={DocumentDuplicateIcon}
                    aria-label="Save"
                    tooltip="Save a copy to your notes"
                    size="xs"
                />
            )}
            <ActionChip
                onClick={handleChat}
                icon={ChatIcon}
                aria-label="Chat"
                tooltip="Chat"
                size="xs"
            />
        </>
    );

    return (
        <FeedRow
            leading={<Avatar src={profile?.picture} pubkey={event.pubkey} size="sm"/>}
            title={profile?.name || formatNpub(authorNpub)}
            meta={
                <>
                    {matchScore !== undefined && (
                        <Chip tone={matchScore > 80 ? 'success' : matchScore > 50 ? 'warning' : 'neutral'} size="xs">
                            {Math.round(matchScore)}%
                        </Chip>
                    )}
                    <span title={eventDate}>{eventDate}</span>
                </>
            }
            body={<span className="line-clamp-6">{event.content}</span>}
            chips={
                chipCount > 0 ? (
                    <>
                        {properties.slice(0, MAX_CHIPS).map(prop => (
                            <Chip key={prop.key} size="xs">
                                <span className="text-[var(--app-text-secondary)]">{prop.key}</span>
                                <span className="text-[var(--app-faint)]">{prop.operator === 'is' ? '=' : prop.operator}</span>
                                <span className="max-w-40 truncate text-[var(--app-muted)]" title={prop.values.join(', ')}>{formatPropertyValues(prop.values)}</span>
                            </Chip>
                        ))}
                        {hashtags.slice(0, Math.max(0, MAX_CHIPS - properties.length)).map(tag => (
                            <Chip key={tag} size="xs">#{tag}</Chip>
                        ))}
                        {chipCount > MAX_CHIPS && <span className="text-ui-xs text-[var(--app-faint)]">+{chipCount - MAX_CHIPS}</span>}
                        <span className="ml-auto flex items-center gap-1">{actions}</span>
                    </>
                ) : undefined
            }
            actions={chipCount > 0 ? undefined : actions}
        />
    );
}
