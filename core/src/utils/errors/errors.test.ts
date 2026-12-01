import { describe, expect, it } from 'vitest';
import {
  NotentionError,
  StrategyError,
  NetworkError,
  ValidationError,
  StorageError,
  isNotentionError,
  toNotentionError,
} from './index.js';

describe('errors name a fix', () => {
  it('base error exposes a default fix', () => {
    const error = new NotentionError('Something broke', { source: 'test' });
    const fix = error.getFix();
    expect(fix.description).toBeTruthy();
    expect(Array.isArray(fix.steps)).toBe(true);
    expect(error.toUserString()).toContain('Something broke');
    expect(error.toUserString()).toContain(fix.description);
  });

  it('every subclass names a fix', () => {
    const errors = [
      new ValidationError('bad value'),
      new StrategyError('strategy failed', 's1', 'seam1'),
      new NetworkError('offline', 'wss://relay.example'),
      new StorageError('write failed', 'write', 'notes'),
    ];
    for (const error of errors) {
      const fix = error.getFix();
      expect(fix.description, `${error.name} should name a fix`).toBeTruthy();
    }
  });

  it('withFix overrides the default fix', () => {
    const error = new NetworkError('No providers').withFix({
      description: 'Enable a provider',
      steps: ['Open settings', 'Enable'],
      autoFixable: false,
    });
    expect(error.getFix().description).toBe('Enable a provider');
    expect(error.getFix().steps).toEqual(['Open settings', 'Enable']);
  });

  it('serializes fix into toJSON', () => {
    const error = new StorageError('full', 'write', 'notes');
    const json = error.toJSON();
    expect(json.fix).toMatchObject({ description: expect.any(String) });
  });

  it('identifies and normalizes errors', () => {
    const raw = new Error('raw');
    expect(isNotentionError(raw)).toBe(false);
    const wrapped = toNotentionError(raw, 'wrapped');
    expect(isNotentionError(wrapped)).toBe(true);
    expect(wrapped.message).toBe('wrapped');
    const passthrough = toNotentionError(wrapped, 'ignored');
    expect(passthrough).toBe(wrapped);
  });
});
