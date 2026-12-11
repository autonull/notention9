import {copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const LOCALES = [
    {locale: 'en', source: 'core/src/help/topics'},
    {locale: 'es', source: 'core/src/help/topics/es'},
];
const DEST_ROOT = 'ui/public/topics';

for (const {locale, source} of LOCALES) {
    const dest = join(DEST_ROOT, locale);
    rmSync(dest, {recursive: true, force: true});
    mkdirSync(dest, {recursive: true});

    const index = [];
    for (const file of readdirSync(source).filter(f => f.endsWith('.json')).sort()) {
        const topic = JSON.parse(readFileSync(join(source, file), 'utf8'));
        if (file !== `${topic.id}.json`) {
            throw new Error(`help topic file ${file} does not match topic id ${topic.id}`);
        }
        copyFileSync(join(source, file), join(dest, file));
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
    writeFileSync(join(dest, 'index.json'), `${JSON.stringify(index, null, 2)}\n`);
    console.log(`help topics ${locale}: ${index.length} topics -> ${dest}/index.json`);
}
