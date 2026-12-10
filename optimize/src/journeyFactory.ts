/**
 * Journey Factory - Eliminates boilerplate in journey definitions
 * Provides composable builders for common journey patterns
 */

import type { JourneySpec, Step, Target, AriaRole } from './journey.js';
import type { Note, AppSettings } from '@notention/core';

export interface SeedOptions {
    notes?: Note[] | undefined;
    settings?: Partial<AppSettings> | undefined;
}

export interface StepBuilderOptions {
    waitTimeout?: number | undefined;
    captureLabel?: string | undefined;
}

/**
 * Creates a seed step with common defaults
 */
export function seedStep(options: SeedOptions = {}): Step {
    return { kind: 'seed', notes: options.notes ?? [], settings: options.settings ?? {} };
}

/**
 * Creates a navigate step
 */
export function navigateStep(hash: string): Step {
    return { kind: 'navigate', hash };
}

/**
 * Creates an act step with common target types
 */
export function actStep(target: Target, action: 'click' | 'fill' | 'press' | 'select', value?: string): Step {
    return { kind: 'act', target, action, value };
}

/**
 * Creates a waitForState step with defaults
 */
export function waitStep(path: string, equals: unknown, timeoutMs = 5000): Step {
    return { kind: 'waitForState', path, equals, timeoutMs };
}

/**
 * Creates an assertState step
 */
export function assertStep(path: string, equals: unknown): Step {
    return { kind: 'assertState', path, equals };
}

/**
 * Creates an assertVisible step
 */
export function assertVisibleStep(target: Target): Step {
    return { kind: 'assertVisible', target };
}

/**
 * Creates a capture step
 */
export function captureStep(label: string): Step {
    return { kind: 'capture', label };
}

/**
 * Creates an assertNoConsoleErrors step
 */
export function assertNoConsoleErrorsStep(): Step {
    return { kind: 'assertNoConsoleErrors' };
}

/**
 * Creates a script step
 */
export function scriptStep(code: string): Step {
    return { kind: 'script', code };
}

/**
 * Builds a journey with fluent API
 */
export class JourneyBuilder {
    private spec: Partial<JourneySpec> = { steps: [] };

    id(id: string): this {
        this.spec.id = id;
        return this;
    }

    version(version: number): this {
        this.spec.version = version;
        return this;
    }

    intent(intent: string): this {
        this.spec.intent = intent;
        return this;
    }

    journeysTouched(...journeys: string[]): this {
        this.spec.journeysTouched = journeys;
        return this;
    }

    seed(options: SeedOptions = {}): this {
        this.spec.seed = { notes: options.notes ?? [], settings: options.settings ?? {} };
        return this;
    }

    step(step: Step): this {
        (this.spec.steps as Step[]).push(step);
        return this;
    }

    seedStep(options: SeedOptions = {}): this {
        return this.step(seedStep(options));
    }

    navigate(hash: string): this {
        return this.step(navigateStep(hash));
    }

    act(target: Target, action: 'click' | 'fill' | 'press' | 'select', value?: string): this {
        return this.step(actStep(target, action, value));
    }

    wait(path: string, equals: unknown, timeoutMs?: number): this {
        return this.step(waitStep(path, equals, timeoutMs));
    }

    assert(path: string, equals: unknown): this {
        return this.step(assertStep(path, equals));
    }

    assertVisible(target: Target): this {
        return this.step(assertVisibleStep(target));
    }

    capture(label: string): this {
        return this.step(captureStep(label));
    }

    assertNoConsoleErrors(): this {
        return this.step(assertNoConsoleErrorsStep());
    }

    script(code: string): this {
        return this.step(scriptStep(code));
    }

    status(status: 'draft' | 'ready'): this {
        this.spec.status = status;
        return this;
    }

    build(): JourneySpec {
        if (!this.spec.id) throw new Error('Journey id required');
        if (!this.spec.version) throw new Error('Journey version required');
        if (!this.spec.intent) throw new Error('Journey intent required');
        if (!this.spec.seed) throw new Error('Journey seed required');
        if (!this.spec.status) throw new Error('Journey status required');
        if (!this.spec.steps || this.spec.steps.length === 0) throw new Error('Journey must have at least one step');
        
        // Prepend seed step if not already present
        const hasSeedStep = this.spec.steps.some(s => s.kind === 'seed');
        if (this.spec.seed && !hasSeedStep) {
            this.spec.steps.unshift(seedStep(this.spec.seed));
        }
        
        return this.spec as JourneySpec;
    }
}

