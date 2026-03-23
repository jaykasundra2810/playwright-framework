import { test, expect } from '../fixtures/testFixtures';
import { waitForPageStable } from '../utils/elementHelper';

test('Verify that a new system user can be created and can log in with the assigned credentials', async ({
    loginPage, dashboardPage, adminPage, newSystemUser, page, validUser,
    sessionRestorer: _sessionRestorer
}) => {
    await test.step('Add new System user details, save, and verify user appears in user List', async() => {
        await adminPage.createSystemUserWithRetry(newSystemUser, validUser);
    });

    await test.step('Logout, login as new system user, and verify Admin access', async() => {
        await dashboardPage.logout();
        await expect(page).toHaveTitle(/OrangeHRM/);
        await loginPage.login({username: newSystemUser.username, password: newSystemUser.password});
        await expect(page).toHaveURL(/dashboard/);

        await waitForPageStable(page);
        expect(await dashboardPage.canAccessAdminPage()).toBe(true);
        expect(await dashboardPage.canAccessPimPage()).toBe(true);
        expect(await dashboardPage.canAccessRecruitmentPage()).toBe(true);
    });
})