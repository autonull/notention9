/**
 * StrategySystem - Unified Strategy/Profile/Resolution System
 * 
 * Encapsulates all strategy, profile, and resolution logic in a single class.
 * Eliminates circular dependencies and provides a single import point.
 * 
 * @example
 * ```typescript
 * const strategySystem = new StrategySystem();
 * strategySystem.registerStrategy(myStrategy);
 * const resolved = await strategySystem.resolveStrategy('user1', 'match');
 * ```
 */

import { z } from 'zod';
import { Registry, createInstanceRegistry, Resolvable } from '../utils/Registry.js';
import { Plugin } from '../utils/BasePlugin.js';
import { observeStrategySystem, EventSeverity, type StrategySystemEventAttributes } from '../observability/index.js';
import { createObservabilityWrapper, type ObservabilityWrapper } from '../utils/ObservabilityMixin.js';

// Re-export types
export type {
    StrategyRegistrable,
    Strategy,
    Seam,
    SeamRole,
    ParamSpec
} from './strategy.js';
export type {
    StrategyProfile,
    ProfilePolicy,
    UserProfileConfig,
    UserStrategyOverrides,
    StrategyExperiment,
    ExperimentAssignment,
    ResolutionReason,
    ResolvedStrategy
} from './profileTypes.js';
export type { ResolutionStrategy, ResolutionContext, ResolutionStrategyConfig } from './resolutionStrategy.js';

// Import concrete types for implementation
import type {
    StrategyProfile,
    ProfilePolicy,
    UserProfileConfig,
    UserStrategyOverrides,
    StrategyExperiment,
    ExperimentAssignment,
    ResolutionReason,
    ResolvedStrategy,
    SeamRole
} from './profileTypes.js';
import type { Strategy, Seam, ParamSpec, StrategyRegistrable } from './strategy.js';
import type { ResolutionStrategy, ResolutionContext, ResolutionStrategyConfig } from './resolutionStrategy.js';
import { resolveSeamId } from '../constants/seams.js';
import { assignToVariant, matchConditions, selectProfileByPolicy } from '../utils/resolutionUtils.js';

import { ProfileRegistry } from './ProfileRegistry.js';
import { 
    resolutionStrategyRegistry,
    resetResolutionStrategyRegistry,
    runResolutionStrategies
} from './ResolutionStrategyRegistry.js';

// ============================================================================
// Strategy Registry (local to StrategySystem)
// ============================================================================

const strategyRegistry = new Registry<StrategyRegistrable>({ 
    errorPrefix: 'StrategySystem' 
});

/** Register a strategy */
export function registerStrategy(strategy: StrategyRegistrable): void {
    strategyRegistry.register(strategy);
}

/** Get a strategy by ID */
export function getStrategy(strategyId: string): StrategyRegistrable | undefined {
    return strategyRegistry.get(strategyId);
}

/** Get all strategies for a seam */
export function getStrategiesForSeam(seamId: string): StrategyRegistrable[] {
    return strategyRegistry.getAll().filter(s => s.seam.id === seamId);
}

/** List all strategy names */
export function listStrategies(): string[] {
    return strategyRegistry.listNames();
}

/** Clear all strategies (for testing) */
export function clearStrategies(): void {
    strategyRegistry.clear();
}

// ============================================================================
// StrategySystem
// ============================================================================

export class StrategySystem {
    readonly strategies = strategyRegistry;
    readonly resolution = resolutionStrategyRegistry;
    readonly profiles: ProfileRegistry;
    readonly revisionStore: ProfileRegistry['revisionStore'];
    
    private readonly observe: ObservabilityWrapper<StrategySystemEventAttributes>;

    constructor() {
        this.profiles = new ProfileRegistry();
        this.revisionStore = null;
        
        this.observe = createObservabilityWrapper<StrategySystemEventAttributes>({
            observeFn: observeStrategySystem,
            staticAttrs: {},
            errorKey: 'strategysystem.error',
            durationKey: 'strategysystem.duration.ms',
            operationKey: 'strategysystem.operation',
        });
    }

    // --- Strategy Registration ---
    registerStrategy(strategy: StrategyRegistrable): void {
        this.observe.wrap('registerStrategy', { 'strategysystem.strategy': strategy.name }, () => {
            this.strategies.register(strategy);
        });
    }

    unregisterStrategy(strategyId: string): void {
        this.strategies.unregister(strategyId);
    }

    getStrategy(strategyId: string): StrategyRegistrable | undefined {
        return this.strategies.get(strategyId);
    }

    getStrategiesForSeam(seamId: string): StrategyRegistrable[] {
        return this.strategies.getAll().filter(s => s.seam.id === seamId);
    }

    // --- Profile Management (delegated) ---
    registerProfile(profile: StrategyProfile): void { this.profiles.registerProfile(profile); }
    unregisterProfile(profileId: string): void { this.profiles.unregisterProfile(profileId); }
    getProfile(profileId: string): StrategyProfile | undefined { return this.profiles.getProfile(profileId); }
    getAllProfiles(): StrategyProfile[] { return this.profiles.getAllProfiles(); }

    registerPolicy(policy: ProfilePolicy): void { this.profiles.registerPolicy(policy); }
    unregisterPolicy(policyId: string): void { this.profiles.unregisterPolicy(policyId); }
    getPolicy(policyId: string): ProfilePolicy | undefined { return this.profiles.getPolicy(policyId); }
    getAllPolicies(): ProfilePolicy[] { return this.profiles.getAllPolicies(); }

    setUserConfig(config: UserProfileConfig): void { this.profiles.setUserConfig(config); }
    getUserConfig(userId: string): UserProfileConfig { return this.profiles.getUserConfig(userId); }

