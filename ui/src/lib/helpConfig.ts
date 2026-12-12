import { 
  HelpEngine, 
  TopicLoader, 
  createTopicLoader,
  progressStore, 
  getProgressStore, 
  ProgressStore, 
  StepExecutor, 
  createStepExecutor,
  type HelpTopic, 
  type HelpCategory, 
  type HelpSearchResult, 
  type HelpProgress, 
  type HelpAnalyticsEvent, 
  type HelpSettings,
  type StepExecutionContext,
  type StepResult,
  type HelpEngineConfig,
} from '@notention/core/help';

const VIDEO_BASE_URL = '/videos';

// Use TopicLoader in browser (fetches via HTTP), HelpEngine in Node (loads from FS)
const isBrowser = typeof window !== 'undefined';

// Help locales with shipped topics (the Vite help-topics plugin
// generates both catalogues from core at dev/build). Only 'es'
// localizes; every other UI language falls back to English help
// (per-topic EN fallback inside the loader). The UI language source is
// the shipped i18n selector only (#52, TODO49 decision 3): boot reads
// localStorage `notention-language`, useI18n.handleSetLanguage syncs
// switches — settings.language never drives the help locale.
export const HELP_LOCALES = ['en', 'es'] as const;
export type HelpLocale = (typeof HELP_LOCALES)[number];

export function helpLocaleFor(language: string | null | undefined): HelpLocale {
  return language?.toLowerCase().split('-')[0] === 'es' ? 'es' : 'en';
}

const storedLanguage = (): string | null => {
  try {
    return window.localStorage.getItem('notention-language');
  } catch {
    return null;
  }
};

const helpEngineConfig: HelpEngineConfig = {
  topicsPath: 'core/src/help/topics',
  defaultLocale: isBrowser ? helpLocaleFor(storedLanguage()) : 'en',
  supportedLocales: [...HELP_LOCALES],
  videoBaseUrl: VIDEO_BASE_URL,
};

let helpSystem: HelpEngine | TopicLoader;
let initializePromise: Promise<void>;

if (isBrowser) {
  const loader = new TopicLoader({
    config: helpEngineConfig,
    baseUrl: '',
  });
  helpSystem = loader;
  initializePromise = loader.initialize();
} else {
  const engine = new HelpEngine(helpEngineConfig);
  helpSystem = engine;
  initializePromise = engine.initialize();
}

export const helpEngine = helpSystem;
export const topicLoader = isBrowser ? (helpSystem as TopicLoader) : null;

export { progressStore, getProgressStore, ProgressStore, StepExecutor, createStepExecutor };
export type { HelpTopic, HelpCategory, HelpSearchResult, HelpProgress, HelpAnalyticsEvent, HelpSettings, StepExecutionContext, StepResult };

export async function initializeHelp(): Promise<void> {
  await initializePromise;
  // A locale switch (syncHelpLocale) starts a fresh index fetch; await the
  // current one so first paint after a switch shows the right catalogue.
  if (topicLoader) await topicLoader.whenReady();
}

/** Point the browser loader at the catalogue for a shipped-selector
 *  UI language (useI18n.handleSetLanguage; boot uses storedLanguage). */
export function syncHelpLocale(language: string | null | undefined): void {
  if (!topicLoader) return;
  const locale = helpLocaleFor(language);
  if (locale !== topicLoader.getLocale()) {
    topicLoader.setLocale(locale);
  }
}
