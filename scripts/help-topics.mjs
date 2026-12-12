import {mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';

// Shared help-topic generation (#52, TODO49 decision 4): core is the
// single source; the Vite plugin writes these assets into
// ui/public/topics on dev and emits them on build, and
// scripts/generate-help-topics.mjs exposes the same for manual runs.
// The ui copies are generated, never committed (gitignored).
export const HELP_TOPIC_LOCALES = [
    {locale: 'en', subdir: ''},
    {locale: 'es', subdir: 'es'},
];

/** Every shipped topic file plus a generated per-locale index.json,
 *  as {path: 'topics/<locale>/<file>', content} assets. */
export function helpTopicAssets(topicsRoot) {
    const assets = [];
    for (const {locale, subdir} of HELP_TOPIC_LOCALES) {
        const source = subdir ? join(topicsRoot, subdir) : topicsRoot;
        const index = [];
        const files = readdirSync(source)
            .filter(f => f.endsWith('.json') && f !== 'index.json')
            .sort();
        for (const file of files) {
            const raw = readFileSync(join(source, file), 'utf8');
            const topic = JSON.parse(raw);
            if (file !== `${topic.id}.json`) {
                throw new Error(`help topic file ${file} does not match topic id ${topic.id}`);
            }
            assets.push({path: `topics/${locale}/${file}`, content: raw});
            index.push({
                id: topic.id,
                title: topic.title,
                category: topic.category,
                description: topic.description,
                tags: topic.tags ?? [],
                estimatedTimeMinutes: topic.estimatedTimeMinutes,
                difficulty: topic.difficulty,
                relatedTopics: topic.relatedTopics ?? [],
                version: topic.version ?? 1,
                locale: topic.locale ?? locale,
            });
        }
        index.sort((a, b) => a.id.localeCompare(b.id));
        assets.push({
            path: `topics/${locale}/index.json`,
            content: `${JSON.stringify(index, null, 2)}\n`,
        });
    }
    return assets;
}

/** Replace destRoot (ui/public/topics) with the generated assets. */
export function writeHelpTopics(topicsRoot, destRoot) {
    const assets = helpTopicAssets(topicsRoot);
    rmSync(destRoot, {recursive: true, force: true});
    for (const asset of assets) {
        const dest = join(destRoot, asset.path.slice('topics/'.length));
        mkdirSync(dirname(dest), {recursive: true});
        writeFileSync(dest, asset.content);
    }
    return assets;
}
