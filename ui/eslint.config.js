// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from 'eslint-plugin-storybook';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import pluginReact from 'eslint-plugin-react';
import pluginReactHooks from 'eslint-plugin-react-hooks';
import pluginReactRefresh from 'eslint-plugin-react-refresh';
import eslintConfigPrettier from 'eslint-config-prettier';

export default tseslint.config(
    {
        ignores: ['dist', 'node_modules', 'eslint.config.js', 'check_nip04.cjs', 'postcss.config.js', 'run-tests.mjs', 'dev-dist', 'eslint-rules', 'test/**', 'src/tests/**', 'src/test/**', 'eval/**', 'public/polyfills/**', 'storybook-static/**', '.storybook/**', 'src/**/*.stories.tsx', 'src/**/*.stories.ts', '*.stories.tsx', '*.stories.ts', 'vite.config.ts', 'verify_build.ts', 'startup-measure.ts', 'startup.bench.ts', 'startup-measure-full.mjs', 'startup-measure.mjs', 'test-agent-connection.js', 'test-bench.bench.ts', 'test-dual-mode.js', 'test-pwa-features.js', 'vitest.config.ts', '*.bench.ts', '*.config.js', '*.mjs', 'src/tests/vitest-env.d.ts', 'src/tests/**/*', 'src/test/**/*', 'src/test/**', 'src/hooks/utils/useNostrEvents.ts'],
    },
    {
        files: ['src/**/*.{ts,tsx}'],
        plugins: {
            '@typescript-eslint': tseslint.plugin,
            react: pluginReact,
            'react-hooks': pluginReactHooks,
            'react-refresh': pluginReactRefresh,
        },
        languageOptions: {
            parser: tseslint.parser,
            parserOptions: {
                ecmaFeatures: {
                    jsx: true,
                },
                project: './tsconfig.json',
            },
            globals: {
                ...globals.browser,
                ...globals.es2020,
            },
        },
        rules: {
            ...tseslint.configs.recommendedTypeChecked.rules,
            ...tseslint.configs.stylisticTypeChecked.rules,
            ...pluginReact.configs.recommended.rules,
            ...pluginReactHooks.configs.recommended.rules,
            'react-refresh/only-export-components': [
                'warn',
                {allowConstantExport: true},
            ],
            'react/react-in-jsx-scope': 'off',
            'react/prop-types': 'off',
            'react/no-unescaped-entities': 'off',
            'react-hooks/rules-of-hooks': 'warn',
            'react-hooks/exhaustive-deps': 'warn',
            '@typescript-eslint/no-unused-vars': [
                'warn',
                {argsIgnorePattern: '^_'},
            ],
            '@typescript-eslint/no-explicit-any': 'warn',
            '@typescript-eslint/no-unsafe-assignment': 'off',
            '@typescript-eslint/no-unsafe-call': 'off',
            '@typescript-eslint/no-unsafe-member-access': 'off',
            '@typescript-eslint/no-unsafe-return': 'off',
            '@typescript-eslint/no-unsafe-argument': 'off',
            '@typescript-eslint/no-floating-promises': 'off',
        },
        settings: {
            react: {
                version: 'detect',
            },
        },
    },
    eslintConfigPrettier,
    storybook.configs['flat/recommended']
);
