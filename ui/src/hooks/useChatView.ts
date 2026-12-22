import {useEffect, useMemo, useState} from 'react';
import {getPublicKey} from 'nostr-tools';
import type {Contact} from '@notention/core/network/nostr';
import {hexToBytes} from '@notention/core/network/nostr';
import {useSettings} from './useSettingsContext';
import {useView} from './useViewContext';
import {useChat} from './useChat';

export function useChatView() {
    const {settings} = useSettings();
    const {selectedChatPubkey, setSelectedChatPubkey} = useView();

    const privkey = settings.nostr.privkey ?? null;
    const pubkey = useMemo(
        () => (privkey ? getPublicKey(hexToBytes(privkey)) : null),
        [privkey]
    );

    // Sync selected contact with ViewContext
    const [localSelectedContact, setLocalSelectedContact] = useState<Contact | null>(null);

    useEffect(() => {
        if (selectedChatPubkey) {
            setLocalSelectedContact({pubkey: selectedChatPubkey});
        } else {
            setLocalSelectedContact(null);
        }
    }, [selectedChatPubkey]);

    const handleSelectContact = (contact: Contact | null) => {
        setSelectedChatPubkey(contact ? contact.pubkey : null);
    };

    const {
        contacts,
        contactProfiles,
        addContact,
        messages,
        isLoading,
        addMessage
    } = useChat({privkey, pubkey, selectedContact: localSelectedContact});

    return {
        privkey,
        pubkey,
        localSelectedContact,
        contacts,
        contactProfiles,
        addContact,
        messages,
        isLoading,
        addMessage,
        handleSelectContact
    };
};
