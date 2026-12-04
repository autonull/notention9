import { z } from 'zod';
import { McpToolRegistry } from '../McpToolRegistry.js';
import { BasePlugin } from '../BasePlugin.js';
import { LlmPropertyExtractor } from '../../intelligence/LlmPropertyExtractor.js';

export class IntelligencePlugin extends BasePlugin {
    name = 'intelligence';
    version = '1.0.0';
    private extractor = new LlmPropertyExtractor();

    protected async registerTools(): Promise<void> {
        this.registerTool({
            name: 'extract_semantics',
            description: 'Extract semantic properties from text using an LLM',
            schema: z.object({
                text: z.string()
            }),
            handler: async ({ text }) => {
                const properties = await this.extractor.extract(text);
                return { properties, count: properties.length };
            }
        });
    }
}
