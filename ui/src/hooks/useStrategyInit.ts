import {useEffect} from 'react';
import {initializeStrategySystem} from './useStrategyResolver';
import {Logger} from '@notention/core/utils';

/**
 * Initialize the strategy system on app startup
 * Registers UI strategies with core registry and sets up default profiles
 */
export function useStrategyInit(): void {
    useEffect(() => {
        let mounted = true;
        
        async function init() {
            try {
                await initializeStrategySystem();
                if (mounted) {
                    Logger.getInstance().info('[StrategySystem] Initialized successfully');
                }
            } catch (err) {
                Logger.getInstance().error('[StrategySystem] Initialization failed:', err as Error);
            }
        }
        
        init();
        
        return () => {
            mounted = false;
        };
    }, []);
}