    registerExperiment(experiment: StrategyExperiment): void { this.profiles.registerExperiment(experiment); }
    unregisterExperiment(experimentId: string): void { this.profiles.unregisterExperiment(experimentId); }
    getExperiment(experimentId: string): StrategyExperiment | undefined { return this.profiles.getExperiment(experimentId); }
    getAllExperiments(): StrategyExperiment[] { return this.profiles.getAllExperiments(); }

    setAssignment(experimentId: string, userId: string, assignment: ExperimentAssignment): void {
        this.profiles.setAssignment(experimentId, userId, assignment);
    }
    getAssignment(experimentId: string, userId: string): ExperimentAssignment | undefined {
        return this.profiles.getAssignment(experimentId, userId);
    }

    // --- Resolution ---
    buildResolutionContext(
        userId: string,
        seamRole: SeamRole,
        includeRevisionStrategies = true
    ): ResolutionContext {
        return this.observe.wrap('buildResolutionContext', { 'strategysystem.userId': userId, 'strategysystem.seam': seamRole }, () => {
            const userConfig = this.profiles.getUserConfig(userId);
            const userProfile = userConfig?.activeProfileId ? this.profiles.getProfile(userConfig.activeProfileId) : undefined;
            // Note: experimentId is not in UserProfileConfig; experiments are managed separately
            const activeExperiment = undefined;
            const activeAssignment = undefined;

            return {
                userId,
                seamRole,
                seamId: resolveSeamId(seamRole),
                userConfig,
                profiles: new Map(this.profiles.getAllProfiles().map(p => [p.id, p])),
                policies: new Map(this.profiles.getAllPolicies().map(p => [p.id, p])),
                experiments: new Map(this.profiles.getAllExperiments().map(e => [e.id, e])),
                assignments: new Map(Array.from(this.profiles['assignments'].values()).map(a => [`${a.experimentId}:${a.userId}`, a])),
                strategyRegistry: this.strategies,
                revisionStore: this.profiles.getRevisionStore(),
            };
        });
    }

    /**
     * Asynchronous resolution (full, includes revision layer)
     */
    async resolveStrategy<P extends object = Record<string, unknown>>(
        userId: string,
        seamRole: SeamRole
    ): Promise<ResolvedStrategy<P> | undefined> {
        return this.observe.wrapAsync('resolveStrategy', { 'strategysystem.userId': userId, 'strategysystem.seam': seamRole }, async () => {
            const context = this.buildResolutionContext(userId, seamRole, true);
            
            // Use the resolution strategy registry's resolveAll for first-match semantics
            const result = await this.resolution.resolveAll<ResolutionContext, ResolvedStrategy<P>>(
                context,
                (s: ResolutionStrategy) => s.name !== 'revision'
            );
            // Type assertion to work around TypeScript inference issue
            return result as ResolvedStrategy<P> | undefined;
        });
    }

    /**
     * Synchronous resolution (backward compatible, skips revision layer)
     */
    resolveStrategySync<P extends object = Record<string, unknown>>(
        userId: string,
        seamRole: SeamRole
    ): ResolvedStrategy<P> | undefined {
        return this.observe.wrap('resolveStrategySync', { 'strategysystem.userId': userId, 'strategysystem.seam': seamRole }, () => {
            const context = this.buildResolutionContext(userId, seamRole, false);
            
            const strategies = this.resolution.getAll()
                .filter((s: ResolutionStrategy) => s.appliesTo(context.seamRole) && s.name !== 'revision');
            for (const strategy of strategies) {
                const result = strategy.resolve(context);
                if (result) {
                    return result as ResolvedStrategy<P>;
                }
            }
            return undefined;
        });
    }

    // --- Serialization ---
    toJSON(): {
        profiles: StrategyProfile[];
        policies: ProfilePolicy[];
        userConfigs: UserProfileConfig[];
        experiments: StrategyExperiment[];
        assignments: ExperimentAssignment[];
        strategies: string[];
    } {
        return this.observe.wrap('toJSON', {}, () => ({
            ...this.profiles.toJSON(),
            strategies: this.strategies.listNames(),
        }));
    }

    static fromJSON(data: {
        profiles: StrategyProfile[];
        policies: ProfilePolicy[];
        userConfigs: UserProfileConfig[];
        experiments: StrategyExperiment[];
        assignments: ExperimentAssignment[];
        strategies?: string[];
    }): StrategySystem {
        const system = new StrategySystem();
        
        for (const profile of data.profiles) {
            system.profiles.registerProfile(profile);
        }
        for (const policy of data.policies) {
            system.profiles.registerPolicy(policy);
        }
        for (const config of data.userConfigs) {
            system.profiles.setUserConfig(config);
        }
        for (const experiment of data.experiments) {
            system.profiles.registerExperiment(experiment);
        }
        for (const assignment of data.assignments) {
            system.profiles.setAssignment(assignment.experimentId, assignment.userId, assignment);
        }
        
        return system;
    }

    // --- Reset for testing ---
    reset(): void {
        this.observe.wrap('reset', {}, () => {
            this.strategies.clear();
            this.profiles.reset();
            resetResolutionStrategyRegistry();
        });
    }

    // --- Set revision store ---
    setRevisionStore(store: ProfileRegistry['revisionStore']): void {
        this.profiles.setRevisionStore(store);
    }
}

// ============================================================================
// Singleton Instance
// ============================================================================

import { getSingleton, resetSingleton } from '../utils/singleton.js';

export function getStrategySystem(): StrategySystem {
    return getSingleton(StrategySystem, () => new StrategySystem());
}

export function resetStrategySystemForTesting(): void {
    const system = getSingleton(StrategySystem, () => null as any);
    if (system) {
        system.reset();
        resetSingleton(StrategySystem);
    }
}