import type { HelpTopic, HelpEngineConfig, HelpSearchResult, HelpCategory, ContextualTrigger } from '../types/help.js';
import { isBrowser } from '../utils/platform.js';
import { HelpEngine } from './HelpEngine.js';

export interface TopicLoaderOptions {
  config: HelpEngineConfig;
  baseUrl?: string;
}

export class TopicLoader {
  private engine: HelpEngine | null = null;
  private cache: Map<string, HelpTopic> = new Map();
  private loading: Map<string, Promise<HelpTopic | null>> = new Map();
  private baseUrl: string;
  private locale: string;
  private topicIndex: Array<{ id: string; title: string; category: string; description: string; tags: string[]; estimatedTimeMinutes: number; difficulty: 'beginner' | 'intermediate' | 'advanced'; relatedTopics: string[]; version: number; locale: string; steps: any[] }> = [];
  private categories: HelpCategory[] = [];
  private indexPromise: Promise<void> | null = null;
  private indexListeners = new Set<() => void>();

  constructor(options: TopicLoaderOptions) {
    if (!isBrowser) {
      this.engine = new HelpEngine(options.config);
    }
    this.baseUrl = options.baseUrl ?? '';
    this.locale = options.config.defaultLocale ?? 'en';
  }

  async initialize(): Promise<void> {
    if (this.engine) {
      await this.engine.initialize();
      this.topicIndex = this.engine.getAllTopics().map(t => ({
        id: t.id,
        title: t.title,
        category: t.category,
        description: t.description,
        tags: t.tags || [],
        estimatedTimeMinutes: t.estimatedTimeMinutes,
        difficulty: t.difficulty,
        relatedTopics: t.relatedTopics || [],
        version: t.version,
        locale: t.locale,
        steps: t.steps,
      }));
      this.categories = this.engine.getCategories();
      this.indexPromise = Promise.resolve();
      this.notifyIndexChange();
    } else {
      this.indexPromise = this.fetchTopicIndex();
      await this.indexPromise;
      this.notifyIndexChange();
    }
  }

  /** Subscribe to catalogue (re)loads: initial fetch and locale switches. */
  onIndexChange(listener: () => void): () => void {
    this.indexListeners.add(listener);
    return () => { this.indexListeners.delete(listener); };
  }

  private notifyIndexChange(): void {
    this.indexListeners.forEach(listener => listener());
  }

  /** Resolves when the current locale's topic index has landed. */
  whenReady(): Promise<void> {
    return this.indexPromise ?? Promise.resolve();
  }

  private async fetchIndex(locale: string): Promise<typeof this.topicIndex> {
    const response = await fetch(`${this.baseUrl}/topics/${locale}/index.json`);
    if (!response.ok) {
      throw new Error(`Failed to load topic index: ${response.statusText}`);
    }
    return response.json();
  }

  private async fetchTopicIndex(): Promise<void> {
    try {
      // Per-topic fallback (HelpEngine parity): the default-locale catalogue
      // is the base; a localized catalogue overrides entries it ships.
      const base = await this.fetchIndex('en').catch(() => null);
      const localized = this.locale === 'en' ? null : await this.fetchIndex(this.locale).catch(() => null);
      const byId = new Map<string, (typeof this.topicIndex)[number]>();
      // Index entries carry no steps (metadata only), but readers treat
      // them as HelpTopic fallbacks — normalize to an empty array so no
      // consumer dereferences undefined on a catalogue switch (#52).
      for (const topic of base ?? []) byId.set(topic.id, {...topic, steps: topic.steps ?? []});
      for (const topic of localized ?? []) byId.set(topic.id, {...topic, steps: topic.steps ?? []});
      this.topicIndex = [...byId.values()];

      const categoryMap = new Map<string, { id: string; name: string; description: string; icon: string; order: number; topicIds: string[] }>();
      for (const topic of this.topicIndex) {
        if (!categoryMap.has(topic.category)) {
          categoryMap.set(topic.category, { 
            id: topic.category, 
            name: topic.category, 
            description: '',
            icon: '',
            order: categoryMap.size,
            topicIds: [] 
          });
        }
        categoryMap.get(topic.category)!.topicIds.push(topic.id);
      }
      this.categories = Array.from(categoryMap.values());
    } catch (error) {
      console.error('Failed to fetch topic index:', error);
      this.topicIndex = [];
      this.categories = [];
    }
  }

  // Public API matching HelpEngine
  getAllTopics(): HelpTopic[] {
    // Load all topics if not already cached
    const uncached = this.topicIndex.filter(t => !this.cache.has(t.id));
    if (uncached.length > 0) {
      Promise.all(uncached.map(t => this.loadTopic(t.id))).catch(console.error);
    }
    return this.topicIndex.map(t => this.cache.get(t.id) || t as HelpTopic);
  }

