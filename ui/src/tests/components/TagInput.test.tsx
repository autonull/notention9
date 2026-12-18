import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {render, screen, fireEvent, waitFor} from '@testing-library/react';
import {TagInput} from '../../components/editor/TagInput';
import {LoadingSpinner, SparklesIcon, XMarkIcon, PlusIcon} from '../../components/ui/icons';

describe('TagInput', () => {
    const mockOnChange = vi.fn();
    const mockOnAutoTag = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders existing tags', () => {
        render(<TagInput tags={['tag1', 'tag2']} onChange={mockOnChange} />);
        expect(screen.getAllByTestId('tag-chip')).toHaveLength(2);
        expect(screen.getByText('tag1')).toBeInTheDocument();
        expect(screen.getByText('tag2')).toBeInTheDocument();
    });

    it('renders TagIcon', () => {
        render(<TagInput tags={[]} onChange={mockOnChange} />);
        const addButton = screen.getByTestId('tag-add-button');
        const container = addButton.parentElement!;
        const tagIcon = container.querySelector('svg');
        expect(tagIcon).toBeInTheDocument();
    });

    it('shows add tag button when not expanded', () => {
        render(<TagInput tags={[]} onChange={mockOnChange} />);
        expect(screen.getByTestId('tag-add-button')).toBeInTheDocument();
    });

    it('expands input when add button clicked', async () => {
        render(<TagInput tags={[]} onChange={mockOnChange} />);
        fireEvent.click(screen.getByTestId('tag-add-button'));
        await waitFor(() => {
            expect(screen.getByTestId('tag-input')).toBeInTheDocument();
        });
    });

    it('adds tag on Enter key', async () => {
        render(<TagInput tags={[]} onChange={mockOnChange} />);
        fireEvent.click(screen.getByTestId('tag-add-button'));
        const input = screen.getByTestId('tag-input');
        fireEvent.change(input, {target: {value: 'new-tag'}});
        fireEvent.keyDown(input, {key: 'Enter'});
        expect(mockOnChange).toHaveBeenCalledWith(['new-tag']);
        expect(screen.getByTestId('tag-input')).toHaveValue('');
    });

    it('does not add duplicate tags', async () => {
        render(<TagInput tags={['existing']} onChange={mockOnChange} />);
        fireEvent.click(screen.getByTestId('tag-add-button'));
        const input = screen.getByTestId('tag-input');
        fireEvent.change(input, {target: {value: 'existing'}});
        fireEvent.keyDown(input, {key: 'Enter'});
        expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('does not add empty tags', async () => {
        render(<TagInput tags={[]} onChange={mockOnChange} />);
        fireEvent.click(screen.getByTestId('tag-add-button'));
        const input = screen.getByTestId('tag-input');
        fireEvent.keyDown(input, {key: 'Enter'});
        expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('removes tag on Backspace when input is empty', async () => {
        render(<TagInput tags={['tag1', 'tag2']} onChange={mockOnChange} />);
        fireEvent.click(screen.getByTestId('tag-add-button'));
        const input = screen.getByTestId('tag-input');
        fireEvent.keyDown(input, {key: 'Backspace'});
        expect(mockOnChange).toHaveBeenCalledWith(['tag1']);
    });

    it('collapses on Escape key', async () => {
        render(<TagInput tags={[]} onChange={mockOnChange} />);
        fireEvent.click(screen.getByTestId('tag-add-button'));
        const input = screen.getByTestId('tag-input');
        fireEvent.change(input, {target: {value: 'typing'}});
        fireEvent.keyDown(input, {key: 'Escape'});
        await waitFor(() => {
            expect(screen.queryByTestId('tag-input')).not.toBeInTheDocument();
        });
        expect(screen.getByTestId('tag-add-button')).toBeInTheDocument();
    });

    it('clears input on Escape', async () => {
        render(<TagInput tags={[]} onChange={mockOnChange} />);
        fireEvent.click(screen.getByTestId('tag-add-button'));
        const input = screen.getByTestId('tag-input');
        fireEvent.change(input, {target: {value: 'typing'}});
        fireEvent.keyDown(input, {key: 'Escape'});
        await waitFor(() => {
            expect(screen.getByTestId('tag-add-button')).toBeInTheDocument();
        });
        fireEvent.click(screen.getByTestId('tag-add-button'));
        await waitFor(() => {
            expect(screen.getByTestId('tag-input')).toHaveValue('');
        });
    });

    it('removes tag when X button clicked', () => {
        render(<TagInput tags={['tag1', 'tag2']} onChange={mockOnChange} />);
        const removeButtons = screen.getAllByRole('button', {name: /remove tag/i});
        fireEvent.click(removeButtons[0]!);
        expect(mockOnChange).toHaveBeenCalledWith(['tag2']);
    });

    it('calls onAutoTag when AI button clicked', () => {
        render(<TagInput tags={[]} onChange={mockOnChange} onAutoTag={mockOnAutoTag} />);
        const aiButton = screen.getByRole('button', {name: /suggest tags/i});
        fireEvent.click(aiButton);
        expect(mockOnAutoTag).toHaveBeenCalledTimes(1);
    });

    it('shows loading spinner when isAutoTagging', () => {
        render(<TagInput tags={[]} onChange={mockOnChange} onAutoTag={mockOnAutoTag} isAutoTagging />);
        const aiButton = screen.getByRole('button', {name: /suggest tags/i});
        expect(aiButton).toBeDisabled();
        expect(aiButton.querySelector('svg.animate-spin')).toBeInTheDocument();
    });

    it('disables AI button when isAutoTagging', () => {
        render(<TagInput tags={[]} onChange={mockOnChange} onAutoTag={mockOnAutoTag} isAutoTagging />);
        expect(screen.getByRole('button', {name: /suggest tags/i})).toBeDisabled();
    });

    it('renders AI button inside expanded input', async () => {
        render(<TagInput tags={[]} onChange={mockOnChange} onAutoTag={mockOnAutoTag} />);
        fireEvent.click(screen.getByTestId('tag-add-button'));
        await waitFor(() => {
            expect(screen.getByRole('button', {name: /suggest tags/i})).toBeInTheDocument();
        });
    });

    it('renders AI button outside when not expanded', () => {
        render(<TagInput tags={[]} onChange={mockOnChange} onAutoTag={mockOnAutoTag} />);
        expect(screen.getByRole('button', {name: /suggest tags/i})).toBeInTheDocument();
    });

    it('applies autoFocus when expanded', async () => {
        render(<TagInput tags={[]} onChange={mockOnChange} autoFocus />);
        fireEvent.click(screen.getByTestId('tag-add-button'));
        await waitFor(() => {
            expect(screen.getByTestId('tag-input')).toHaveFocus();
        });
    });
});