import {describe, it, expect, vi, beforeEach} from 'vitest';
import {render, screen, fireEvent, waitFor} from '@testing-library/react';
import {DescribeItComposer} from '../../components/editor/DescribeItComposer';
import {SettingsProvider} from '../../components/contexts/SettingsContext';
import {ToastProvider} from '../../components/contexts/ToastProvider';
import {AccessibilityProvider} from '../../hooks/useAccessibility';
import type {OntologyNode, Property} from '@notention/core';
import {DEFAULT_ONTOLOGY} from '@notention/core';

describe('Natural Language Capture End-to-End (P1)', () => {
    const ontology = DEFAULT_ONTOLOGY;

    const mockProps: Property[] = [
        {key: 'role', operator: 'is', values: ['developer']},
        {key: 'skills', operator: 'contains', values: ['react', 'typescript']},
    ];

    const renderComposer = (props: Partial<React.ComponentProps<typeof DescribeItComposer>> = {}) =>
        render(
            <SettingsProvider>
                <ToastProvider>
                    <AccessibilityProvider>
                        <DescribeItComposer
                            isOpen={true}
                            onClose={vi.fn()}
                            onApply={vi.fn()}
                            ontology={ontology}
                            {...props}
                        />
                    </AccessibilityProvider>
                </ToastProvider>
            </SettingsProvider>
        );

    describe('DescribeItComposer', () => {
        beforeEach(() => window.history.replaceState({}, '', '/'));

        it('contextual-hint variant renders ontology hint chips that insert text', () => {
            window.history.replaceState({}, '', '/?variant.surface.describeitcomposer=contextual-hint');
            renderComposer();

            expect(screen.getByTestId('describe-it-contextual-hint')).toBeInTheDocument();
            expect(document.querySelector('[data-uisg-variant="contextual-hint"]')).not.toBeNull();
            fireEvent.click(screen.getByRole('button', {name: ontology[0]!.label}));
            expect(screen.getByTestId('describe-it-input')).toHaveValue(`${ontology[0]!.label}: `);
        });

        it('static-hint variant keeps the static empty-state hint', () => {
            window.history.replaceState({}, '', '/?variant.surface.describeitcomposer=static-hint');
            renderComposer();

            expect(screen.queryByTestId('describe-it-contextual-hint')).not.toBeInTheDocument();
            expect(screen.getByText(/No suggestions yet/)).toBeInTheDocument();
        });

        it('renders without crashing', () => {
            renderComposer();

            expect(screen.getByTestId('describe-it-input')).toBeInTheDocument();
            expect(screen.getByTestId('describe-it-suggest')).toBeInTheDocument();
        });

        it('shows source label', () => {
            renderComposer();

            expect(screen.getByTestId('describe-it-source')).toHaveTextContent(/no model configured/i);
        });

        it('enables suggest button when text entered', () => {
            renderComposer();

            const suggestButton = screen.getByTestId('describe-it-suggest');
            expect(suggestButton).toBeDisabled();

            fireEvent.change(screen.getByTestId('describe-it-input'), {
                target: {value: 'I need a React developer'}
            });

            expect(suggestButton).not.toBeDisabled();
        });

        it('shows suggestions after suggest', async () => {
            renderComposer();

            fireEvent.change(screen.getByTestId('describe-it-input'), {
                target: {value: 'I need a React developer'}
            });

            fireEvent.click(screen.getByTestId('describe-it-suggest'));

            await waitFor(() => {
                expect(screen.getAllByTestId('describe-it-suggestion').length).toBeGreaterThan(0);
            });
        });

        it('accepts and rejects suggestions', async () => {
            const onApply = vi.fn();
            
            renderComposer({onApply});

            fireEvent.change(screen.getByTestId('describe-it-input'), {
                target: {value: 'I need a React developer'}
            });

            fireEvent.click(screen.getByTestId('describe-it-suggest'));

            await waitFor(() => {
                expect(screen.getAllByTestId('describe-it-suggestion').length).toBeGreaterThan(0);
            });

            // Accept the first suggestion
            const acceptBtn = screen.getAllByTestId('describe-it-accept')[0];
            if (!acceptBtn) throw new Error('accept button not found');
            fireEvent.click(acceptBtn);

            // Apply accepted
            fireEvent.click(screen.getByTestId('describe-it-apply'));

            expect(onApply).toHaveBeenCalledWith(
                expect.arrayContaining([
                    expect.objectContaining({
                        key: expect.any(String),
                        operator: expect.any(String),
                        values: expect.any(Array),
                        role: expect.stringMatching(/fact|constraint/),
                        confidence: expect.any(Number),
                        provenance: 'deterministic',
                    })
                ])
            );
        });

        it('rejects suggestions', async () => {
            renderComposer();

            fireEvent.change(screen.getByTestId('describe-it-input'), {
                target: {value: 'I need a React developer'}
            });

            fireEvent.click(screen.getByTestId('describe-it-suggest'));

            await waitFor(() => {
                expect(screen.getAllByTestId('describe-it-suggestion').length).toBeGreaterThan(0);
            });

            // Reject the first suggestion
            const before = screen.getAllByTestId('describe-it-suggestion').length;
            const rejectBtn = screen.getAllByTestId('describe-it-reject')[0];
            if (!rejectBtn) throw new Error('reject button not found');
            fireEvent.click(rejectBtn);

            await waitFor(() => {
                expect(screen.queryAllByTestId('describe-it-suggestion')).toHaveLength(before - 1);
            });
        });

        it('closes on cancel', () => {
            const onClose = vi.fn();
            
            renderComposer({onClose});

            fireEvent.click(screen.getByText('Cancel'));
            expect(onClose).toHaveBeenCalled();
        });
    });

});
