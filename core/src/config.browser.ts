/**
 * Browser-safe entry point for config
 * Excludes Node.js-only fs/promises import
 */

// Re-export all browser-safe exports from the config barrel.
// config/canonical and config/loopSchema resolve to their .browser.ts
// twins in the browser build (see BROWSER_TWINS in tsup.config.ts).
export * from './config/index.js';

// Override loadLoopConfigSchema with browser-only implementation
let cachedLoopSchema: import('./config/index.js').LoopConfigSchema | null = null;

export async function loadLoopConfigSchema(): Promise<import('./config/index.js').LoopConfigSchema> {
    if (cachedLoopSchema) return cachedLoopSchema;
    // In browser, use fetch
    const response = await fetch('/loop/schema.json');
    cachedLoopSchema = await response.json() as import('./config/index.js').LoopConfigSchema;
    return cachedLoopSchema!;
}