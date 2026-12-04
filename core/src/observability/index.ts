/**
 * Observability Module
 * 
 * OpenTelemetry-compatible structured events for core systems.
 * Provides zero-dependency fallback when @opentelemetry/api is not installed.
 * 
 * @example
 * ```typescript
 * import { getTracer, getMeter, observe } from '@notention/core/observability';
 * 
 * const tracer = getTracer('my-component');
 * const meter = getMeter('my-component');
 * 
 * // Structured event
 * observe('registry.register', { 'registry.name': 'strategies', 'registry.item.name': 'myStrategy' });
 * 
 * // Span-based tracing
 * const span = tracer.startSpan('operation');
 * span.setAttribute('key', 'value');
 * span.end();
 * 
 * // Metrics
 * const counter = meter.createCounter('operations');
 * counter.add(1, { 'operation': 'register' });
 * ```
 */

import type {
    ObservabilityEventAttributes,
    ObservableSpan,
    ObservableTracer,
    ObservableMeter,
    ObservabilityConfig,
    RegistryEventAttributes,
    StrategySystemEventAttributes,
    UrlRouterEventAttributes,
    BaseCommandEventAttributes,
    BaseStepExecutorEventAttributes,
} from './types.js';

import {
    EventSeverity,
    noopSpan,
    noopTracer,
    noopMeter,
    noopCounter,
    noopHistogram,
    noopGauge,
    generateTraceId,
    generateSpanId,
    nowIso,
} from './types.js';

// Re-export types
export type {
    ObservabilityEventAttributes,
    ObservableSpan,
    ObservableTracer,
    ObservableMeter,
    ObservabilityConfig,
    RegistryEventAttributes,
    StrategySystemEventAttributes,
    UrlRouterEventAttributes,
    BaseCommandEventAttributes,
    BaseStepExecutorEventAttributes,
} from './types.js';

// EventSeverity is an enum (both type and value)
export { EventSeverity } from './types.js';

export {
    noopSpan,
    noopTracer,
    noopMeter,
    noopCounter,
    noopHistogram,
    noopGauge,
    generateTraceId,
    generateSpanId,
    nowIso,
};

// ============================================================================
// Internal State
// ============================================================================

let tracerInstance: ObservableTracer | null = null;
let meterInstance: ObservableMeter | null = null;
let config: ObservabilityConfig = { serviceName: 'notention' };
let eventListeners: Array<(attrs: ObservabilityEventAttributes) => void> = [];
let initialized = false;
let initPromise: Promise<void> | null = null;

// ============================================================================
// Initialization
// ============================================================================

/** Initialize observability with optional OpenTelemetry integration */
export function initializeObservability(userConfig: Partial<ObservabilityConfig> = {}): Promise<void> {
    if (initialized) return Promise.resolve();
    if (initPromise) return initPromise;
    
    config = { ...config, ...userConfig };
    
    initPromise = (async () => {
        // Try to load OpenTelemetry if available
        try {
            // Use dynamic import for optional dependency
            const otelApi = await import('@opentelemetry/api');
            
            tracerInstance = otelApi.trace.getTracer(config.serviceName, config.serviceVersion) as unknown as ObservableTracer;
            meterInstance = otelApi.metrics.getMeter(config.serviceName, config.serviceVersion) as unknown as ObservableMeter;
            
            // Set up global error handler for span recording
            if (typeof window !== 'undefined') {
                window.addEventListener('error', (event) => {
                    const span = tracerInstance?.startSpan('unhandled-error');
                    span?.recordException(event.error ?? new Error(event.message));
                    span?.setStatus({ code: otelApi.SpanStatusCode.ERROR, message: event.message });
                    span?.end();
                });
            }
        } catch {
            // OpenTelemetry not available - use noop implementations
            tracerInstance = noopTracer;
            meterInstance = noopMeter;
        }
        
        initialized = true;
    })();
    
    return initPromise;
}

/** Get current configuration */
export function getObservabilityConfig(): ObservabilityConfig {
    return { ...config };
}

// ============================================================================
// Tracer & Meter Access
// ============================================================================

/** Get tracer instance (initializes if needed) */
export function getTracer(name?: string): ObservableTracer {
    if (!initialized) initializeObservability(); // fire and forget
    return tracerInstance ?? noopTracer;
}

/** Get meter instance (initializes if needed) */
export function getMeter(name?: string): ObservableMeter {
    if (!initialized) initializeObservability(); // fire and forget
    return meterInstance ?? noopMeter;
}

/** Get tracer instance, waiting for initialization to complete */
export async function getTracerAsync(name?: string): Promise<ObservableTracer> {
    if (!initialized) await initializeObservability();
    return tracerInstance ?? noopTracer;
}

/** Get meter instance, waiting for initialization to complete */
export async function getMeterAsync(name?: string): Promise<ObservableMeter> {
    if (!initialized) await initializeObservability();
    return meterInstance ?? noopMeter;
}

// ============================================================================
// Structured Event Emission
// ============================================================================

