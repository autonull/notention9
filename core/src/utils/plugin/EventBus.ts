import { Logger } from '../logging.js';

interface EventListenerEntry {
    handler: (data: any) => void | Promise<void>;
    priority: number;
    pluginId: string;
}

/**
 * Event bus for plugin system - handles event emission, subscription, and priority ordering.
 */
export class EventBus {
    private eventListeners = new Map<string, EventListenerEntry[]>();
    private readonly logger = Logger.create('EventBus');

    /** Subscribe to an event with optional priority */
    on(event: string, handler: (data: any) => void | Promise<void>, priority: number = 0, pluginId: string = 'core'): () => void {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, []);
        }

        const listeners = this.eventListeners.get(event)!;
        listeners.push({ handler, priority, pluginId });
        listeners.sort((a, b) => a.priority - b.priority);

        return () => {
            const idx = listeners.findIndex(l => l.handler === handler);
            if (idx >= 0) listeners.splice(idx, 1);
        };
    }

    /** Emit an event to all subscribers */
    async emit(event: string, data?: any): Promise<void> {
        const listeners = this.eventListeners.get(event) ?? [];
        for (const listener of listeners) {
            try {
                await listener.handler(data);
            } catch (error) {
                this.logger.error(`Error in event handler for ${event}:`, error as Error);
            }
        }
    }

    /** Subscribe to an event once */
    once(event: string, handler: (data: any) => void | Promise<void>, pluginId: string = 'core'): () => void {
        const wrapper = async (data: any) => {
            await handler(data);
            off();
        };

        const off = this.on(event, wrapper, 0, pluginId);
        return off;
    }

    /** Remove all listeners for an event */
    removeAllListeners(event: string): void {
        this.eventListeners.delete(event);
    }

    /** Get listener count for an event */
    listenerCount(event: string): number {
        return this.eventListeners.get(event)?.length ?? 0;
    }

    /** Check if event has listeners */
    hasListeners(event: string): boolean {
        return (this.eventListeners.get(event)?.length ?? 0) > 0;
    }
}