/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import tailwindcss from "@tailwindcss/vite";
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
const dirname = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

// Vitest (especially Storybook browser tests) extends this config and starts its own
// Vite server. laravel-vite-plugin would then overwrite and later delete public/hot,
// so Laravel would load Inertia from the Vitest graph and /app would stay blank.
const laravelHotFile = process.env.VITEST
  ? path.join(dirname, 'node_modules/.cache/vitest-laravel.hot')
  : undefined;

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  plugins: [laravel({
    input: [
      'resources/css/app.css',
      'resources/js/app.js',
      'resources/js/admin-inertia.jsx',
      'resources/js/admin-intro.jsx',
      'resources/js/ingredient-analyzer.jsx',
      'resources/js/auth-login.jsx',
      'resources/js/auth-join.jsx',
      'resources/js/auth-join-verify.jsx',
      'resources/js/auth-welcome.jsx',
      'resources/js/auth-portal-choice.jsx',
      'resources/js/auth-sign-out.jsx',
      'resources/js/consultation-crafted-for-you.jsx',
    ],
    refresh: true,
    ...(laravelHotFile ? { hotFile: laravelHotFile } : {}),
  }), react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.join(dirname, 'src'),
    },
  },
  server: {
    cors: true,
    watch: {
      ignored: ['**/storage/framework/views/**']
    }
  },
  test: {
    projects: [{
      extends: true,
      test: {
        name: 'unit',
        environment: 'node',
        include: ['resources/js/**/*.{test,spec}.{js,jsx,ts,tsx}'],
        exclude: ['**/*.stories.*', '**/node_modules/**'],
      },
    }, {
      extends: true,
      plugins: [
      // The plugin will run tests for the stories defined in your Storybook config
      // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
      storybookTest({
        configDir: path.join(dirname, '.storybook')
      })],
      test: {
        name: 'storybook',
        browser: {
          enabled: true,
          headless: true,
          provider: playwright({}),
          instances: [{
            browser: 'chromium'
          }]
        }
      }
    }]
  }
});