  getCategories(): HelpCategory[] {
    return this.categories;
  }

  getTopic(topicId: string): HelpTopic | undefined {
    // Return cached full topic, or index entry as fallback
    return this.cache.get(topicId) || this.topicIndex.find(t => t.id === topicId);
  }

  search(query: string, options?: { category?: string; limit?: number }): HelpSearchResult[] {
    const lowerQuery = query.toLowerCase();
    let results = this.topicIndex.filter(t => 
      t.title.toLowerCase().includes(lowerQuery) ||
      t.description.toLowerCase().includes(lowerQuery) ||
      t.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
    );

    if (options?.category) {
      results = results.filter(t => t.category === options.category);
    }

    if (options?.limit) {
      results = results.slice(0, options.limit);
    }

    return results.map(t => ({
      topicId: t.id,
      title: t.title,
      category: t.category,
      snippet: t.description,
      score: 1,
      matchedTags: t.tags.filter(tag => tag.toLowerCase().includes(lowerQuery)),
    }));
  }

  getRelatedTopics(topicId: string, limit = 5): HelpTopic[] {
    const topic = this.topicIndex.find(t => t.id === topicId);
    if (!topic) return [];
    
    return this.topicIndex
      .filter(t => t.id !== topicId && t.category === topic.category)
      .slice(0, limit)
      .map(t => this.cache.get(t.id) || t as HelpTopic);
  }

  getAllTriggers(): ContextualTrigger[] {
    return [];
  }

  // Load full topic from cache or fetch
  async loadTopic(topicId: string): Promise<HelpTopic | null> {
    // Readers (getTopic/getAllTopics) key the cache by bare topicId;
    // a locale-prefixed key here made every cache lookup miss.
    const cacheKey = topicId;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    if (this.loading.has(cacheKey)) {
      return this.loading.get(cacheKey)!;
    }

    const promise = this.fetchTopic(topicId);
    this.loading.set(cacheKey, promise);

    try {
      const topic = await promise;
      if (topic) {
        this.cache.set(cacheKey, topic);
      }
      return topic;
    } finally {
      this.loading.delete(cacheKey);
    }
  }

  private async fetchTopic(topicId: string): Promise<HelpTopic | null> {
    if (this.engine) {
      const topic = this.engine.getTopic(topicId);
      if (topic) {
        return topic;
      }
    }

    try {
      let response = await fetch(`${this.baseUrl}/topics/${this.locale}/${topicId}.json`);
      // Topics the localized catalogue does not ship fall back to the
      // default-locale copy (catalogue merge in fetchTopicIndex).
      if (response.status === 404 && this.locale !== 'en') {
        response = await fetch(`${this.baseUrl}/topics/en/${topicId}.json`);
      }
      if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error(`Failed to load topic: ${response.statusText}`);
      }
      const topic = await response.json() as HelpTopic;
      return topic;
    } catch (error) {
      console.error(`Failed to fetch topic ${topicId}:`, error);
      return null;
    }
  }

  async preloadTopics(topicIds: string[]): Promise<void> {
    await Promise.all(topicIds.map(id => this.loadTopic(id)));
  }

  async preloadCategory(categoryId: string): Promise<void> {
    if (this.engine) {
      const topics = this.engine.getTopicsByCategory(categoryId);
      await this.preloadTopics(topics.map(t => t.id));
    }
  }

  getEngine(): HelpEngine | null {
    return this.engine;
  }

  setLocale(locale: string): void {
    if (locale === this.locale) return;
    if (this.engine && this.engine.config.supportedLocales.includes(locale)) {
      this.locale = locale;
      this.cache.clear();
    } else if (!this.engine) {
      this.locale = locale;
      this.cache.clear();
      this.indexPromise = this.fetchTopicIndex();
      void this.indexPromise.then(() => this.notifyIndexChange());
    }
  }

  getLocale(): string {
    return this.locale;
  }

  clearCache(): void {
    this.cache.clear();
  }

  getCachedTopics(): HelpTopic[] {
    return Array.from(this.cache.values());
  }
}

export async function createTopicLoader(config: Partial<HelpEngineConfig> = {}): Promise<TopicLoader> {
  const loader = new TopicLoader({
    config: {
      topicsPath: config.topicsPath ?? 'core/src/help/topics',
      defaultLocale: config.defaultLocale ?? 'en',
      supportedLocales: config.supportedLocales ?? ['en'],
      searchIndexPath: config.searchIndexPath,
      videoBaseUrl: config.videoBaseUrl,
    },
  });
  await loader.initialize();
  return loader;
}