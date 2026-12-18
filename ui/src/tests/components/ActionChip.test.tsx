import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {render, screen, fireEvent} from '@testing-library/react';
import {ActionChip} from '../../components/ui/ActionChip';
import {PlusIcon} from '../../components/ui/icons';

describe('ActionChip', () => {
    it('renders as secondary variant by default', () => {
        render(<ActionChip>Default</ActionChip>);
        const button = screen.getByRole('button', {name: /default/i});
        expect(button).toHaveAttribute('data-variant', 'secondary');
    });

    it('renders as ghost variant when ghost prop is true', () => {
        render(<ActionChip ghost>Ghost</ActionChip>);
        const button = screen.getByRole('button', {name: /ghost/i});
        expect(button).toHaveAttribute('data-variant', 'ghost');
    });

    it('renders as outline variant when variant=outline', () => {
        render(<ActionChip variant="outline">Outline</ActionChip>);
        const button = screen.getByRole('button', {name: /outline/i});
        expect(button).toHaveAttribute('data-variant', 'secondary');
    });

    it('renders different sizes: xs, sm, md', () => {
        const {rerender} = render(<ActionChip size="xs">XS</ActionChip>);
        expect(screen.getByRole('button')).toHaveClass('h-7');

        rerender(<ActionChip size="sm">SM</ActionChip>);
        expect(screen.getByRole('button')).toHaveClass('h-8');

        rerender(<ActionChip size="md">MD</ActionChip>);
        expect(screen.getByRole('button')).toHaveClass('h-9');
    });

    it('renders icon when provided as component', () => {
        render(<ActionChip icon={PlusIcon}>With Icon</ActionChip>);
        const svg = screen.getByRole('button').querySelector('svg');
        expect(svg).toBeInTheDocument();
    });

    it('renders icon when provided as ReactNode', () => {
        const customIcon = <span data-testid="custom-icon" className="h-3 w-3" />;
        render(<ActionChip icon={customIcon}>Custom Icon</ActionChip>);
        expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
    });

    it('renders label when provided', () => {
        render(<ActionChip label="Label Only" />);
        expect(screen.getByRole('button', {name: /label only/i})).toBeInTheDocument();
    });

    it('renders children when provided', () => {
        render(<ActionChip>Children Content</ActionChip>);
        expect(screen.getByRole('button', {name: /children content/i})).toBeInTheDocument();
    });

    it('shows loading spinner when loading=true', () => {
        render(<ActionChip loading>Loading</ActionChip>);
        expect(screen.getByRole('button')).toBeDisabled();
        const spinner = screen.getByRole('button').querySelector('svg.animate-spin');
        expect(spinner).toBeInTheDocument();
    });

    it('disables button when disabled=true', () => {
        render(<ActionChip disabled>Disabled</ActionChip>);
        expect(screen.getByRole('button')).toBeDisabled();
    });

    it('applies isActive styling', () => {
        render(<ActionChip isActive>Active</ActionChip>);
        expect(screen.getByRole('button')).toHaveClass('bg-[var(--app-hover)]');
    });

    it('sets aria-pressed when isActive', () => {
        render(<ActionChip isActive>Active</ActionChip>);
        expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    });

    it('wraps with Tooltip when tooltip prop provided', async () => {
        render(<ActionChip tooltip="Tooltip text">With Tooltip</ActionChip>);
        const button = screen.getByRole('button', {name: /with tooltip/i});
        fireEvent.mouseEnter(button);
        await screen.findByText('Tooltip text');
        expect(screen.getByText('Tooltip text')).toBeInTheDocument();
    });

    it('forwards ref', () => {
        const ref = vi.fn();
        render(<ActionChip ref={ref}>Ref Test</ActionChip>);
        expect(ref).toHaveBeenCalled();
        expect(ref.mock.calls[0]![0]).toBeInstanceOf(HTMLButtonElement);
    });

    it('applies containerClassName to Tooltip wrapper', async () => {
        render(<ActionChip tooltip="Test" containerClassName="custom-container">Tooltip</ActionChip>);
        fireEvent.mouseEnter(screen.getByRole('button'));
        const tooltip = await screen.findByText('Test');
        expect(tooltip!.closest('.custom-container')).toBeInTheDocument();
    });

    it('click handler is called', () => {
        const onClick = vi.fn();
        render(<ActionChip onClick={onClick}>Click Me</ActionChip>);
        fireEvent.click(screen.getByRole('button'));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('does not call click handler when disabled', () => {
        const onClick = vi.fn();
        render(<ActionChip disabled onClick={onClick}>Disabled</ActionChip>);
        fireEvent.click(screen.getByRole('button'));
        expect(onClick).not.toHaveBeenCalled();
    });

    it('does not call click handler when loading', () => {
        const onClick = vi.fn();
        render(<ActionChip loading onClick={onClick}>Loading</ActionChip>);
        fireEvent.click(screen.getByRole('button'));
        expect(onClick).not.toHaveBeenCalled();
    });

    it('applies touch target class', () => {
        render(<ActionChip>Touch</ActionChip>);
        expect(screen.getByRole('button')).toHaveClass('touch-target-48');
    });

    it('applies focus ring class', () => {
        render(<ActionChip>Focus</ActionChip>);
        expect(screen.getByRole('button')).toHaveClass('focus-ring-high-contrast');
    });
});