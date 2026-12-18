/**
 * Resolution Strategy Registry
 * 
 * Registry for resolution strategies that determine how to select strategies for users.
 */

import { Registry, createInstanceRegistry, type Resolvable } from '../utils/Registry.js';
import type { ResolutionStrategy, ResolutionContext, ResolutionStrategyConfig, ResolvedStrategy } from './resolutionStrategy.js';
import {
    OverrideResolutionStrategy,
    ExperimentResolutionStrategy,
    RevisionResolutionStrategy,
    ManualProfileResolutionStrategy,
    PolicyResolutionStrategy,
    DefaultProfileResolutionStrategy,
    FallbackResolutionStrategy
} from './resolutionStrategy.js';
import { observeStrategySystem, EventSeverity, type StrategySystemEventAttributes } from '../observability/index.js';
import { createObservabilityWrapper, type ObservabilityWrapper } from '../utils/ObservabilityMixin.js';

// Type alias for registrable resolution strategies (avoids Resolvable's two type params)
type RegistrableResolutionStrategy = ResolutionStrategy & { 
    getDefaultConfig(): ResolutionStrategyConfig; 
    validateConfig(config: ResolutionStrategyConfig): { valid: boolean; errors: string[] } 
};

// ============================================================================
// Resolution Strategy Registry
// ============================================================================

const { registry: resolutionStrategyRegistry, get: getResolutionStrategyRegistry } = 
    createInstanceRegistry<RegistrableResolutionStrategy>('ResolutionStrategy', [
        new OverrideResolutionStrategy(),
        new ExperimentResolutionStrategy(),
        new RevisionResolutionStrategy(),
        new ManualProfileResolutionStrategy(),
        new PolicyResolutionStrategy(),
        new DefaultProfileResolutionStrategy(),
        new FallbackResolutionStrategy(),
    ]);

/** The resolution strategy registry instance */
export { resolutionStrategyRegistry };

/** Register a resolution strategy */
export function registerResolutionStrategy(strategy: RegistrableResolutionStrategy): void {
    resolutionStrategyRegistry.register(strategy);
}

/** Get all resolution strategies */
export function getAllResolutionStrategies(): RegistrableResolutionStrategy[] {
    return resolutionStrategyRegistry.getAll();
}

/** Reset the resolution strategy registry */
export function resetResolutionStrategyRegistry(): void {
    resolutionStrategyRegistry.clear();
    
    // Re-register built-in strategies in priority order (highest first)
    const builtInStrategies = [
        new OverrideResolutionStrategy(),
        new ExperimentResolutionStrategy(),
        new RevisionResolutionStrategy(),
        new ManualProfileResolutionStrategy(),
        new PolicyResolutionStrategy(),
        new DefaultProfileResolutionStrategy(),
        new FallbackResolutionStrategy(),
    ];
    
    for (const strategy of builtInStrategies) {
        resolutionStrategyRegistry.register(strategy);
    }
}

// Initialize with built-in strategies
resetResolutionStrategyRegistry();

// ============================================================================
// Resolution Engine
// ============================================================================

const observe = createObservabilityWrapper<StrategySystemEventAttributes>({
    observeFn: observeStrategySystem,
    staticAttrs: {},
    errorKey: 'strategysystem.error',
    durationKey: 'strategysystem.duration.ms',
    operationKey: 'strategysystem.operation',
});

/** Run all resolution strategies against a context */
export async function runResolutionStrategies(context: ResolutionContext): Promise<ResolvedStrategy | undefined> {
    return observe.wrapAsync<ResolvedStrategy | undefined>(
        'runResolutionStrategies', 
        { 'strategysystem.operation': 'resolveStrategy' }, 
        async () => {
            const strategies = resolutionStrategyRegistry.getAll();
            
            for (const strategy of strategies) {
                const result = await strategy.resolve(context);
                if (result) {
                    return result;
                }
            }
            return undefined;
        }
    );
}