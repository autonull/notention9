import React from 'react';
import {describe, expect, it, vi, beforeEach} from 'vitest';
import {render, screen, fireEvent} from '@testing-library/react';
import {PropertyChip} from '../../components/editor/PropertyChip';
import {renderWithProviders} from '../utils/testProviders';

// Mock @tiptap/react NodeViewWrapper
vi.mock('@tiptap/react', () => ({
    NodeViewWrapper: ({children, ...props}: any) => (
        <span {...props} data-testid="node-view-wrapper">{children}</span>
    ),
}));

// Mock eventBus
vi.mock('../../utils/eventBus', () => {
    const emitMock = vi.fn<(eventName: string, detail: unknown) => void>();
    return {
        eventBus: {
            emit: emitMock,
        },
    } as any;
});

// Mock icons
vi.mock('../../components/ui/icons', () => ({
    ExclamationTriangleIcon: ({className}: any) => <svg data-testid="exclamation-triangle-icon" className={className} />,
    TagIcon: ({className}: any) => <svg data-testid="tag-icon" className={className} />,
}));

// Mock iconMap
vi.mock('../../components/layout/iconMap', () => ({
    ICON_MAP: {},
}));

// Mock validateAttributeValue and other needed exports
vi.mock('@notention/core', async (importOriginal) => {
    const actual = await importOriginal() as any;
    return {
        ...actual,
        validateAttributeValue: vi.fn(() => ({isValid: true, message: ''})),
    };
});

// Mock isCustomEnumValue
vi.mock('../../utils/propertyValidation', () => ({
    isCustomEnumValue: vi.fn(() => false),
}));

// Mock formatPropertyValue
vi.mock('../../utils/propertyDisplay', () => ({
    formatPropertyValue: vi.fn((v: string) => v),
}));

