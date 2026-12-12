import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {HELP_TOPIC_LOCALES, writeHelpTopics} from './help-topics.mjs';

// Manual regeneration of ui/public/topics from core (#52): the Vite
// plugin does this automatically on dev/build; this CLI remains for
// one-off runs (pnpm help:topics).
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const assets = writeHelpTopics(
    join(root, 'core/src/help/topics'),
    join(root, 'ui/public/topics'),
);
for (const {locale} of HELP_TOPIC_LOCALES) {
    const count = assets.filter(a => a.path.startsWith(`topics/${locale}/`) && !a.path.endsWith('index.json')).length;
    console.log(`help topics ${locale}: ${count} topics -> ui/public/topics/${locale}/index.json`);
}
