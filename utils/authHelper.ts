import type { Page } from '@playwright/test';
import type { LoginCredentials } from '../dataObjects/login';
import { LoginData } from '../dataFactory/loginData';
import { UserType } from '../enums/userType';
import { LoginPage } from '../pages/loginPage';
import { DashboardPage } from '../pages/dashboardPage';
import { withLockedAuthStorageWrite } from './authStorageLock';
import { waitForFormLoaderHidden } from './elementHelper';

const AUTH_FILE = 'playwright/.auth/user.json';

const DASHBOARD_URL_RE = /dashboard/;
const AUTHENTICATED_URL_RE = /\/web\/index\.php\/(?!auth\/login)/i;
const AUTH_TIMEOUT_MS = 45000;

/**
 * Opens dashboard; if storage state is stale (session expired / kicked), logs in as Admin.
 * Used by the authenticated project page fixture so parallel workers don't fail on empty waitForURL.
 */
export async function ensureAdminDashboardOrLogin(page: Page, credentials: LoginCredentials): Promise<void> {
  await page.goto('/web/index.php/dashboard/index', { waitUntil: 'domcontentloaded', timeout: AUTH_TIMEOUT_MS });
  await waitForFormLoaderHidden(page).catch(() => {});

  const isOnDashboard = await page.waitForURL(DASHBOARD_URL_RE, { timeout: 15000 }).then(
    () => true,
    () => false,
  );
  if (isOnDashboard) return;

  const loginPage = new LoginPage(page);
  if (!page.url().includes('/auth/login')) {
    await loginPage.goto();
  }
  await loginPage.login(credentials);
  await page.waitForURL(DASHBOARD_URL_RE, { timeout: AUTH_TIMEOUT_MS });
}

/**
 * Re-authenticates as Admin and saves storage state.
 * Call this after tests that log in as a different user (e.g. addEmployee, newSystemUser)
 * to restore the shared session for subsequent tests.
 */
export async function reauthenticateAsAdmin(page: Page): Promise<void> {
  if (page.isClosed()) {
    return;
  }
  const validUser = LoginData.getData(UserType.ValidUser);
  const loginPage = new LoginPage(page);
  const dashboardPage = new DashboardPage(page);

  await waitForFormLoaderHidden(page).catch(() => {});

  if (!page.url().includes('/auth/login')) {
    await dashboardPage.logout().catch(() => loginPage.goto());
  } else {
    await loginPage.goto();
  }
  await loginPage.login(validUser);
  await page.waitForURL(AUTHENTICATED_URL_RE, { timeout: AUTH_TIMEOUT_MS });
  await withLockedAuthStorageWrite(async () => {
    await page.context().storageState({ path: AUTH_FILE });
  });
}
