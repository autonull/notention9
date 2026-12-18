import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {render, screen, fireEvent} from '@testing-library/react';
import {Button, IconButton} from '../../components/ui/Button';
import {PlusIcon, SearchIcon} from '../../components/ui/icons';

describe('Button', () => {
    it('renders as primary variant by default', () => {
        render(<Button>Primary</Button>);
        const button = screen.getByRole('button', {name: /primary/i});
        expect(button).toHaveAttribute('data-variant', 'primary');
    });

    it('renders different variants', () => {
        const {rerender} = render(<Button variant="secondary">Secondary</Button>);
        expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'secondary');

        rerender(<Button variant="danger">Danger</Button>);
        expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'danger');

        rerender(<Button variant="destructive">Destructive</Button>);
        // destructive maps to danger internally but keeps destructive as data-variant
        expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'destructive');

        rerender(<Button variant="success">Success</Button>);
        expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'success');

        rerender(<Button variant="ghost">Ghost</Button>);
        expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'ghost');

        rerender(<Button variant="outline">Outline</Button>);
        expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'outline');
    });

    it('renders different sizes', () => {
        const {rerender} = render(<Button size="xs">XS</Button>);
        expect(screen.getByRole('button')).toHaveClass('h-7');

        rerender(<Button size="sm">SM</Button>);
        expect(screen.getByRole('button')).toHaveClass('h-8');

        rerender(<Button size="md">MD</Button>);
        expect(screen.getByRole('button')).toHaveClass('h-9');

        rerender(<Button size="lg">LG</Button>);
        expect(screen.getByRole('button')).toHaveClass('h-10');
    });

    it('shows loading spinner when loading=true', () => {
        render(<Button loading>Loading</Button>);
        expect(screen.getByRole('button')).toBeDisabled();
        const spinner = screen.getByRole('button').querySelector('svg.animate-spin');
        expect(spinner).toBeInTheDocument();
    });

    it('disables button when disabled=true', () => {
        render(<Button disabled>Disabled</Button>);
        expect(screen.getByRole('button')).toBeDisabled();
    });

    it('renders leftIcon when provided', () => {
        render(<Button leftIcon={<span data-testid="left-icon" />}>With Icon</Button>);
        expect(screen.getByTestId('left-icon')).toBeInTheDocument();
    });

    it('renders icon component when provided', () => {
        render(<Button icon={PlusIcon}>With Icon Component</Button>);
        const svg = screen.getByRole('button').querySelector('svg');
        expect(svg).toBeInTheDocument();
    });

    it('renders rightIcon when provided', () => {
        render(<Button rightIcon={<span data-testid="right-icon" />}>With Right Icon</Button>);
        expect(screen.getByTestId('right-icon')).toBeInTheDocument();
    });

    it('applies fullWidth class when fullWidth=true', () => {
        render(<Button fullWidth>Full Width</Button>);
        expect(screen.getByRole('button')).toHaveClass('w-full');
    });

    it('forwards ref', () => {
        const ref = vi.fn();
        render(<Button ref={ref}>Ref Test</Button>);
        expect(ref).toHaveBeenCalled();
        expect(ref.mock.calls[0]![0]).toBeInstanceOf(HTMLButtonElement);
    });

    it('click handler is called', () => {
        const onClick = vi.fn();
        render(<Button onClick={onClick}>Click Me</Button>);
        fireEvent.click(screen.getByRole('button'));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('does not call click handler when disabled', () => {
        const onClick = vi.fn();
        render(<Button disabled onClick={onClick}>Disabled</Button>);
        fireEvent.click(screen.getByRole('button'));
        expect(onClick).not.toHaveBeenCalled();
    });

    it('does not call click handler when loading', () => {
        const onClick = vi.fn();
        render(<Button loading onClick={onClick}>Loading</Button>);
        fireEvent.click(screen.getByRole('button'));
        expect(onClick).not.toHaveBeenCalled();
    });

    it('applies touch-target-48 by default', () => {
        render(<Button>Touch</Button>);
        expect(screen.getByRole('button')).toHaveClass('touch-target-48');
    });

    it('does not apply touch-target-48 when touchTarget=false', () => {
        render(<Button touchTarget={false}>No Touch</Button>);
        expect(screen.getByRole('button')).not.toHaveClass('touch-target-48');
    });

    it('applies focus-ring-high-contrast by default', () => {
        render(<Button>Focus</Button>);
        expect(screen.getByRole('button')).toHaveClass('focus-ring-high-contrast');
    });
});

