import {existsSync, readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {ROOT} from './paths.js';
import {getAllJourneys} from '../registry.js';

/**
 * Journey ids backed by a hand-built Playwright spec in
 * `ui/test/journeys/` (`<id>.spec.ts` or `<id>.mobile.spec.ts`).
 * Hand-built specs are journey implementations alongside registered
 * DevBridge specs (matrix resolves them first); the graph link rule
 * accepts either source (TODO46 #30).
 */
export function handBuiltJourneyIds(root: string = ROOT): Set<string> {
    const dir = resolve(root, 'ui/test/journeys');
    if (!existsSync(dir)) return new Set();
    const ids = new Set<string>();
    for (const file of readdirSync(dir)) {
        const match = /^(.+?)(?:\.mobile)?\.spec\.ts$/.exec(file);
        if (match) ids.add(match[1]!);
    }
    return ids;
}

/** All journey ids satisfying a graph flow's `journey` link. */
export function journeyLinkIds(root?: string): Set<string> {
    return new Set([...getAllJourneys().map(({id}) => id), ...handBuiltJourneyIds(root)]);
}
