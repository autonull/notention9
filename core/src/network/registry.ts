import type { Note } from '../types/index.js';
import { PrivacyError } from './networkGate.js';
import type { ShareRequest, DeliveryReceipt } from './share.js';
import type { NetworkProvider, NetworkRegistry } from './types.js';

class DefaultNetworkRegistry implements NetworkRegistry {
    private providers = new Map<string, NetworkProvider>();

    registerProvider(provider: NetworkProvider): void {
        this.providers.set(provider.id, provider);
    }

    getProvider(id: string): NetworkProvider | undefined {
        return this.providers.get(id);
    }

    getAllProviders(): NetworkProvider[] {
        return Array.from(this.providers.values());
    }

    getActiveProviders(): NetworkProvider[] {
        return this.getAllProviders().filter(p => p.enabled && p.isSupported());
    }

    /** The only publication entry point. Callers never call a provider directly. */
    async publish(note: Note, request: ShareRequest): Promise<DeliveryReceipt[]> {
        const providers = request.transport === '*'
            ? this.getActiveProviders()
            : [this.getProvider(request.transport)].filter((p): p is NetworkProvider => !!p?.enabled);

        if (providers.length === 0) {
            throw new Error(`No active provider for transport: ${request.transport}`);
        }

        return Promise.all(providers.map(provider => {
            const scoped = {...request, transport: provider.id};
            const decision = provider.canSend(note, scoped);
            if (!decision.allowed) {
                throw new PrivacyError(decision.reason);
            }
            return provider.sendShare(note, scoped);
        }));
    }
}

export const networkRegistry = new DefaultNetworkRegistry();
