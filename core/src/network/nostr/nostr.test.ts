import { describe, it, expect, vi } from 'vitest';
import { SimplePool, Filter } from 'nostr-tools';

// Use vi.hoisted to share variables with the mock factory
const { mockSubscribeMap, mockClose } = vi.hoisted(() => {
  return {
    mockSubscribeMap: vi.fn(),
    mockClose: vi.fn(),
  };
});

vi.mock('nostr-tools', () => {
  return {
    SimplePool: vi.fn().mockImplementation(function() {
      return {
        subscribeMap: mockSubscribeMap,
        subscribeMany: vi.fn(),
        close: mockClose,
        publish: vi.fn(),
      };
    }),
    getPublicKey: vi.fn(),
    finalizeEvent: vi.fn(),
  };
});

import { convertEventToNote, queryEvents } from './nostr';
import type { NostrEvent } from '../../types/index.js';

const titleOf = (content: string) => convertEventToNote({
  id: '1', pubkey: 'abc', created_at: 1672531200, kind: 1, tags: [], content, sig: 'sig',
} satisfies NostrEvent).title;

describe('queryEvents', () => {
  it('should use subscribeMap to query events with multiple filters', async () => {
    mockSubscribeMap.mockReset();
    mockSubscribeMap.mockReturnValue({ close: vi.fn() });

    const relays = ['wss://relay1.com', 'wss://relay2.com'];
    const filters: Filter[] = [
      { kinds: [1], authors: ['abc'] },
      { kinds: [0], authors: ['def'] },
    ];

    const testPool = new SimplePool();

    const promise = queryEvents(testPool, relays, filters);

    expect(mockSubscribeMap).toHaveBeenCalledTimes(1);

    const [requests, callbacks] = mockSubscribeMap.mock.calls[0];

    expect(requests).toHaveLength(4);

    // Simulate EOSE asynchronously to allow `sub` to be assigned
    setTimeout(() => {
        callbacks.oneose();
    }, 0);

    await promise;
  });

  it('should collect events and resolve on EOSE', async () => {
    mockSubscribeMap.mockReset();

    const testPool = new SimplePool();
    const relays = ['wss://relay1.com'];
    const filters: Filter[] = [{ kinds: [1] }];

    mockSubscribeMap.mockImplementation((requests, callbacks) => {
      // Simulate events (can be sync)
      callbacks.onevent({ id: '1', kind: 1 });
      callbacks.onevent({ id: '2', kind: 1 });

      // Simulate EOSE asynchronously
      setTimeout(() => {
        callbacks.oneose();
      }, 0);

      return { close: vi.fn() };
    });

    const events = await queryEvents(testPool, relays, filters);

    expect(events).toHaveLength(2);
    expect(events).toEqual([
        { id: '1', kind: 1 },
        { id: '2', kind: 1 }
    ]);
  });
});

describe('convertEventToNote title', () => {
  it('derives the title from the first non-empty content line', () => {
    expect(titleOf('React developer available in Berlin.\nTwo weeks of work.'))
      .toBe('React developer available in Berlin.');
    expect(titleOf('\n\n  Garden tools available  \nborrow the ladder'))
      .toBe('Garden tools available');
  });

  it('strips HTML tags and decodes entities from editor-shaped content', () => {
    expect(titleOf('<p>React &amp; Node help</p><p>Second paragraph.</p>'))
      .toBe('React & Node help Second paragraph.');
    expect(titleOf('<h2>Offer:</h2>\n<p>Body text.</p>')).toBe('Offer:');
  });

  it('keeps a short line whole, abbreviations included', () => {
    expect(titleOf('Dr. Smith offers React help.')).toBe('Dr. Smith offers React help.');
  });

  it('uses the first sentence of an over-long line', () => {
    expect(titleOf('React developer available in Berlin. Two weeks of work, flexible hours. Budget 900 to 1200 USD.'))
      .toBe('React developer available in Berlin.');
  });

  it('truncates an over-long line with no usable sentence at a word boundary', () => {
    const title = titleOf('word '.repeat(30).trim());
    expect(title.length).toBeLessThanOrEqual(81);
    expect(title.endsWith('…')).toBe(true);
    expect(title.endsWith('word…')).toBe(true);
  });

  it('uses neutral priority so matching does not halve event offers', () => {
    // MatchingService multiplies by offer priority; authored notes
    // default to 1, so converted events must too or cross-client
    // scores (and the background matcher's >0.6 gate) never fire.
    const note = convertEventToNote({
      id: '1', pubkey: 'abc', created_at: 1672531200, kind: 35000, tags: [], content: 'Offer', sig: 'sig',
    } satisfies NostrEvent);
    expect(note.priority).toBe(1);
  });

  it('leaves sealed and empty content untitled', () => {
    expect(titleOf('share:v1:{"v":1,"envelope":"discovery"}')).toBe('');
    expect(titleOf('')).toBe('');
    expect(titleOf('  \n ')).toBe('');
  });
});
