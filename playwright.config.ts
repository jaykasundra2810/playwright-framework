import { defineConfig, devices, type PlaywrightTestConfig } from '@playwright/test';
import * as path from 'path';
import * as os from 'os';
import 'dotenv/config';

/** CPU count for worker cap (Node 18+ has availableParallelism). */
function getParallelism(): number {
  if (typeof os.availableParallelism === 'function') {
    return os.availableParallelism();
  }
  return Math.max(1, os.cpus()?.length ?? 4);
}

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 * All reports consolidated under reports/ per QA best practices.
 */
const REPORTS_DIR = 'reports';

/** Default reporters (Smart Reporter optional — it can throw ENOENT reading screenshots when tests fail in parallel). */
const reporters: PlaywrightTestConfig['reporter'] = [
  ['list'],
  ['html', { outputFolder: `${REPORTS_DIR}/html`, open: 'never' }],
  ['allure-playwright', { resultsDir: `${REPORTS_DIR}/allure-results` }],
];

if (process.env.PW_SMART_REPORTER === '1') {
  reporters.push([
    'playwright-smart-reporter',
    {
      outputFile: `${REPORTS_DIR}/smart/smart-report.html`,
      historyFile: `${REPORTS_DIR}/smart/test-history.json`,
      maxHistoryRuns: 10,
      performanceThreshold: 0.2,
      licenseKey: process.env.SMART_REPORTER_LICENSE_KEY,
      slackWebhook: process.env.SLACK_WEBHOOK_URL,
      teamsWebhook: process.env.TEAMS_WEBHOOK_URL,
      enableRetryAnalysis: true,
      enableFailureClustering: true,
      enableStabilityScore: true,
      enableGalleryView: true,
      enableComparison: true,
      enableTrendsView: true,
      enableTraceViewer: true,
      enableHistoryDrilldown: true,
      enableNetworkLogs: true,
      enableAIRecommendations: false,
      filterPwApiSteps: false,
      relativeToCwd: true,
      projectName: 'ui-tests',
      runId: process.env.GITHUB_RUN_ID,
      networkLogFilter: 'api.example.com',
      networkLogExcludeAssets: true,
      networkLogMaxEntries: 50,
      stabilityThreshold: 70,
      retryFailureThreshold: 3,
      baselineRunId: 'main-branch-baseline',
      thresholds: {
        flakinessStable: 0.1,
        flakinessUnstable: 0.3,
        performanceRegression: 0.2,
        stabilityWeightFlakiness: 0.4,
        stabilityWeightPerformance: 0.3,
        stabilityWeightReliability: 0.3,
        gradeA: 90,
        gradeB: 80,
        gradeC: 70,
        gradeD: 60,
      },
    },
  ]);
}

export default defineConfig({

  testDir: './tests',
  outputDir: `${REPORTS_DIR}/test-results`,
  globalSetup: path.resolve(process.cwd(), 'global-setup.ts'),
  globalTeardown: path.resolve(process.cwd(), 'global-teardown.ts'),
  /* Run tests in parallel (POC requirement). */
  fullyParallel: true,
  /**
   * Workers: OrangeHRM demo uses one shared Admin; many parallel browsers with the same
   * storageState can invalidate each other's server session → redirects to /auth/login mid-test.
   * Default local cap **2** keeps some parallelism without that contention. Override:
   * `set PLAYWRIGHT_WORKERS=4` (PowerShell: `$env:PLAYWRIGHT_WORKERS=4`) then `npx playwright test`.
   */
  workers: process.env.CI
    ? 2
    : process.env.PLAYWRIGHT_WORKERS
      ? parseInt(process.env.PLAYWRIGHT_WORKERS, 10) || 2
      : Math.min(2, Math.max(1, Math.floor(getParallelism() / 2))),
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  reporter: reporters,
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: 'https://opensource-demo.orangehrmlive.com',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    /* Collect trace on failure. Use trace: 'on' when debugging to capture all traces. */
    trace: 'retain-on-failure',
  },

  timeout: 300000, // 5 minutes per test (default is 30s)


  /* Configure projects for major browsers */
  projects: [
    
    {
      name: 'setup',
      testMatch: /.*authSetup\.ts/,
    },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testMatch: /login\.spec\.ts/,
    },
    {
      name: 'chromium-authenticated',
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
      testIgnore: [/authSetup\.ts/, /login\.spec\.ts/],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      testMatch: /login\.spec\.ts/,
    },
    {
      name: 'firefox-authenticated',
      use: {
        ...devices['Desktop Firefox'],
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
      testIgnore: [/authSetup\.ts/, /login\.spec\.ts/],
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      testMatch: /login\.spec\.ts/,
    },
    {
      name: 'webkit-authenticated',
      use: {
        ...devices['Desktop Safari'],
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
      testIgnore: [/authSetup\.ts/, /login\.spec\.ts/],
    }
  ]
});