import { defineConfig } from '@playwright/test';

const runningURL = process.env.PLAYWRIGHT_TALL_URL;
const baseURL = runningURL ?? 'http://127.0.0.1:4340';

export default defineConfig({
    testDir: './tests/Tall',
    outputDir: './test-results/tall',
    forbidOnly: Boolean(process.env.CI),
    workers: 2,
    timeout: 60_000,
    reporter: 'list',
    use: {
        baseURL,
        trace: 'retain-on-failure',
        launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE },
    },
    webServer: runningURL
        ? undefined
        : {
              command: 'php artisan serve --host=127.0.0.1 --port=4340 --tries=1',
              url: new URL('/up', baseURL).href,
              reuseExistingServer: false,
          },
});