/** Emit a structured observability event */
export function observe(attributes: ObservabilityEventAttributes): void {
    if (!initialized) initializeObservability(); // fire and forget
    
    // Add base attributes if missing
    const enriched: ObservabilityEventAttributes = {
        ...attributes,
        'service.name': attributes['service.name'] ?? config.serviceName,
        'event.time': attributes['event.time'] ?? nowIso(),
        'event.severity': attributes['event.severity'] ?? EventSeverity.INFO,
    };
    
    // Emit to listeners
    for (const listener of eventListeners) {
        try {
            listener(enriched);
        } catch {
            // Ignore listener errors
        }
    }
    
    // Also record as span event if tracer available
    if (tracerInstance && tracerInstance !== noopTracer) {
        const span = tracerInstance.startSpan(enriched['event.name']);
        for (const [key, value] of Object.entries(enriched)) {
            if (value !== undefined) {
                span.setAttribute(key, value);
            }
        }
        span.end();
    }
}

/** Subscribe to observability events */
export function onObserve(listener: (attrs: ObservabilityEventAttributes) => void): () => void {
    eventListeners.push(listener);
    return () => {
        const idx = eventListeners.indexOf(listener);
        if (idx >= 0) eventListeners.splice(idx, 1);
    };
}

/** Create a child span from current context */
export function startSpan(name: string, attributes?: Record<string, string | number | boolean>): ObservableSpan {
    const tracer = getTracer();
    return tracer.startSpan(name, { attributes });
}

/** Run function within a span */
export function withSpan<T>(name: string, fn: (span: ObservableSpan) => T, attributes?: Record<string, string | number | boolean>): T {
    const tracer = getTracer();
    return tracer.startActiveSpan(name, fn, { attributes });
}

// ============================================================================
// Convenience Functions for Core Systems
// ============================================================================

/** Observe registry operation */
export function observeRegistry(attrs: Omit<RegistryEventAttributes, 'service.name' | 'event.time' | 'event.severity'>): void {
    observe({
        ...attrs,
        'service.name': config.serviceName,
        'event.time': nowIso(),
        'event.severity': attrs['registry.error'] ? EventSeverity.ERROR : EventSeverity.INFO,
    } as RegistryEventAttributes);
}

/** Observe StrategySystem operation */
export function observeStrategySystem(attrs: Omit<StrategySystemEventAttributes, 'service.name' | 'event.time' | 'event.severity'>): void {
    observe({
        ...attrs,
        'service.name': config.serviceName,
        'event.time': nowIso(),
        'event.severity': attrs['strategysystem.error'] ? EventSeverity.ERROR : EventSeverity.INFO,
    } as StrategySystemEventAttributes);
}

/** Observe UrlRouter operation */
export function observeUrlRouter(attrs: Omit<UrlRouterEventAttributes, 'service.name' | 'event.time' | 'event.severity'>): void {
    observe({
        ...attrs,
        'service.name': config.serviceName,
        'event.time': nowIso(),
        'event.severity': attrs['urlrouter.error'] ? EventSeverity.ERROR : EventSeverity.INFO,
    } as UrlRouterEventAttributes);
}

/** Observe BaseCommand operation */
export function observeBaseCommand(attrs: Omit<BaseCommandEventAttributes, 'service.name' | 'event.time' | 'event.severity'>): void {
    observe({
        ...attrs,
        'service.name': config.serviceName,
        'event.time': nowIso(),
        'event.severity': attrs['command.error'] ? EventSeverity.ERROR : EventSeverity.INFO,
    } as BaseCommandEventAttributes);
}

/** Observe BaseStepExecutor operation */
export function observeBaseStepExecutor(attrs: Omit<BaseStepExecutorEventAttributes, 'service.name' | 'event.time' | 'event.severity'>): void {
    observe({
        ...attrs,
        'service.name': config.serviceName,
        'event.time': nowIso(),
        'event.severity': attrs['stepexecutor.error'] ? EventSeverity.ERROR : EventSeverity.INFO,
    } as BaseStepExecutorEventAttributes);
}

// ============================================================================
// Metrics Helpers
// ============================================================================

/** Create standard metrics for a component */
export function createComponentMetrics(componentName: string) {
    const meter = getMeter(componentName);
    return {
        counter: meter.createCounter(`${componentName}.operations`, { description: `Total ${componentName} operations` }),
        histogram: meter.createHistogram(`${componentName}.duration`, { description: `${componentName} operation duration`, unit: 'ms' }),
        errorCounter: meter.createCounter(`${componentName}.errors`, { description: `${componentName} errors` }),
    };
}

/** Record operation timing */
export function recordOperationDuration(
    histogram: ReturnType<ObservableMeter['createHistogram']>,
    operation: string,
    durationMs: number,
    attributes?: Record<string, string | number | boolean>
): void {
    histogram.record(durationMs, { operation, ...attributes });
}

/** Record operation success/error */
export function recordOperationResult(
    counter: ReturnType<ObservableMeter['createCounter']>,
    errorCounter: ReturnType<ObservableMeter['createCounter']>,
    operation: string,
    success: boolean,
    attributes?: Record<string, string | number | boolean>
): void {
    if (success) {
        counter.add(1, { operation, ...attributes });
    } else {
        errorCounter.add(1, { operation, ...attributes });
    }
}

