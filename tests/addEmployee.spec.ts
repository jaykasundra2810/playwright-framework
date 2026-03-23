import { test, expect } from '../fixtures/testFixtures';
import { waitForPageStable } from '../utils/elementHelper';

test('Verify that a new employee appears in the list and has no Admin access when logged in', async ({
    loginPage, dashboardPage, pimPage, addEmployeePage, newEmployee, page,
    sessionRestorer: _sessionRestorer
}) => {
    await test.step('Navigate to PIM and open Add Employee form', async() => {
        await dashboardPage.redirectToPim();
        await pimPage.clickOnAdd();
    })

    await test.step('Add new employee details, save, and verify employee appears in Employee List', async() => {
        await addEmployeePage.addEmployeeDetails(newEmployee);
        const popupText = await addEmployeePage.getPopUpText();
        expect(popupText).toContain("Success");
        await addEmployeePage.navigateToEmployeeList();

        await pimPage.searchEmployeeByName(newEmployee.firstName, newEmployee.lastName, newEmployee.middleName);
        const isPresent = await pimPage.isEmployeeInList(newEmployee.firstName, newEmployee.lastName);
        expect(isPresent).toBe(true);
    })

    await test.step('Logout, login as new employee, and verify no Admin access', async() => {
        await dashboardPage.logout();
        await expect(page).toHaveTitle(/OrangeHRM/);
        await loginPage.login({username: newEmployee.username, password: newEmployee.password});
        await expect(page).toHaveURL(/dashboard/);

        const hasAdmin = await dashboardPage.hasAdminAccess();
        expect(hasAdmin).toBe(false);

    })
})