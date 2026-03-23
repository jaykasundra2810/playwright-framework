import { test, expect } from '../fixtures/testFixtures';

test.describe('Login', () => {
  test('Verify that an error message is shown when logging in with invalid credentials', async ({ loginPage, invalidUser }) => {
    await loginPage.goto();
    await loginPage.login(invalidUser);
    const error = await loginPage.getErrorMessage();
    expect(error).toContain('Invalid credentials');
  });

  test('Verify that valid credentials log the user in and redirect to the dashboard', async ({ loginPage, validUser, page }) => {
    await loginPage.goto();
    await loginPage.login(validUser);
    await page.waitForURL(/dashboard/);
    await expect(page).toHaveURL(/dashboard/);
  });

  test('Verify that logout returns the user to the login page', async ({ loginPage, validUser, dashboardPage, page }) => {
    await loginPage.goto();
    await loginPage.login(validUser);
    await page.waitForURL(/dashboard/);
    await dashboardPage.logout();
    await expect(page).toHaveTitle(/OrangeHRM/);
  });
});