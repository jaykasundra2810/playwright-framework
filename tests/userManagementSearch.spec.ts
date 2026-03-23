import { test, expect } from '../fixtures/testFixtures';

test('Verify that User Management search filters results correctly for each filter field', async ({ adminPage, newSystemUser, validUser }) => {

    let employeeName: string;

    await test.step('Navigate to Admin page and create a new system user', async () => {
        employeeName = await adminPage.createSystemUserWithRetry(newSystemUser, validUser);
    });

    await test.step('Search for a system user using the Username', async () => {
        await adminPage.resetSearchFilter();
        await adminPage.waitForSystemUsersTableLoaded();
        await adminPage.filterByUsername(newSystemUser.username);
        await adminPage.waitForSystemUsersTableLoaded();
        const isUserFound = await adminPage.isSystemUserInList(newSystemUser.username);
        expect(isUserFound).toBe(true);
    });

    await test.step('Search for a system user using the User Role', async () => {
        await adminPage.resetSearchFilter();
        await adminPage.waitForSystemUsersTableLoaded();
        await adminPage.filterByUserRole(newSystemUser.userRole);
        await adminPage.waitForUserRoleFilterResults(newSystemUser.userRole);
        const allMatch = await adminPage.doAllTableRowsMatchUserRole(newSystemUser.userRole);
        expect(allMatch).toBe(true);
    });

    await test.step('Search for a system user using the Employee Name', async () => {
        await adminPage.resetSearchFilter();
        await adminPage.waitForSystemUsersTableLoaded();
        await adminPage.filterByEmployeeName(employeeName);
        await adminPage.waitForSystemUsersTableLoaded();
        const isUserFound = await adminPage.isSystemUserInList(newSystemUser.username);
        expect(isUserFound).toBe(true);
    });

    await test.step('Search for a system user using the Status', async () => {
        await adminPage.resetSearchFilter();
        await adminPage.waitForSystemUsersTableLoaded();
        await adminPage.filterByStatus(newSystemUser.status);
        await adminPage.waitForSystemUsersTableLoaded();
        const allMatch = await adminPage.doAllTableRowsMatchStatus(newSystemUser.status);
        expect(allMatch).toBe(true);
    });

    await test.step('Search for a system user using all filter attributes', async () => {
        await adminPage.resetSearchFilter();
        await adminPage.waitForSystemUsersTableLoaded();
        const areEmpty = await adminPage.areFilterFieldsEmpty();
        expect(areEmpty).toBe(true);
        await adminPage.filterByAll({
            username: newSystemUser.username,
            userRole: newSystemUser.userRole,
            employeeName,
            status: newSystemUser.status,
        });
        await adminPage.waitForSystemUsersTableLoaded();
        const isUserFound = await adminPage.isSystemUserInList(newSystemUser.username, 15000);
        expect(isUserFound).toBe(true);
    });

    await test.step('Reset the search filter', async () => {
        await adminPage.resetSearchFilter();
        await adminPage.waitForSystemUsersTableLoaded();
        const areEmpty = await adminPage.areFilterFieldsEmpty();
        expect(areEmpty).toBe(true);
        const isShowingRecords = await adminPage.isTableShowingRecords();
        expect(isShowingRecords).toBe(true);
    });
});