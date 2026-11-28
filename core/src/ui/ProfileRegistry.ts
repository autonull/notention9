/**
 * Profile Registry
 * 
 * Manages strategy profiles, policies, experiments, and user configurations.
 */

import { z } from 'zod';
import { observeStrategySystem, EventSeverity, type StrategySystemEventAttributes } from '../observability/index.js';
import { createObservabilityWrapper, type ObservabilityWrapper } from '../utils/ObservabilityMixin.js';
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
import { DEFAULT_PROFILES, DEFAULT_POLICY, DEFAULT_MATCH_DISPLAY_EXPERIMENT } from './profileDefaults.js';
import { RevisionStoreLike } from './ProfileRegistry.base.js';

// ============================================================================
// Profile Registry
// ============================================================================

export class ProfileRegistry {
    protected profiles = new Map<string, StrategyProfile>();
    protected policies = new Map<string, ProfilePolicy>();
    protected userConfigs = new Map<string, UserProfileConfig>();
    protected experiments = new Map<string, StrategyExperiment>();
    protected assignments = new Map<string, ExperimentAssignment>();
    private readonly observe: ObservabilityWrapper<StrategySystemEventAttributes>;

    constructor() {
        for (const profile of DEFAULT_PROFILES) {
            this.profiles.set(profile.id, profile);
        }
        this.policies.set(DEFAULT_POLICY.id, DEFAULT_POLICY);
        this.experiments.set(DEFAULT_MATCH_DISPLAY_EXPERIMENT.id, DEFAULT_MATCH_DISPLAY_EXPERIMENT);

        this.observe = createObservabilityWrapper<StrategySystemEventAttributes>({
            observeFn: observeStrategySystem,
            staticAttrs: {},
            errorKey: 'strategysystem.error',
            durationKey: 'strategysystem.duration.ms',
            operationKey: 'strategysystem.operation',
        });
    }

    reset(): void {
        this.observe.wrap('reset', {}, () => {
            this.profiles.clear();
            this.policies.clear();
            this.userConfigs.clear();
            this.experiments.clear();
            this.assignments.clear();
            
            for (const profile of DEFAULT_PROFILES) {
                this.profiles.set(profile.id, profile);
            }
            this.policies.set(DEFAULT_POLICY.id, DEFAULT_POLICY);
            this.experiments.set(DEFAULT_MATCH_DISPLAY_EXPERIMENT.id, DEFAULT_MATCH_DISPLAY_EXPERIMENT);
        });
    }

    // --- Profiles ---
    registerProfile(profile: StrategyProfile): void {
        this.observe.wrap('registerProfile', { 'strategysystem.profile': profile.id }, () => {
            this.profiles.set(profile.id, profile);
        });
    }

    unregisterProfile(profileId: string): void {
        this.profiles.delete(profileId);
    }

    getProfile(profileId: string): StrategyProfile | undefined {
        return this.profiles.get(profileId);
    }

    getAllProfiles(): StrategyProfile[] {
        return Array.from(this.profiles.values());
    }

    // --- Policies ---
    registerPolicy(policy: ProfilePolicy): void {
        this.policies.set(policy.id, policy);
    }

    unregisterPolicy(policyId: string): void {
        this.policies.delete(policyId);
    }

    getPolicy(policyId: string): ProfilePolicy | undefined {
        return this.policies.get(policyId);
    }

    getAllPolicies(): ProfilePolicy[] {
        return Array.from(this.policies.values());
    }

    // --- User Configs ---
    setUserConfig(config: UserProfileConfig): void {
        this.userConfigs.set(config.userId, config);
    }

    getUserConfig(userId: string): UserProfileConfig {
        let config = this.userConfigs.get(userId);
        if (!config) {
            const defaultProfile = this.getDefaultProfile();
            config = {
                userId,
                activeProfileId: defaultProfile?.id ?? 'default',
                overrides: {
                    userId,
                    overrides: {},
                    updatedAt: new Date().toISOString(),
                },
                manualMode: false,
                updatedAt: new Date().toISOString(),
            };
            this.userConfigs.set(userId, config);
        }
        return config;
    }

    getDefaultProfile(): StrategyProfile | undefined {
        return Array.from(this.profiles.values()).find(p => p.isDefault) ?? DEFAULT_PROFILES[0];
    }

    // --- Experiments ---
    registerExperiment(experiment: StrategyExperiment): void {
        this.experiments.set(experiment.id, experiment);
    }

    unregisterExperiment(experimentId: string): void {
        this.experiments.delete(experimentId);
    }

    getExperiment(experimentId: string): StrategyExperiment | undefined {
        return this.experiments.get(experimentId);
    }

    getAllExperiments(): StrategyExperiment[] {
        return Array.from(this.experiments.values());
    }

    // --- Assignments ---
    setAssignment(experimentId: string, userId: string, assignment: ExperimentAssignment): void {
        this.assignments.set(`${experimentId}:${userId}`, assignment);
    }

    getAssignment(experimentId: string, userId: string): ExperimentAssignment | undefined {
        return this.assignments.get(`${experimentId}:${userId}`);
    }

    // --- Serialization ---
    toJSON(): {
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

    // --- Revision Store ---
    protected revisionStore: RevisionStoreLike | null = null;

    setRevisionStore(store: RevisionStoreLike | null): void {
        this.revisionStore = store;
    }

    getRevisionStore(): RevisionStoreLike | null {
        return this.revisionStore;
    }
}