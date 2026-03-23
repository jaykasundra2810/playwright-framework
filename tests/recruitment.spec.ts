import { CandidateData } from '../dataFactory/candidateData';
import { test, expect } from '../fixtures/testFixtures';

test('Verify recruitment candidate flow: add, view, search, edit, and delete', async ({ dashboardPage, recruitmentPage, newCandidate, page }) => {
    
    const updatedCandidate = CandidateData.getData();

    await test.step('Navigate to Recruitment page', async () => {
        await dashboardPage.redirectToRecruitment();
        await expect(page).toHaveURL(/recruitment/);
    });

    await test.step('Click Add button and verify Add Candidate form is displayed', async () => {
        await recruitmentPage.clickOnAdd();
        await expect(page).toHaveURL(/recruitment\/addCandidate/);
    });

    await test.step('Fill mandatory fields, save, and verify success message and Candidate Profile displayed', async () => {
        await recruitmentPage.addCandidateDetails(newCandidate);
        const popupText = await recruitmentPage.getPopUpText();
        expect(popupText).toContain('Success');
        await recruitmentPage.waitForPageReady();
        const isProfileDisplayed = await recruitmentPage.isCandidateProfileDisplayed(
            newCandidate.firstName,
            newCandidate.lastName
        );
        expect(isProfileDisplayed).toBe(true);
    });

    await test.step('Click Candidates tab and verify Candidate List is displayed', async () => {
        await recruitmentPage.navigateToCandidatesList();
        await expect(page).toHaveURL(/recruitment\/viewCandidates/);
    });

    await test.step('Search for the newly added candidate and verify table contains the result', async () => {
        await recruitmentPage.searchCandidateByName(newCandidate.firstName);
        expect(await recruitmentPage.isCandidateRowVisible(newCandidate.firstName, newCandidate.lastName)).toBe(true);
    });

    await test.step('Click View icon and verify Candidate Profile is displayed', async () => {
        await recruitmentPage.clickViewIconForCandidate(newCandidate.firstName, newCandidate.lastName);
        const isProfileDisplayed = await recruitmentPage.isCandidateProfileDisplayed(
            newCandidate.firstName,
            newCandidate.lastName
        );
        expect(isProfileDisplayed).toBe(true);
    });

    await test.step('Click Edit radio button and verify form is enabled and Save button is displayed', async () => {
        await recruitmentPage.clickEditRadio();
        const isSaveVisible = await recruitmentPage.isSaveButtonVisible();
        expect(isSaveVisible).toBe(true);
    });

    await test.step('Update candidate details, save, and verify success and updated details displayed', async () => {
        await recruitmentPage.updateCandidateDetails({
            firstName: updatedCandidate.firstName,
            lastName: updatedCandidate.lastName,
            email: updatedCandidate.email,
        });
        const popupText = await recruitmentPage.getPopUpText();
        expect(popupText).toContain('Success');
        const isProfileDisplayed = await recruitmentPage.isCandidateProfileDisplayed(
            updatedCandidate.firstName,
            updatedCandidate.lastName
        );
        expect(isProfileDisplayed).toBe(true);
    });

    await test.step('Click Candidates tab and search for the updated candidate', async () => {
        await recruitmentPage.navigateToCandidatesList();
        await recruitmentPage.searchCandidateByName(updatedCandidate.firstName);
        expect(await recruitmentPage.isCandidateRowVisible(updatedCandidate.firstName, updatedCandidate.lastName)).toBe(true);
    });

    await test.step('Click Delete icon and verify confirmation popup', async () => {
        await recruitmentPage.clickDeleteIconForCandidate(updatedCandidate.firstName, updatedCandidate.lastName);
        await recruitmentPage.waitForDeleteConfirmationVisible();
    });
    
    await test.step('Click Yes, Delete and verify success and candidate removed from list', async () => {
        await recruitmentPage.confirmDelete();
        const popupText = await recruitmentPage.getPopUpText();
        expect(popupText).toContain('Success');
        await recruitmentPage.resetSearchFilter();
        const isStillInList = await recruitmentPage.isCandidateInList(updatedCandidate.firstName, updatedCandidate.lastName);
        expect(isStillInList).toBe(false);
    });
});