describe('IconButton', () => {
    it('renders as ghost variant by default', () => {
        render(<IconButton icon={PlusIcon} title="Add" />);
        const button = screen.getByRole('button', {name: /add/i});
        // IconButton applies variant styling but doesn't set data-variant attribute
        expect(button).toHaveClass('bg-transparent');
    });

    it('renders different variants with styling', () => {
        const {rerender} = render(<IconButton icon={PlusIcon} title="Add" variant="secondary" />);
        expect(screen.getByRole('button')).toHaveClass('border-[var(--app-line)]');

        rerender(<IconButton icon={PlusIcon} title="Add" variant="primary" />);
        expect(screen.getByRole('button')).toHaveClass('bg-[var(--app-accent)]');

        rerender(<IconButton icon={PlusIcon} title="Add" variant="outline" />);
        expect(screen.getByRole('button')).toHaveClass('border-[var(--app-line-strong)]');
    });

    it('renders different sizes', () => {
        const {rerender} = render(<IconButton icon={PlusIcon} size="xs" />);
        expect(screen.getByRole('button')).toHaveClass('h-6');

        rerender(<IconButton icon={PlusIcon} size="sm" />);
        expect(screen.getByRole('button')).toHaveClass('h-8');

        rerender(<IconButton icon={PlusIcon} size="md" />);
        expect(screen.getByRole('button')).toHaveClass('h-9');

        rerender(<IconButton icon={PlusIcon} size="lg" />);
        expect(screen.getByRole('button')).toHaveClass('h-10');
    });

    it('applies isActive styling for ghost variant', () => {
        render(<IconButton icon={PlusIcon} isActive variant="ghost" />);
        expect(screen.getByRole('button')).toHaveClass('bg-[var(--app-raised)]');
    });

    it('sets aria-pressed when isActive', () => {
        render(<IconButton icon={PlusIcon} isActive />);
        expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    });

    it('sets aria-label from title prop', () => {
        render(<IconButton icon={PlusIcon} title="Add item" />);
        expect(screen.getByRole('button', {name: /add item/i})).toBeInTheDocument();
    });

    it('sets aria-label from tooltip prop', () => {
        render(<IconButton icon={PlusIcon} tooltip="Add item" />);
        expect(screen.getByRole('button', {name: /add item/i})).toBeInTheDocument();
    });

    it('sets aria-label from aria-label prop', () => {
        render(<IconButton icon={PlusIcon} aria-label="Custom label" />);
        expect(screen.getByRole('button', {name: /custom label/i})).toBeInTheDocument();
    });

    it('disables button when disabled=true', () => {
        render(<IconButton icon={PlusIcon} disabled />);
        expect(screen.getByRole('button')).toBeDisabled();
    });

    it('does not call click handler when disabled', () => {
        const onClick = vi.fn();
        render(<IconButton icon={PlusIcon} disabled onClick={onClick} />);
        fireEvent.click(screen.getByRole('button'));
        expect(onClick).not.toHaveBeenCalled();
    });

    it('click handler is called', () => {
        const onClick = vi.fn();
        render(<IconButton icon={PlusIcon} onClick={onClick} />);
        fireEvent.click(screen.getByRole('button'));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('renders label when provided', () => {
        render(<IconButton icon={PlusIcon} label="Add" />);
        expect(screen.getByRole('button', {name: /add/i})).toBeInTheDocument();
    });

    it('applies touch-target-48 by default', () => {
        render(<IconButton icon={PlusIcon} />);
        expect(screen.getByRole('button')).toHaveClass('touch-target-48');
    });

    it('does not apply touch-target-48 when touchTarget=false', () => {
        render(<IconButton icon={PlusIcon} touchTarget={false} />);
        expect(screen.getByRole('button')).not.toHaveClass('touch-target-48');
    });

    it('applies focus-ring-high-contrast', () => {
        render(<IconButton icon={PlusIcon} />);
        expect(screen.getByRole('button')).toHaveClass('focus-ring-high-contrast');
    });

    it('wraps with Tooltip when tooltip prop provided', async () => {
        render(<IconButton icon={PlusIcon} tooltip="Add item" />);
        fireEvent.mouseEnter(screen.getByRole('button'));
        await screen.findByText('Add item');
        expect(screen.getByText('Add item')).toBeInTheDocument();
    });
});