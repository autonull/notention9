/**
 * UISG Themes Command
 * Manage token themes (doc/uisg/themes.json)
 */

import { ROOT } from '../paths.js';
import { listThemes, getTheme, writeThemeCss, emitThemeCss, themeCssPath } from '../themes.js';
import type { Flags } from './sharedTypes.js';
import { readFileSync, existsSync } from 'node:fs';

export async function runThemes(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const [action, id] = positionals;
    if (!action || action === 'list') {
        for (const theme of listThemes()) {
            console.log(`${theme.id}: accent=${theme.accent} radius=${theme.radius} font=${theme.font}`);
        }
        return 0;
    }
    if (action === 'check') {
        const stale = listThemes()
            .filter(theme => theme.id !== 'default')
            .filter(theme => {
                const path = themeCssPath(theme.id);
                return !existsSync(path) || readFileSync(path, 'utf8') !== emitThemeCss(theme.id, theme);
            });
        for (const theme of stale) console.log(`stale: ${themeCssPath(theme.id)}`);
        console.log(stale.length ? `${stale.length} stale theme file(s)` : 'Theme CSS current');
        return stale.length ? 1 : 0;
    }
    if (!id) { console.error(`themes ${action} requires a theme id`); return 1; }
    if (action === 'show') {
        console.log(JSON.stringify(getTheme(id), null, 2));
        return 0;
    }
    if (action === 'generate') {
        console.log(`Generated ${writeThemeCss(id)}`);
        return 0;
    }
    console.error(`Unknown themes action: ${action}`);
    return 1;
}