import {defineConfig} from 'vitest/config';
import {vitestAliases} from './config/aliases.ts';
import path from 'path';

export default defineConfig({
    resolve: {
        conditions: ['browser', 'development', 'node', 'import'],
        alias: vitestAliases,
    },
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: ['./src/tests/setup.ts'],
        include: ['src/tests/**/*.test.ts', 'src/tests/**/*.test.tsx'],
        exclude: ['**/node_modules/**', '**/dist/**', 'test/**', '**/visual/**'],
        pool: 'threads',
        maxWorkers: 1,
        testTimeout: 10000,
        hookTimeout: 10000,
        sequence: {
            shuffle: true,
            seed: 42,
        },
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html'],
        },
        resolve: {
            alias: vitestAliases,
        },
    },
});