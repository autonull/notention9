/**
 * Shared Resolution Utilities
 * Eliminates duplication of assignToVariant, matchConditions, resolveSeamId
 * across ProfileRegistry and resolutionStrategy
 */

import type { StrategyExperiment, ExperimentAssignment, ProfilePolicy, UserProfileConfig, SeamRole } from '../ui/profileTypes.js';
import type { ProfileRegistry } from '../ui/ProfileRegistry.js';
import type { LiveContext } from '../ui/resolutionStrategy.js';

/**
 * Assign user to experiment variant using weighted random selection
 */
export function assignToVariant(experiment: StrategyExperiment, userId: string): ExperimentAssignment {
    const rand = Math.random();
    let cumulative = 0;

    for (const variant of experiment.variants) {
        cumulative += variant.weight;
        if (rand <= cumulative) {
            return {
                experimentId: experiment.id,
                userId,
                variantId: variant.id,
                assignedAt: new Date().toISOString(),
                exposureCount: 0,
                lastExposureAt: new Date().toISOString(),
            };
        }
    }

    // Fallback to first variant
    const firstVariant = experiment.variants[0];
    if (!firstVariant) throw new TypeError("Cannot read properties of undefined (reading 'id')");
    return {
        experimentId: experiment.id,
        userId,
        variantId: firstVariant.id,
        assignedAt: new Date().toISOString(),
        exposureCount: 0,
        lastExposureAt: new Date().toISOString(),
    };
}

/**
 * Condition value vs context value: an array condition is a subset test
 * (every required item present in the context array); a scalar condition
 * against an array context is a membership test. Reference equality made
 * array conditions (e.g. a11yConstraints: ['screen-reader']) unmatchable.
 */
export function conditionMatches(expected: unknown, actual: unknown): boolean {
    if (Array.isArray(expected)) return Array.isArray(actual) && expected.every(v => (actual as unknown[]).includes(v));
    if (Array.isArray(actual)) return (actual as unknown[]).includes(expected);
    return actual === expected;
}

/**
 * Match policy conditions against user context (static) or live context (dynamic)
 */
export function matchConditions(
    conditions: Record<string, unknown>,
    config: UserProfileConfig,
    profiles: Map<string, any> | ProfileRegistry,
    liveContext?: LiveContext
): boolean {
    // Prefer live context for dynamic conditions (device, connectivity, modality, etc.)
    if (liveContext) {
        const liveContextMap: Record<string, unknown> = {
            device: liveContext.device,
            connectivity: liveContext.connectivity,
            modality: liveContext.modality,
            expertise: liveContext.expertise,
            theme: liveContext.theme,
            density: liveContext.density,
            language: liveContext.language,
            a11yConstraints: liveContext.a11yConstraints,
            viewport: liveContext.viewport,
            reducedMotion: liveContext.reducedMotion,
            highContrast: liveContext.highContrast,
            rtl: liveContext.rtl,
        };
        
        for (const [key, value] of Object.entries(conditions)) {
            if (!conditionMatches(value, liveContextMap[key])) {
                return false;
            }
        }
        return true;
    }
    
    // Fallback to static profile context
    const activeProfile = 'getProfile' in profiles
        ? profiles.getProfile(config.activeProfileId)
        : profiles.get(config.activeProfileId);
    const context = activeProfile?.context ?? {};

    for (const [key, value] of Object.entries(conditions)) {
        if (!conditionMatches(value, context[key])) {
            return false;
        }
    }
    return true;
}

/**
 * Select profile by policy rules (priority order)
 */
export function selectProfileByPolicy(
    policy: ProfilePolicy,
    config: UserProfileConfig,
    profiles: Map<string, any> | ProfileRegistry,
    liveContext?: LiveContext
): any | undefined {
    const sortedRules = [...policy.rules].sort((a, b) => a.priority - b.priority);

    for (const rule of sortedRules) {
        if (matchConditions(rule.conditions, config, profiles, liveContext)) {
            return 'getProfile' in profiles
                ? profiles.getProfile(rule.profileId)
                : profiles.get(rule.profileId);
        }
    }

    return 'getProfile' in profiles
        ? profiles.getProfile(policy.fallbackProfileId)
        : profiles.get(policy.fallbackProfileId);
}

/**
 * Build resolution reason object
 */
export function createResolutionReason(
    kind: 'override' | 'experiment' | 'revision' | 'manual-profile' | 'policy' | 'default-profile' | 'fallback',
    details: Record<string, unknown>
): { kind: string } & Record<string, unknown> {
    return { kind, ...details };
}