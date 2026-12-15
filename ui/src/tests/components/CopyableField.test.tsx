import {describe, expect, it, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import {CopyableField} from '../../components/ui/CopyableField';

vi.mock('../../hooks/useToast', () => ({
    useToast: () => ({addToast: vi.fn()}),
}));

describe('CopyableField copy action (TODO50 §2.20)', () => {
    it('is icon-only with an accessible name matching its title', () => {
        render(<CopyableField label="API key" value="secret"/>);

        const button = screen.getByRole('button', {name: 'Copy to clipboard'});
        expect(button).toHaveAttribute('title', 'Copy to clipboard');
        expect(button.textContent).toBe('');
    });
});
