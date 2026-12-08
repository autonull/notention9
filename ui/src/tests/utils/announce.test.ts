import { describe, expect, it, beforeEach } from 'vitest';
import { announceToScreenReader } from '../../utils/announce';

describe('announceToScreenReader', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('creates a single live region on demand', () => {
    announceToScreenReader('Hello');
    announceToScreenReader('World');
    const regions = document.querySelectorAll('#a11y-announcer');
    expect(regions).toHaveLength(1);
    expect(regions[0]?.getAttribute('role')).toBe('status');
    expect(regions[0]?.getAttribute('aria-live')).toBe('polite');
  });

  it('writes the message and updates priority', () => {
    announceToScreenReader('Saved', 'polite');
    const region = document.getElementById('a11y-announcer')!;
    expect(region.textContent).toBe('Saved');
    announceToScreenReader('Failed', 'assertive');
    expect(region.getAttribute('aria-live')).toBe('assertive');
    expect(region.textContent).toBe('Failed');
  });

  it('ignores empty messages', () => {
    announceToScreenReader('');
    const region = document.getElementById('a11y-announcer');
    expect(region?.textContent).toBe('');
  });
});
