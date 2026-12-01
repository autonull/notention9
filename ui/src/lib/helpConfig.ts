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

const helpEngineConfig: HelpEngineConfig = {
  topicsPath: 'core/src/help/topics',
  defaultLocale: 'en',
  supportedLocales: ['en'],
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
}