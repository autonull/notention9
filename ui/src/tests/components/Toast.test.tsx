import React from 'react';
import {fireEvent, render, screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import {Toast} from '../../components/ui/Toast';

describe('Toast', () => {
    it('runs a named action and dismisses the toast', () => {
        const viewResponse = vi.fn();
        const onClose = vi.fn();
        render(
            <Toast
                id="response-toast"
                message="Response saved."
                persistent
                actions={[
                    {label: 'View response', onClick: viewResponse},
                    {label: 'Undo', onClick: vi.fn()},
                ]}
                onClose={onClose}
            />
        );

        fireEvent.click(screen.getByRole('button', {name: 'View response'}));

        expect(viewResponse).toHaveBeenCalledOnce();
        expect(onClose).toHaveBeenCalledWith('response-toast');
    });

    it('keeps the single-action API', () => {
        const undo = vi.fn();
        const onClose = vi.fn();
        render(
            <Toast
                id="legacy-toast"
                message="Response saved."
                persistent
                action={{label: 'Undo', onClick: undo}}
                onClose={onClose}
            />
        );

        fireEvent.click(screen.getByRole('button', {name: 'Undo'}));

        expect(undo).toHaveBeenCalledOnce();
        expect(onClose).toHaveBeenCalledWith('legacy-toast');
    });
});
