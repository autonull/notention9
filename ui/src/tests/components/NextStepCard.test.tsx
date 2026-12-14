import {describe, expect, it, vi} from 'vitest';
import {render, fireEvent} from '@testing-library/react';
import {NextStepCard} from '../../components/next-steps/NextStepCard';
import type {NextStep} from '../../hooks/useNextSteps';

const step: NextStep = {
    id: 'step-1',
    title: 'Widen location',
    evidence: 'Location "Berlin" only',
    why: 'Offers outside Berlin were excluded by the location match.',
    source: 'on-device',
    state: 'active',
    actionLabel: 'Widen',
};

describe('NextStepCard Explain disclosure (TODO50 §2.4)', () => {
    it('uses an icon-only Explain button, no "Why" text', () => {
        const {getByRole, queryByText} = render(<NextStepCard step={step} onApply={vi.fn()}/>);
        const toggle = getByRole('button', {name: 'Explain'});

        expect(toggle).toHaveAttribute('aria-label', 'Explain');
        expect(toggle).toHaveAttribute('aria-expanded', 'false');
        expect(toggle).toHaveTextContent('');
        expect(queryByText('Why this step?')).not.toBeInTheDocument();
        expect(queryByText(step.why!)).not.toBeInTheDocument();

        fireEvent.click(toggle);
        expect(toggle).toHaveAttribute('aria-expanded', 'true');
        expect(queryByText(step.why!)).toBeInTheDocument();
    });
});
