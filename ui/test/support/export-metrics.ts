import {appendFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const EVIDENCE_DIR = path.join(__dirname, '../../../doc/uisg');

const HELP_ANALYTICS_FILE = path.join(EVIDENCE_DIR, 'help-analytics.jsonl');
const SETTINGS_METRICS_FILE = path.join(EVIDENCE_DIR, 'settings-metrics.jsonl');

/**
 * Export help analytics from browser localStorage to JSONL file.
 * Call this in a Playwright test after running help-related journeys.
 */
export async function exportHelpAnalytics(page: any): Promise<void> {
    try {
        const analytics = await page.evaluate(() => {
            const stored = localStorage.getItem('notention:help:analytics');
            if (!stored) return [];
            return JSON.parse(stored);
        });

        if (analytics.length > 0) {
            // Compute metrics from analytics (same logic as useHelpAnalytics.getMetrics)
            const topicStarts = analytics.filter((e: any) => e.type === 'topic_start');
            const topicCompletes = analytics.filter((e: any) => e.type === 'topic_complete');
            const searches = analytics.filter((e: any) => e.type === 'search');
            const searchClicks = searches.filter((e: any) => e.metadata?.clicked === true);
            const videoPlays = analytics.filter((e: any) => e.type === 'video_play' && !e.metadata?.progress);
            const videoCompletes = analytics.filter((e: any) => e.type === 'video_complete');
            const demoStarts = analytics.filter((e: any) => e.type === 'demo_start');
            const demoCompletes = analytics.filter((e: any) => e.type === 'demo_complete');
            const contextualTriggers = analytics.filter((e: any) => e.type === 'contextual_trigger');
            const contextualAccepts = analytics.filter((e: any) => e.type === 'contextual_accept');
            const feedback = analytics.filter((e: any) => e.type === 'feedback_submit');
            const positiveFeedback = feedback.filter((e: any) => ((e.metadata?.rating as number) ?? 0) >= 4);

            const topicCompletionRate = topicStarts.length > 0 ? topicCompletes.length / topicStarts.length : 0;
            const returnRate = 0; // Would need session tracking
            const searchSuccessRate = searches.length > 0 ? searchClicks.length / searches.length : 0;
            const videoCompletionRate = videoPlays.length > 0 ? videoCompletes.length / videoPlays.length : 0;
            const interactiveDemoCompletion = demoStarts.length > 0 ? demoCompletes.length / demoStarts.length : 0;
            const contextualTriggerRelevance = contextualTriggers.length > 0 ? contextualAccepts.length / contextualTriggers.length : 0;
            const feedbackPositiveRate = feedback.length > 0 ? positiveFeedback.length / feedback.length : 0;

            const entry = {
                at: new Date().toISOString(),
                topicCompletionRate,
                returnRate,
                searchSuccessRate,
                videoCompletionRate,
                interactiveDemoCompletion,
                contextualTriggerRelevance,
                feedbackPositiveRate,
            };

            appendFileSync(HELP_ANALYTICS_FILE, JSON.stringify(entry) + '\n');
        }
    } catch {
        // Export must never fail the test.
    }
}

/**
 * Export settings export/import metrics from browser localStorage to JSONL file.
 * Call this in a Playwright test after running settings-related journeys.
 */
export async function exportSettingsMetrics(page: any): Promise<void> {
    try {
        const queue = await page.evaluate(() => {
            const stored = localStorage.getItem('notention_metrics');
            if (!stored) return [];
            return JSON.parse(stored);
        });

        if (queue.length > 0) {
            const exports = queue.filter((e: any) => 
                e.name === 'export_workspace' || e.name === 'export_note'
            );
            const importSuccess = queue.filter((e: any) => e.name === 'import_success');
            const importFailed = queue.filter((e: any) => e.name === 'import_failed');

            const totalExports = exports.length;
            const totalImports = importSuccess.length + importFailed.length;
            const exportImportSuccessRate = totalExports + totalImports > 0 
                ? (totalExports + importSuccess.length) / (totalExports + totalImports)
                : 1;

            const entry = {
                at: new Date().toISOString(),
                exportImportSuccessRate,
            };

            appendFileSync(SETTINGS_METRICS_FILE, JSON.stringify(entry) + '\n');
        }
    } catch {
        // Export must never fail the test.
    }
}