import {describe, expect, it, vi} from 'vitest';
import {fireEvent, render, screen} from '@testing-library/react';
import {PropertySuggestions} from '../../components/editor/PropertySuggestions';
import type {Property} from '@notention/core';

describe('PropertySuggestions', () => {
    const suggestions: Property[] = [
        {key: 'price', operator: 'between', values: ['900', '1200']},
        {key: 'location', operator: 'is', values: ['Berlin']},
    ];

    it('renders nothing when there are no suggestions', () => {
        const {container} = render(<PropertySuggestions suggestions={[]} onAccept={vi.fn()} onDismiss={vi.fn()}/>);
        expect(container).toBeEmptyDOMElement();
    });

    it('renders queued suggestions and routes accept/dismiss', () => {
        const onAccept = vi.fn();
        const onDismiss = vi.fn();
        render(<PropertySuggestions suggestions={suggestions} onAccept={onAccept} onDismiss={onDismiss}/>);

        expect(screen.getByTestId('property-suggestions')).toBeInTheDocument();
        expect(screen.getByText('price')).toBeInTheDocument();
        expect(screen.getByText('between')).toBeInTheDocument();
        expect(screen.getByText('900, 1200')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', {name: 'Accept price'}));
        expect(onAccept).toHaveBeenCalledWith(suggestions[0]);

        fireEvent.click(screen.getByRole('button', {name: 'Dismiss location'}));
        expect(onDismiss).toHaveBeenCalledWith(suggestions[1]);
    });
});
