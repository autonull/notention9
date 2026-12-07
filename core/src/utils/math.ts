/**
 * Math Utilities
 * Common math helpers
 */

import { shuffleArray, createSeededRandom } from './random.js';

// ============================================================================
// Math Utilities
// ============================================================================

/** Safe division with default for divide by zero */
export function safeDivide(numerator: number, denominator: number, defaultValue = 0): number {
    return denominator !== 0 ? numerator / denominator : defaultValue;
}

/** Clamp a number between min and max */
export function clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
}

/** Calculate average of numbers */
export function average(values: number[]): number {
    return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
}

/** Check if a parameter point equals the default values */
export function isDefaultPoint(
    paramSpec: Record<string, { default?: unknown }>,
    defaultProps: Record<string, unknown>,
    point: Record<string, unknown>
): boolean {
    return Object.entries(point).every(([key, value]) => {
        const defaultVal = defaultProps[key] ?? paramSpec[key]?.default;
        return value === defaultVal;
    });
}

// Re-export random utilities
export { shuffleArray, createSeededRandom };