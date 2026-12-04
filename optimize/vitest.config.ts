import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
    test: {
        globals: true,
        environment: 'node',
        globalSetup: [path.resolve(__dirname, '../core/src/test-utils/globalSetup.ts')],
        setupFiles: [path.resolve(__dirname, '../core/src/test-utils/vitestSetup.ts')],
        passWithNoTests: true,
        testTimeout: 300000,
        pool: 'forks',
        fileParallelism: true,
        localStorage: { file: '.vitest-localstorage' },
    },
    resolve: {
        alias: {
            '@notention/core': path.resolve(__dirname, '../core/src/index.ts'),
            '@notention/core/constants/paths': path.resolve(__dirname, '../core/src/constants/paths.ts'),
            '@notention/core/constants/seams': path.resolve(__dirname, '../core/src/constants/seams.ts'),
            '@notention/core/constants/storageKeys': path.resolve(__dirname, '../core/src/constants/storageKeys.ts'),
            '@notention/core/constants/strategyParams': path.resolve(__dirname, '../core/src/constants/strategyParams.ts'),
            '@notention/core/telemetry': path.resolve(__dirname, '../core/src/telemetry/index.ts'),
            '@notention/core/storage': path.resolve(__dirname, '../core/src/storage/index.ts'),
            '@notention/core/config': path.resolve(__dirname, '../core/src/config/index.ts'),
            '@notention/core/suggestions': path.resolve(__dirname, '../core/src/suggestions/index.ts'),
            '@notention/core/extraction': path.resolve(__dirname, '../core/src/extraction/index.ts'),
            '@notention/core/eval': path.resolve(__dirname, '../core/src/eval/index.ts'),
            '@notention/core/ontology': path.resolve(__dirname, '../core/src/ontology/index.ts'),
            '@notention/core/ui': path.resolve(__dirname, '../core/src/ui/index.ts'),
            '@notention/core/notes': path.resolve(__dirname, '../core/src/notes/index.ts'),
            '@notention/core/matching': path.resolve(__dirname, '../core/src/matching/index.ts'),
            '@notention/core/patternRecognition': path.resolve(__dirname, '../core/src/patternRecognition/index.ts'),
            '@notention/core/security': path.resolve(__dirname, '../core/src/security/index.ts'),
            '@notention/core/skills': path.resolve(__dirname, '../core/src/skills/index.ts'),
            '@notention/core/utils': path.resolve(__dirname, '../core/src/utils/index.ts'),
            '@notention/core/routing': path.resolve(__dirname, '../core/src/routing/index.ts'),
        },
    },
});