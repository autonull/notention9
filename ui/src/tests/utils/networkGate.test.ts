import {describe, expect, it} from 'vitest';
import {createNote, createShareRequest, NetworkGate} from '@notention/core';

const grant = (scope: string) => ({
    key: 'permission',
    operator: 'grant',
    values: ['network:transmit', scope],
});

describe('NetworkGate', () => {
    const gate = new NetworkGate();

    it('does not let network:fetch authorize a private share', () => {
        const note = createNote({
            title: 'Private Note',
            privacy: 'private',
            properties: [{key: 'permission', operator: 'grant', values: ['network:fetch', '*']}],
        });
        const request = createShareRequest(note, {audience: 'recipient', transport: 'nostr', recipient: 'alice'});

        const decision = gate.decideShare(note, request);

        expect(decision.allowed).toBe(false);
        expect(decision.reason).toContain('network:transmit');
    });

    it('lets network:transmit authorize only the matching recipient scope', () => {
        const note = createNote({
            title: 'Private Note',
            privacy: 'private',
            properties: [grant('nostr:alice')],
        });
        const alice = createShareRequest(note, {audience: 'recipient', transport: 'nostr', recipient: 'alice'});
        const bob = createShareRequest(note, {audience: 'recipient', transport: 'nostr', recipient: 'bob'});

        expect(gate.decideShare(note, alice).allowed).toBe(true);
        expect(gate.decideShare(note, bob).allowed).toBe(false);
    });

    it('leaves note privacy unchanged when a share is denied', () => {
        const note = createNote({title: 'Private Note', privacy: 'private'});
        const request = createShareRequest(note, {audience: 'network', transport: 'nostr'});

        const decision = gate.decideShare(note, request);

        expect(decision.allowed).toBe(false);
        expect(note.privacy).toBe('private');
    });

    it('requires an explicit public audience instead of promoting a private note', () => {
        const note = createNote({title: 'Private Note', privacy: 'private'});
        const request = createShareRequest(note, {audience: 'public', transport: 'nostr'});

        const decision = gate.decideShare(note, request);

        expect(decision.allowed).toBe(true);
        expect(decision.requiresConfirmation).toBe(true);
        expect(decision.disclosure.envelope).toBe('public');
        expect(note.privacy).toBe('private');
    });

    it('keeps the body and values out of a sealed disclosure preview', () => {
        const note = createNote({
            title: 'Private Note',
            content: 'secret body',
            privacy: 'private',
            properties: [{key: 'budget', operator: 'is', values: ['500']}, grant('nostr:alice')],
        });
        const request = createShareRequest(note, {audience: 'recipient', transport: 'nostr', recipient: 'alice'});

        const decision = gate.decideShare(note, request);

        expect(decision.disclosure.body).toBeNull();
        expect(decision.disclosure.fields.every(field => field.values.length === 0)).toBe(true);
        expect(JSON.stringify(decision.disclosure)).not.toContain('secret body');
        expect(JSON.stringify(decision.disclosure)).not.toContain('500');
    });
});