/**
 * Creates a new journey builder
 */
export function journey(): JourneyBuilder {
    return new JourneyBuilder();
}

/**
 * Common journey patterns
 */
export const patterns = {
    /**
     * Standard: seed -> action -> wait -> assert -> capture
     */
    actionFlow(
        id: string,
        intent: string,
        seed: SeedOptions,
        steps: {
            action: Step;
            waitPath?: string | undefined;
            waitEquals?: unknown | undefined;
            waitTimeout?: number | undefined;
            assertPath?: string | undefined;
            assertEquals?: unknown | undefined;
            captureLabel?: string | undefined;
        }[],
        settings?: Partial<AppSettings>
    ): JourneySpec {
        const builder = journey().id(id).intent(intent).version(1).status('ready');
        
        if (seed.notes || seed.settings || settings) {
            builder.seed({ ...seed, settings: { ...settings, ...seed.settings } });
        } else {
            builder.seed({ notes: [], settings });
        }

        for (const s of steps) {
            builder.step(s.action);
            if (s.waitPath) builder.wait(s.waitPath, s.waitEquals ?? true, s.waitTimeout);
            if (s.assertPath) builder.assert(s.assertPath, s.assertEquals ?? true);
            if (s.captureLabel) builder.capture(s.captureLabel);
        }

        return builder.build();
    },

    /**
     * Keyboard flow: seed -> press -> wait -> fill -> press -> wait -> assert -> capture
     */
    keyboardFlow(
        id: string,
        intent: string,
        seed: SeedOptions,
        keySequence: { target: Target; value: string }[],
        waitPath: string,
        waitEquals: unknown,
        captureLabel: string,
        settings?: Partial<AppSettings>
    ): JourneySpec {
        const builder = journey().id(id).intent(intent).version(1).status('ready');
        builder.seed({ ...seed, settings });

        for (const k of keySequence) {
            builder.act(k.target, 'press', k.value);
        }

        builder.wait(waitPath, waitEquals).assert(waitPath, waitEquals).capture(captureLabel);
        return builder.build();
    },

    /**
     * Navigation flow: seed -> navigate -> action -> wait -> assert -> capture
     */
    navigationFlow(
        id: string,
        intent: string,
        seed: SeedOptions,
        hash: string,
        action: Step,
        waitPath: string,
        waitEquals: unknown,
        captureLabel: string,
        settings?: Partial<AppSettings>
    ): JourneySpec {
        return journey()
            .id(id)
            .intent(intent)
            .version(1)
            .status('ready')
            .seed({ ...seed, settings })
            .navigate(hash)
            .step(action)
            .wait(waitPath, waitEquals)
            .assert(waitPath, waitEquals)
            .capture(captureLabel)
            .build();
    },

    /**
     * Help system flow: seed -> navigate to help -> act -> wait -> assert -> capture
     */
    helpFlow(
        id: string,
        intent: string,
        hash: string,
        actions: Step[],
        waitPath: string,
        waitEquals: unknown,
        captureLabel: string,
        settings?: Partial<AppSettings>
    ): JourneySpec {
        const builder = journey().id(id).intent(intent).version(1).status('ready');
        builder.seed({ notes: [], settings });
        builder.navigate(hash);
        for (const a of actions) builder.step(a);
        builder.wait(waitPath, waitEquals).assert(waitPath, waitEquals).capture(captureLabel);
        return builder.build();
    },
};

/**
 * Creates a journey spec with a common seed pattern
 */
export function createJourney(
    id: string,
    intent: string,
    seed: SeedOptions,
    steps: Step[],
    version = 1,
    status: 'draft' | 'ready' = 'ready'
): JourneySpec {
    return {
        id,
        version,
        intent,
        journeysTouched: [],
        seed: { notes: seed.notes ?? [], settings: seed.settings ?? {} },
        steps: [seedStep(seed), ...steps],
        status,
    };
}

import { registerJourney } from './registry.js';

/**
 * Registers a journey with the registry
 */
export function register(journey: JourneySpec): void {
    registerJourney(journey);
}

/**
 * Helper to create a target object
 */
export function makeTarget(
    type: 'testId' | 'role' | 'label',
    value: string,
    options?: { modal?: string; exact?: boolean; name?: string | RegExp }
): Target {
    if (type === 'testId') return { testId: value, modal: options?.modal };
    if (type === 'role') return { role: value as AriaRole, name: options?.name ?? '', exact: options?.exact, modal: options?.modal };
    return { label: value, modal: options?.modal };
}