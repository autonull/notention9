/**
 * UISG Contexts Command
 * Manage context profiles (doc/uisg/contexts.json)
 */

import { ROOT } from '../paths.js';
import { ensureContextsFile, listProfiles, loadContexts } from '../contexts.js';
import type { Flags } from './sharedTypes.js';

export async function runContexts(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    if (flags.has('list')) {
        const profiles = listProfiles();
        console.log(`Context profiles:`);
        for (const p of profiles) {
            console.log(`  ${p.id}: ${p.name} (${p.expertise}, ${p.device}, ${p.connectivity}, ${p.locale})`);
            console.log(`    viewport=${p.viewport} density=${p.density} theme=${p.theme} modality=${p.modality} profile=${p.profile}`);
            console.log(`    a11y: ${p.a11yConstraints.join(', ') || 'none'} flags: ${p.featureFlags.join(', ') || 'none'}`);
            if (p.extends) console.log(`    extends: ${p.extends}`);
        }
        return 0;
    }
    ensureContextsFile();
    console.log(`Contexts file ensured at doc/uisg/contexts.json`);
    return 0;
}