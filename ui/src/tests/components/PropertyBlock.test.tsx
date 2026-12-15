import {describe, expect, it, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import {PropertyBlock} from '../../components/properties/PropertyBlock';
import type {PropertyWithCalibration} from '@notention/core/extraction';

const property: PropertyWithCalibration = {
    key: 'skill',
    operator: 'is',
    values: ['React'],
    sourceSpan: [0, 5],
};

describe('PropertyBlock icon-only actions (TODO50 §2.20)', () => {
    it('carry an accessible name matching their title, with no visible text', () => {
        render(<PropertyBlock property={property} onUpdate={vi.fn()} onDelete={vi.fn()} ontology={[]}/>);

        for (const name of ['Focus source text', 'Accept property', 'Correct property', 'Reject property', 'Delete property']) {
            const button = screen.getByRole('button', {name});
            expect(button).toHaveAttribute('title', name);
            expect(button.textContent).toBe('');
        }
    });
});
