import React from 'react';
import {describe, expect, it, vi, afterEach} from 'vitest';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {DictateButton} from '../../components/ui/DictateButton';
import {FakeRecognition, installFakeSpeechRecognition, uninstallFakeSpeechRecognition} from '../../../test/support/fakeSpeechRecognition';

afterEach(() => {
    uninstallFakeSpeechRecognition();
});

describe('DictateButton (TODO50 §2.0 slice 3)', () => {
    it('renders nothing where speech recognition is unsupported', () => {
        render(<DictateButton onText={vi.fn()}/>);
        expect(screen.queryByTestId('dictation-toggle')).toBeNull();
    });

    it('dictates final transcripts only, and toggles listening off', () => {
        installFakeSpeechRecognition();
        const onText = vi.fn();
        render(<DictateButton onText={onText}/>);
        const toggle = screen.getByTestId('dictation-toggle');
        expect(toggle.getAttribute('aria-pressed')).toBe('false');
        expect(toggle.getAttribute('aria-label')).toBe('Dictate');

        fireEvent.click(toggle);
        const recognizer = FakeRecognition.instances[0]!;
        expect(recognizer.start).toHaveBeenCalledTimes(1);
        expect(recognizer.continuous).toBe(true);
        expect(recognizer.interimResults).toBe(true);
        expect(toggle.getAttribute('aria-pressed')).toBe('true');

        act(() => recognizer.emit('buy oat', false));
        expect(onText).not.toHaveBeenCalled();
        act(() => recognizer.emit('buy oat milk'));
        expect(onText).toHaveBeenLastCalledWith('buy oat milk');

        fireEvent.click(toggle);
        expect(recognizer.stop).toHaveBeenCalledTimes(1);
        expect(toggle.getAttribute('aria-pressed')).toBe('false');
        expect(toggle.getAttribute('aria-label')).toBe('Dictate');
    });

    it('clears listening on recognizer error', () => {
        installFakeSpeechRecognition();
        render(<DictateButton onText={vi.fn()}/>);
        const toggle = screen.getByTestId('dictation-toggle');
        fireEvent.click(toggle);
        expect(toggle.getAttribute('aria-pressed')).toBe('true');

        act(() => FakeRecognition.instances[0]!.onerror?.({error: 'not-allowed'}));
        expect(toggle.getAttribute('aria-pressed')).toBe('false');
    });

    it('aborts the recognizer on unmount', () => {
        installFakeSpeechRecognition();
        const {unmount} = render(<DictateButton onText={vi.fn()}/>);
        fireEvent.click(screen.getByTestId('dictation-toggle'));
        unmount();
        expect(FakeRecognition.instances[0]!.abort).toHaveBeenCalledTimes(1);
    });
});
