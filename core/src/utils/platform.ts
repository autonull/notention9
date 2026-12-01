/**
 * Platform detection utilities
 */

// Browser detection - works in Vite/SSR contexts
export const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

// Node.js detection
export const isNode = typeof process !== 'undefined' && process.versions != null && process.versions.node != null;

// Web Worker detection
export const isWebWorker = typeof self !== 'undefined' && self.constructor.name === 'DedicatedWorkerGlobalScope';

// Check if running in a test environment
export const isTest = typeof process !== 'undefined' && process.env.NODE_ENV === 'test';

/**
 * Get the current platform name
 */
export function getPlatform(): 'browser' | 'node' | 'webworker' | 'unknown' {
  if (isBrowser) return 'browser';
  if (isNode) return 'node';
  if (isWebWorker) return 'webworker';
  return 'unknown';
}

/**
 * Check if a Node.js built-in module is available
 */
export function hasNodeModule(moduleName: string): boolean {
  if (!isNode) return false;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require.resolve(moduleName);
    return true;
  } catch {
    return false;
  }
}