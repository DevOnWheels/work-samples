import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import globals from 'globals';

export default defineConfig([
    // Build output is generated code and must not be linted.
    globalIgnores(['**/dist/']),

    // ESLint's recommended rules for every JavaScript file.
    js.configs.recommended,

    // Code that runs in the browser: the scripts of each work sample.
    {
        files: ['web/*/assets/scripts/**/*.js', 'templates/*/assets/scripts/**/*.js'],
        languageOptions: { globals: globals.browser },
    },

    // Code that runs in Node: tooling, configs and tests.
    {
        files: ['scripts/**/*.js', '*.config.js', 'web/*/*.config.js', 'templates/*/*.config.js', '**/*.test.js'],
        languageOptions: { globals: globals.node },
    },
]);
