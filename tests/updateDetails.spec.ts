import { test, expect } from '../fixtures/testFixtures';

test('Verify that personal details can be updated on My Info and saved correctly', async ({ dashboardPage, myInfoPage, personalDetails, page }) => {

    await test.step('Navigate to My Info page, update the personal details and save it.', async() => {
        await dashboardPage.redirectToMyInfo();
        await myInfoPage.updatePersonalDetails(personalDetails);
        const popupText = await myInfoPage.getPopUpText();
        expect(popupText).toContain('Success');
    });

    await test.step('Verify Personal Details form contains updated user details', async () => {
        const isUpdated = await myInfoPage.isPersonalDetailsUpdated(personalDetails);
        expect(isUpdated).toBe(true);
    });

    
});
