/**
 * UISG Variants Command
 * Variant registry CRUD — graph.json is canonical; variants.json is a generated export (TODO46 U2)
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph } from '../cliUtils.js';
import { listVariants, createVariant, promoteVariant, archiveVariant, diffVariants, exportVariants, rollbackVariant } from '../variants.js';
import { readVariantEvidence } from '../evidenceGate.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';

export async function runVariants(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const [action, surfaceId, variantId, otherId] = positionals;
    switch (action) {
        case 'list': {
            const variants = listVariants({ surface: flags.get('surface'), status: flags.get('status') as any });
            if (!variants.length) { console.log('No variants'); return 0; }
            for (const variant of variants) {
                console.log(`${variant.surface}/${variant.id} [${variant.status}] ${variant.description}`);
            }
            return 0;
        }
        case 'create': {
            if (!surfaceId || !variantId) { console.error('variants create requires <surfaceId> <variantId>'); return 1; }
            const patch = flags.get('patch') ? JSON.parse(flags.get('patch')!) : {};
            const record = createVariant(surfaceId, variantId, patch, flags.get('from'));
            console.log(`Created ${record.surface}/${record.id}`);
            return 0;
        }
        case 'promote': {
            if (!surfaceId || !variantId) { console.error('variants promote requires <surfaceId> <variantId>'); return 1; }
            const evidenceFile = flags.get('evidence');
            if (!evidenceFile) { console.error('variants promote requires --evidence <file>'); return 1; }
            const evidence = readVariantEvidence(evidenceFile);
            const metrics = flags.get('metrics') ? JSON.parse(flags.get('metrics')!) : undefined;
            const record = promoteVariant(surfaceId, variantId, { metrics, evidence });
            console.log(`Promoted ${record.surface}/${record.id}`);
            return 0;
        }
        case 'archive': {
            if (!surfaceId || !variantId) { console.error('variants archive requires <surfaceId> <variantId>'); return 1; }
            const record = archiveVariant(surfaceId, variantId, { reason: flags.get('reason') });
            console.log(`Archived ${record.surface}/${record.id}`);
            return 0;
        }
        case 'rollback': {
            if (!surfaceId || !variantId) { console.error('variants rollback requires <surfaceId> <variantId>'); return 1; }
            const record = rollbackVariant(surfaceId, variantId);
            console.log(`Rolled back ${record.surface}/${record.id}`);
            return 0;
        }
        case 'diff': {
            if (!surfaceId || !variantId || !otherId) { console.error('variants diff requires <surfaceId> <variantA> <variantB>'); return 1; }
            const diff = diffVariants(surfaceId, variantId, otherId);
            console.log(`Diff ${diff.surface}: ${diff.from} -> ${diff.to}`);
            for (const change of diff.changes) {
                console.log(`  ${change.field}: ${JSON.stringify(change.before)} -> ${JSON.stringify(change.after)}`);
            }
            return diff.changes.length ? 1 : 0;
        }
        case 'export': {
            if (!surfaceId) { console.error('variants export requires <surfaceId>'); return 1; }
            console.log(exportVariants(surfaceId, (flags.get('format') as 'md' | 'json') ?? 'md'));
            return 0;
        }
        default:
            console.error(`Unknown variants action: ${action ?? '(none)'}`);
            return 1;
    }
}