// ============================================================================
// Generic Operation Wrapper
// ============================================================================

/** Options for withObservability */
export interface WithObservabilityOptions<Attrs extends Record<string, any>> {
    /** The observe function to call (e.g., observeRegistry) */
    observeFn: (attrs: Attrs) => void;
    /** Operation name */
    operation: string;
    /** Static attributes to include in every call */
    staticAttrs?: Partial<Attrs>;
    /** Function to extract error key from attributes type */
    errorKey: keyof Attrs;
    /** Function to determine severity from error presence */
    getSeverity?: (error?: string) => EventSeverity;
    /** Optional function to extract additional attributes from the result */
    resultAttrs?: (result: any) => Partial<Attrs>;
    /** Key name for duration field (e.g., 'registry.duration.ms') */
    durationKey?: string;
    /** Key name for operation field (e.g., 'registry.operation') */
    operationKey?: string;
}

/**
 * Creates a wrapper function that automatically times execution and emits observability events.
 * 
 * @example
 * ```typescript
 * const observeOp = withObservability({
 *     observeFn: observeRegistry,
 *     operation: 'register',
 *     staticAttrs: { 'registry.name': 'myRegistry' },
 *     errorKey: 'registry.error',
 * });
 * 
 * // Usage
 * await observeOp(
 *     { 'registry.item.name': item.name },
 *     () => { this.items.set(item.name, item); }
 * );
 * ```
 */
export function withObservability<Attrs extends Record<string, any>>(
    options: WithObservabilityOptions<Attrs>
) {
    const { observeFn, operation, staticAttrs = {}, errorKey, getSeverity, resultAttrs, durationKey } = options;
    
    return async function execute<Result>(
        dynamicAttrs: Partial<Attrs>,
        fn: () => Result | Promise<Result>
    ): Promise<Result> {
        const startTime = performance.now();
        try {
            const result = await fn();
            const durationMs = performance.now() - startTime;
            observeFn({
                ...staticAttrs,
                ...dynamicAttrs,
                ...(resultAttrs ? resultAttrs(result) : {}),
                [errorKey]: undefined,
                'event.severity': getSeverity ? getSeverity(undefined) : EventSeverity.INFO,
                ...(durationKey ? { [durationKey]: durationMs } as Partial<Attrs> : {}),
            } as unknown as Attrs);
            return result;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            const durationMs = performance.now() - startTime;
            observeFn({
                ...staticAttrs,
                ...dynamicAttrs,
                [errorKey]: errorMessage,
                'event.severity': getSeverity ? getSeverity(errorMessage) : EventSeverity.ERROR,
                ...(durationKey ? { [durationKey]: durationMs } as Partial<Attrs> : {}),
            } as unknown as Attrs);
            throw error;
        }
    };
}

/**
 * Synchronous version of withObservability.
 */
export function withObservabilitySync<Attrs extends Record<string, any>>(
    options: WithObservabilityOptions<Attrs>
) {
    const { observeFn, operation, staticAttrs = {}, errorKey, getSeverity, resultAttrs, durationKey } = options;
    
    return function execute<Result>(
        dynamicAttrs: Partial<Attrs>,
        fn: () => Result,
        resultAttrsOverride?: (result: Result) => Partial<Attrs>
    ): Result {
        const startTime = performance.now();
        try {
            const result = fn();
            const durationMs = performance.now() - startTime;
            
            // Compute result attributes
            let resultAttrsObj: Partial<Attrs> = {};
            if (resultAttrsOverride) {
                resultAttrsObj = resultAttrsOverride(result);
            } else if (resultAttrs) {
                resultAttrsObj = resultAttrs(result);
            }
            
            observeFn({
                ...staticAttrs,
                ...dynamicAttrs,
                ...resultAttrsObj,
                [errorKey]: undefined,
                'event.severity': getSeverity ? getSeverity(undefined) : EventSeverity.INFO,
                ...(durationKey ? { [durationKey]: durationMs } as Partial<Attrs> : {}),
            } as unknown as Attrs);
            return result;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            const durationMs = performance.now() - startTime;
            observeFn({
                ...staticAttrs,
                ...dynamicAttrs,
                [errorKey]: errorMessage,
                'event.severity': getSeverity ? getSeverity(errorMessage) : EventSeverity.ERROR,
                ...(durationKey ? { [durationKey]: durationMs } as Partial<Attrs> : {}),
            } as unknown as Attrs);
            throw error;
        }
    };
}

/**
 * Creates a simple timing wrapper for functions that don't need full observability.
 * Returns [result, durationMs].
 */
export function timeFn<T>(fn: () => T): [T, number] {
    const startTime = performance.now();
    const result = fn();
    return [result, performance.now() - startTime];
}

/**
 * Async version of timeFn.
 */
export async function timeFnAsync<T>(fn: () => Promise<T>): Promise<[T, number]> {
    const startTime = performance.now();
    const result = await fn();
    return [result, performance.now() - startTime];
}