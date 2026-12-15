import {describe, expect, it, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import type {HelpTopic} from '@notention/core/help';
import {HelpTopicCard} from '../../components/help/HelpTopicCard';

vi.mock('@/hooks', () => ({
    useHelp: () => ({getProgress: () => undefined, setRating: vi.fn(), setFeedback: vi.fn(), recordEvent: vi.fn()}),
    useHelpAnalytics: () => ({trackVideoPlay: vi.fn(), trackVideoComplete: vi.fn(), trackFeedback: vi.fn()}),
}));

const topic: HelpTopic = {
    id: 'getting-started',
    title: 'Getting started',
    category: 'Basics',
    description: 'Start here.',
    difficulty: 'beginner',
    estimatedTimeMinutes: 5,
    tags: [],
    steps: [],
    videoId: 'video-1',
    relatedTopics: [],
    version: 1,
    locale: 'en',
};

describe('HelpTopicCard video play action (TODO50 §2.20)', () => {
    it('is icon-only with an accessible name naming the topic video', () => {
        render(<HelpTopicCard topic={topic}/>);

        const button = screen.getByRole('button', {name: 'Play video: Getting started'});
        expect(button).toHaveAttribute('title', 'Watch Video Tutorial');
        expect(button.textContent).toBe('');
    });
});
