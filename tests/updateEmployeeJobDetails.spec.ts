import { test, expect } from '../fixtures/testFixtures';

test('Verify that an admin can update employee job details and the employee sees them after login', async ({
    loginPage, dashboardPage, myInfoPage, addEmployeePage, pimPage, newEmployee, jobDetails, page,
    sessionRestorer: _sessionRestorer
}) => {

    let selectedJobDetails: { jobTitle?: string; employmentStatus?: string; jobCategory?: string };
  
    await test.step('Add new employee with login details and search for that employee', async () => {
        await dashboardPage.redirectToPim();
        await pimPage.clickOnAdd();
        await addEmployeePage.addEmployeeDetails(newEmployee);
        const popupText = await addEmployeePage.getPopUpText();
        expect(popupText).toContain('Success');
        await addEmployeePage.navigateToEmployeeList();

        await pimPage.searchEmployeeByName(newEmployee.firstName, newEmployee.lastName);
        const isPresent = await pimPage.isEmployeeInList(newEmployee.firstName, newEmployee.lastName);
        expect(isPresent).toBe(true);
    });

    await test.step('Edit Job details', async () => {
        await pimPage.clickEditIconForEmployee(newEmployee.firstName, newEmployee.lastName);
        await pimPage.navigateToJobTab();
        selectedJobDetails = await pimPage.updateJobDetails(jobDetails);  
        expect(await pimPage.getPopUpText()).toContain('Success');
    });

    await test.step('Admin logs out and Login as the employee', async () => {
        await dashboardPage.logout();
        await loginPage.login({ username: newEmployee.username, password: newEmployee.password });
        await page.waitForURL(/dashboard/, { timeout: 10000 }); 
        await expect(page).toHaveURL(/dashboard/);
    });

    await test.step('Verify job details in My Info', async () => {
        await dashboardPage.redirectToMyInfo();
        await myInfoPage.navigateToJobTab();
        
        expect(await myInfoPage.verifyJobDetailsMatch(selectedJobDetails!)).toBe(true);
    });

});