/**
 * Build-Time Codegen Pipeline - Graph Loading
 * 
 * Loads and parses the UISG graph from JSON.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from './uisg/paths.js';
import type { UisgGraph } from './uisg/types.js';

// ============================================================================
// Graph Loading
// ============================================================================

/** Load UISG graph from file */
export function loadGraph(graphPath: string): UisgGraph {
    const fullPath = resolve(ROOT, graphPath);
    const rawGraph = JSON.parse(readFileSync(fullPath, 'utf8'));
    return rawGraph as UisgGraph;
}