import React from 'react';
import {useDictation} from '../../hooks/useDictation';
import {MicrophoneIcon} from './icons';
import {Tooltip} from './Overlay';

interface DictateButtonProps {
    onText: (text: string) => void;
    testId?: string;
    className?: string;
}

/**
 * Dictation toggle (Renders nothing where the
 * browser has no speech recognition — never a stub affordance.
 * Resting state is a secondary chip (like the other
 * editor-header tools; in the first-note capture field it reads as
 * an inset chip button.
 */
export function DictateButton({onText, testId = 'dictation-toggle', className = ''}: DictateButtonProps) {
    const {supported, listening, toggle} = useDictation(onText);
    if (!supported) return null;
    return (
        <Tooltip content={listening ? 'Stop dictation' : 'Dictate'} position="top">
        <button
            type="button"
            data-testid={testId}
            onClick={toggle}
            aria-pressed={listening}
            aria-label={listening ? 'Stop dictation' : 'Dictate'}
            className={[
                'inline-flex shrink-0 items-center justify-center rounded-md transition-colors',
                listening
                    ? 'border border-[var(--app-line-strong)] bg-[var(--app-hover)] text-[var(--app-accent-text)]'
                    : 'border border-[var(--app-line)] bg-[var(--app-raised)] text-[var(--app-muted)] hover:border-[var(--app-line-strong)] hover:bg-[var(--app-hover)] hover:text-[var(--app-text)]',
                className,
            ].filter(Boolean).join(' ')}
        >
            <MicrophoneIcon className="h-4 w-4"/>
        </button>
        </Tooltip>
    );
}
