import { createExecutor, typedStep } from './executorFactory.js';

export const navigateExecutor = createExecutor({
    kind: 'navigate',
    execute: async ({ page, step }) => {
        const s = typedStep(step, 'navigate');
        const hash = s.hash.startsWith('#') ? s.hash : `#${s.hash}`;
        const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:4199';
        await page.goto(`${baseURL}${hash}`, { waitUntil: 'domcontentloaded' });
        return { ok: true };
    },
});