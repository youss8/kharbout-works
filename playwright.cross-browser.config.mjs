import { defineConfig } from '@playwright/test';
import workbench from './playwright.workbench.config.mjs';

export default defineConfig({
    testDir: workbench.testDir,
    forbidOnly: Boolean(process.env.CI),
    workers: 2,
    reporter: 'list',
    outputDir: './test-results/cross-browser',
    grep: /the two Workbench previews match|command palette resolves every intent|CV modes and private employer override/,
    use: { baseURL: workbench.use.baseURL, trace: 'retain-on-failure' },
    projects: ['chromium', 'firefox', 'webkit'].map((browserName) => ({
        name: 'workbench-' + browserName,
        use: { browserName },
    })),
    webServer: workbench.webServer,
});
