/**
 * Profile Registry - Node.js Implementation
 * 
 * Extends the shared BaseProfileRegistry with Node.js-specific functionality:
 * - Observability integration
 * - Revision store support
 */

import { z } from 'zod';
import { observeStrategySystem, EventSeverity, type StrategySystemEventAttributes } from '../observability/index.js';
import { createObservabilityWrapper, type ObservabilityWrapper } from '../utils/ObservabilityMixin.js';
import { BaseProfileRegistry, RevisionStoreLike } from './ProfileRegistry.base.js';
import { DEFAULT_PROFILES, DEFAULT_POLICY, DEFAULT_MATCH_DISPLAY_EXPERIMENT } from './profileDefaults.js';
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
export type {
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
import type { Strategy, StrategyRegistrable, Seam, ParamSpec } from './strategy.js';
import type { ResolutionStrategy, ResolutionContext, ResolutionStrategyConfig } from './resolutionStrategy.js';
import { resolveSeamId } from '../constants/seams.js';
import { assignToVariant, matchConditions, selectProfileByPolicy } from '../utils/resolutionUtils.js';
import { Registry } from '../utils/Registry.js';

// ============================================================================
// Profile Registry (Node.js)
// ============================================================================

export class ProfileRegistry extends BaseProfileRegistry {
    private readonly observe: ObservabilityWrapper<StrategySystemEventAttributes>;
    protected revisionStore: RevisionStoreLike | null = null;

    constructor() {
        super();
        
        this.observe = createObservabilityWrapper<StrategySystemEventAttributes>({
            observeFn: observeStrategySystem,
            staticAttrs: {},
            errorKey: 'strategysystem.error',
            durationKey: 'strategysystem.duration.ms',
            operationKey: 'strategysystem.operation',
        });
    }

    // --- Observability-wrapped methods ---
    
    override registerProfile(profile: StrategyProfile): void {
        this.observe.wrap('registerProfile', { 'strategysystem.profile': profile.id }, () => {
            super.registerProfile(profile);
        });
    }

    unregisterProfile(profileId: string): void {
        this.profiles.delete(profileId);
    }

    override registerPolicy(policy: ProfilePolicy): void {
        this.observe.wrap('registerPolicy', { 'strategysystem.profile': policy.id }, () => {
            this.policies.set(policy.id, { ...policy, updatedAt: new Date().toISOString() });
        });
    }

    unregisterPolicy(policyId: string): void {
        this.policies.delete(policyId);
    }

    override registerExperiment(experiment: StrategyExperiment): void {
        this.observe.wrap('registerExperiment', { 'strategysystem.profile': experiment.id }, () => {
            this.experiments.set(experiment.id, { ...experiment, updatedAt: new Date().toISOString() });
        });
    }

    unregisterExperiment(experimentId: string): void {
        this.experiments.delete(experimentId);
    }

    // --- Policy/Experiment accessors ---
    getAllPolicies(): ProfilePolicy[] {
        return Array.from(this.policies.values());
    }
    
    getAllExperiments(): StrategyExperiment[] {
        return Array.from(this.experiments.values());
    }
    
    // --- Testing utilities ---
    clearProfiles(): void {
        this.profiles.clear();
    }
    
    clearPolicies(): void {
        this.policies.clear();
    }
    
    clearUserConfigs(): void {
        this.userConfigs.clear();
    }
    
    clearExperiments(): void {
        this.experiments.clear();
    }
    
    clearAssignments(): void {
        this.assignments.clear();
    }
    
    clearAll(): void {
        this.profiles.clear();
        this.policies.clear();
        this.userConfigs.clear();
        this.experiments.clear();
        this.assignments.clear();
    }

    // --- Revision Store ---
    setRevisionStore(store: RevisionStoreLike | null): void {
        this.revisionStore = store;
    }

    getRevisionStore(): RevisionStoreLike | null {
        return this.revisionStore;
    }

    // --- Serialization ---
    override toJSON(): {
        profiles: StrategyProfile[];
        policies: ProfilePolicy[];
        userConfigs: UserProfileConfig[];
        experiments: StrategyExperiment[];
        assignments: ExperimentAssignment[];
    } {
        return {
            profiles: Array.from(this.profiles.values()),
            policies: Array.from(this.policies.values()),
            userConfigs: Array.from(this.userConfigs.values()),
            experiments: Array.from(this.experiments.values()),
            assignments: Array.from(this.assignments.values()),
        };
    }

    // --- Static fromJSON ---
    static override fromJSON(data: {
        profiles: StrategyProfile[];
        policies: ProfilePolicy[];
        userConfigs: UserProfileConfig[];
        experiments: StrategyExperiment[];
        assignments: ExperimentAssignment[];
    }): ProfileRegistry {
        const registry = new ProfileRegistry();
        
        registry.profiles.clear();
        registry.policies.clear();
        registry.userConfigs.clear();
        registry.experiments.clear();
        registry.assignments.clear();
        
        for (const profile of data.profiles) {
            registry.profiles.set(profile.id, profile);
        }
        for (const policy of data.policies) {
            registry.policies.set(policy.id, policy);
        }
        for (const config of data.userConfigs) {
            registry.userConfigs.set(config.userId, config);
        }
        for (const experiment of data.experiments) {
            registry.experiments.set(experiment.id, experiment);
        }
        for (const assignment of data.assignments) {
            registry.assignments.set(`${assignment.experimentId}:${assignment.userId}`, assignment);
        }
        
        return registry;
    }

    // --- Async resolution with revision store ---
    async resolveStrategyWithMetaAsync<P extends object = Record<string, unknown>>(
        userId: string,
        seamRole: SeamRole,
        strategyRegistry: Registry<StrategyRegistrable>
    ): Promise<any> {
        // This would need the revision store from the StrategySystem
        // For now, delegate to the base implementation with revision store
        const context = this.buildResolutionContext(
            userId,
            seamRole,
            strategyRegistry,
            this.revisionStore ?? undefined
        );
        
        // This would use the resolution strategy registry
        // For now, return undefined to indicate not implemented
        return undefined;
    }
}

// Singleton instance for Node environment
export const profileRegistry = new ProfileRegistry();