describe('PropertyChip', () => {
    let eventBus: any;
    let validateAttributeValue: ReturnType<typeof vi.fn>;
    let isCustomEnumValue: ReturnType<typeof vi.fn>;
    let formatPropertyValue: ReturnType<typeof vi.fn>;

    beforeEach(async () => {
        vi.clearAllMocks();
        // Re-import mocked modules after vi.clearAllMocks
        const eventBusModule = await import('../../utils/eventBus');
        eventBus = eventBusModule.eventBus;
        
        const coreModule = await import('@notention/core');
        validateAttributeValue = coreModule.validateAttributeValue as any;
        
        const validationModule = await import('../../utils/propertyValidation');
        isCustomEnumValue = validationModule.isCustomEnumValue as any;
        
        const displayModule = await import('../../utils/propertyDisplay');
        formatPropertyValue = displayModule.formatPropertyValue as any;
        
        // Reset mock implementations
        validateAttributeValue.mockReturnValue({isValid: true, message: ''});
        isCustomEnumValue.mockReturnValue(false);
        formatPropertyValue.mockImplementation((v: string) => v);
    });

    const createNode = (attrs: Partial<{
        name: string;
        operator: string;
        value: string;
        icon: string | undefined;
        propertyId: string | null;
    }> = {}) => {
        const result: {name: string; operator: string; value: string; icon?: string; propertyId: string | null} = {
            name: attrs.name ?? 'budget',
            operator: attrs.operator ?? 'is',
            value: attrs.value ?? '900',
            propertyId: attrs.propertyId ?? 'prop-1',
        };
        if (attrs.icon !== undefined) {
            result.icon = attrs.icon;
        }
        return {attrs: result};
    };

    it('renders property name, operator, and value', () => {
        renderWithProviders(<PropertyChip node={createNode()} />);
        expect(screen.getByText('budget')).toBeInTheDocument();
        expect(screen.getByText('=')).toBeInTheDocument();
        expect(screen.getByText('900')).toBeInTheDocument();
    });

    it('renders default TagIcon when no icon in definition or attrs', () => {
        renderWithProviders(<PropertyChip node={createNode()} />);
        expect(screen.getByTestId('tag-icon')).toBeInTheDocument();
    });

    it('applies default styling for valid property', () => {
        renderWithProviders(<PropertyChip node={createNode()} />);
        const chip = screen.getByTestId('node-view-wrapper');
        expect(chip).toHaveClass('border-[var(--app-line)]');
        expect(chip).toHaveClass('bg-[var(--app-raised)]');
        expect(chip).toHaveClass('text-[var(--app-muted)]');
    });

    it('applies error styling for invalid property', () => {
        validateAttributeValue.mockReturnValue({isValid: false, message: 'Invalid value'});

        renderWithProviders(<PropertyChip node={createNode({value: 'invalid'})} />);
        const chip = screen.getByTestId('node-view-wrapper');
        expect(chip).toHaveClass('border-[var(--color-error)]/30');
        expect(chip).toHaveClass('bg-[var(--color-error-bg)]');
    });

    it('applies warning styling for custom enum value', () => {
        isCustomEnumValue.mockReturnValue(true);

        renderWithProviders(<PropertyChip node={createNode()} />);
        const chip = screen.getByTestId('node-view-wrapper');
        expect(chip).toHaveClass('border-[var(--color-warning)]/30');
        expect(chip).toHaveClass('bg-[var(--color-warning-bg)]');
    });

    it('shows ExclamationTriangleIcon for invalid property', () => {
        validateAttributeValue.mockReturnValue({isValid: false, message: 'Invalid value'});

        renderWithProviders(<PropertyChip node={createNode({value: 'invalid'})} />);
        expect(screen.getByTestId('exclamation-triangle-icon')).toBeInTheDocument();
    });

    it('emits eventBus event on click', () => {
        renderWithProviders(<PropertyChip node={createNode()} />);
        fireEvent.click(screen.getByTestId('node-view-wrapper'));
        expect(eventBus.emit).toHaveBeenCalledWith('editor:edit-property', {
            propertyId: 'prop-1',
            key: 'budget',
            operator: 'is',
            value: '900',
            icon: undefined,
        });
    });

    it('emits eventBus event on pointer down', () => {
        renderWithProviders(<PropertyChip node={createNode()} />);
        fireEvent.pointerDown(screen.getByTestId('node-view-wrapper'));
        expect(eventBus.emit).toHaveBeenCalledWith('editor:edit-property', {
            propertyId: 'prop-1',
            key: 'budget',
            operator: 'is',
            value: '900',
            icon: undefined,
        });
    });

    it('does not emit on double click', () => {
        renderWithProviders(<PropertyChip node={createNode()} />);
        fireEvent.click(screen.getByTestId('node-view-wrapper'), {detail: 2});
        expect(eventBus.emit).not.toHaveBeenCalled();
    });

    it('emits event on Enter key', () => {
        renderWithProviders(<PropertyChip node={createNode()} />);
        fireEvent.keyDown(screen.getByTestId('node-view-wrapper'), {key: 'Enter'});
        expect(eventBus.emit).toHaveBeenCalledWith('editor:edit-property', expect.any(Object));
    });

    it('emits event on Space key', () => {
        renderWithProviders(<PropertyChip node={createNode()} />);
        fireEvent.keyDown(screen.getByTestId('node-view-wrapper'), {key: ' '});
        expect(eventBus.emit).toHaveBeenCalledWith('editor:edit-property', expect.any(Object));
    });

    it('does not emit on other keys', () => {
        renderWithProviders(<PropertyChip node={createNode()} />);
        fireEvent.keyDown(screen.getByTestId('node-view-wrapper'), {key: 'a'});
        expect(eventBus.emit).not.toHaveBeenCalled();
    });

    it('sets aria-label with property details', () => {
        renderWithProviders(<PropertyChip node={createNode()} />);
        expect(screen.getByTestId('node-view-wrapper')).toHaveAttribute('aria-label', 'Edit detail budget is 900');
    });

    it('sets data-property-id', () => {
        renderWithProviders(<PropertyChip node={createNode({propertyId: 'custom-id'})} />);
        expect(screen.getByTestId('node-view-wrapper')).toHaveAttribute('data-property-id', 'custom-id');
    });

    it('sets title with validation message for invalid property', () => {
        validateAttributeValue.mockReturnValue({isValid: false, message: 'Value too high'});

        renderWithProviders(<PropertyChip node={createNode({value: '99999'})} />);
        expect(screen.getByTestId('node-view-wrapper')).toHaveAttribute('title', 'Value too high');
    });

    it('sets title with custom value warning', () => {
        isCustomEnumValue.mockReturnValue(true);

        renderWithProviders(<PropertyChip node={createNode({icon: undefined})} />);
        expect(screen.getByTestId('node-view-wrapper')).toHaveAttribute('title', 'Custom value; ontology expects: undefined');
    });

    it('sets title with display value for valid property', () => {
        formatPropertyValue.mockReturnValue('900 USD');

        renderWithProviders(<PropertyChip node={createNode({icon: undefined})} />);
        expect(screen.getByTestId('node-view-wrapper')).toHaveAttribute('title', '900 — click to edit');
    });
});