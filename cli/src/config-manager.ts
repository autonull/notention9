import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { cosmiconfig } from 'cosmiconfig';
import Conf from 'conf';
import { z } from 'zod';
import { type LLMProviderConfig } from './providers/base.js';
import { ProviderFactory } from './providers/factory.js';

export type { LLMProviderConfig };

// Define configuration schema
const ConfigSchema = z.object({
  provider: z.string().default('ollama'),
  model: z.string().optional(),
  baseURL: z.string().optional(),
  apiKey: z.string().optional(),
  temperature: z.number().min(0).max(2).default(0.7),
  maxTokens: z.number().positive().default(2000),
  // Add provider-specific fields as needed
  additionalProperties: z.record(z.string(), z.unknown()).optional(),
});

export type AppConfig = z.infer<typeof ConfigSchema>;

// Configuration manager class
export class ConfigManager {
  private static readonly CONFIG_NAME = 'notention';
  
  private store: Conf<AppConfig>;
  private explorer: ReturnType<typeof cosmiconfig>;

  constructor() {
    // Initialize persistent config store
    this.store = new Conf<AppConfig>({
      projectName: 'notention',
      defaults: {
        provider: 'ollama',
        temperature: 0.7,
        maxTokens: 2000,
      },
    });

    // Initialize cosmiconfig for file-based configs (JSON/JS/TS only - no YAML dependency)
    this.explorer = cosmiconfig(ConfigManager.CONFIG_NAME, {
      searchPlaces: [
        `${ConfigManager.CONFIG_NAME}.config.json`,
        `${ConfigManager.CONFIG_NAME}.config.js`,
        `${ConfigManager.CONFIG_NAME}.config.ts`,
        'config.json',
        '.notentionrc',
        '.notentionrc.json',
      ],
      loaders: {
        '.json': (filepath: string) => {
          const content = fs.readFileSync(filepath, 'utf8');
          return JSON.parse(content);
        },
        '.js': (filepath: string) => import(pathToFileURL(filepath).href),
        '.ts': (filepath: string) => import(pathToFileURL(filepath).href),
      },
    });
  }

  /**
   * Load configuration from all sources with priority:
   * 1. CLI arguments (highest)
   * 2. Environment variables
   * 3. Configuration files
   * 4. Persistent store
   * 5. Defaults (lowest)
   */
  async loadConfig(cliArgs: Partial<LLMProviderConfig> = {}): Promise<AppConfig> {
    // Start with defaults
    let config: AppConfig = {
      provider: 'ollama',
      temperature: 0.7,
      maxTokens: 2000,
    };

    // Merge with persistent store
    const storedConfig = this.getAll();
    config = { ...config, ...storedConfig };

    // Search for config files
    try {
      const result = await this.explorer.search();
      if (result && result.config) {
        config = { ...config, ...result.config };
      }
    } catch (error) {
      console.warn(`Warning: Could not load config file: ${(error as Error).message}`);
    }

    // Apply environment variables
    config = {
      ...config,
      provider: process.env.LLM_PROVIDER || config.provider,
      model: process.env.LLM_MODEL || config.model,
      baseURL: process.env.LLM_BASE_URL || config.baseURL,
      apiKey: process.env.LLM_API_KEY || process.env.OPENAI_API_KEY || config.apiKey,
      temperature: parseFloat(process.env.LLM_TEMPERATURE || '') || config.temperature,
      maxTokens: parseInt(process.env.LLM_MAX_TOKENS || '') || config.maxTokens,
    };

    // Apply CLI arguments (highest priority)
    Object.entries(cliArgs).forEach(([key, value]) => {
      if (value !== undefined) {
        (config as any)[key] = value;
      }
    });

    // Apply provider default model if not set
    if (!config.model && config.provider) {
      config.model = ProviderFactory.getDefaultModel(config.provider);
    }

    // Validate the final configuration
    try {
      return ConfigSchema.parse(config);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const messages = error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
        throw new Error(`Configuration validation failed: ${messages}`);
      }
      throw error;
    }
  }

  /**
   * Save configuration to persistent store
   */
  saveConfig(config: Partial<AppConfig>): void {
    Object.entries(config).forEach(([key, value]) => {
      if (value !== undefined) {
        this.store.set(key, value);
      }
    });
  }

  /**
   * Get all configuration values from persistent store
   */
  getAll(): AppConfig {
    return { ...this.store.store };
  }

  /**
   * Reset configuration to defaults
   */
  reset(): void {
    this.store.clear();
  }

  /**
   * Get default model for a provider (delegates to ProviderFactory)
   */
  getDefaultModel(provider: string): string {
    return ProviderFactory.getDefaultModel(provider);
  }

  /**
   * Validate configuration and provide helpful error messages
   */
  validateConfig(config: AppConfig): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!config.model) {
      errors.push('Model name is required');
    }

    // Provider-specific validation
    if (config.provider === 'openai' && !config.apiKey) {
      if (!config.baseURL?.includes('localhost')) {
        errors.push('OpenAI API key is required (set LLM_API_KEY or OPENAI_API_KEY)');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

// Export singleton instance
export const configManager = new ConfigManager();