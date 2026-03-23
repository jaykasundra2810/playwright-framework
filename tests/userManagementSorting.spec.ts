import { test, expect } from '../fixtures/testFixtures';
import { isArraySortedAscending, isArraySortedDescending } from '../utils/sortValidation';

test('Verify that User Management table sorting works correctly for all sortable columns', async ({ dashboardPage, adminPage, page }) => {

    await test.step('Navigate to admin and Verify User Management page is displayed', async () => {
        await dashboardPage.redirectToAdmin();
        await expect(page).toHaveURL(/admin\/viewSystemUsers/);
    });

    await test.step('Reset filters and ensure the System Users table has rows', async () => {
        await adminPage.resetSearchFilter();
        await adminPage.waitForSystemUsersTableLoaded();
        expect(await adminPage.hasSystemUsersInTable()).toBe(true);
    });

    const columns = ['Username', 'User Role', 'Employee Name', 'Status'] as const;

    for (const col of columns) {
        await test.step(`Apply ascending sort on ${col} column and verify table displays results in ascending order`, async () => {
            await adminPage.sortByColumn(col, 'asc');
            await adminPage.waitForSystemUsersTableLoaded();
            const values = await adminPage.getSystemUsersColumnValues(col);
            expect(values.length).toBeGreaterThan(0);
            expect(isArraySortedAscending(values, col), `Column=${col} ascending values (first 25): ${values.slice(0, 25).join(', ')}`).toBe(true);
        });

        await test.step(`Apply descending sort on ${col} column and verify table displays results in descending order`, async () => {
            await adminPage.sortByColumn(col, 'desc');
            await adminPage.waitForSystemUsersTableLoaded();
            const values = await adminPage.getSystemUsersColumnValues(col);
            expect(values.length).toBeGreaterThan(0);
            expect(isArraySortedDescending(values, col), `Column=${col} descending values (first 25): ${values.slice(0, 25).join(', ')}`).toBe(true);
        });
    }

});
