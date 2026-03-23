import { test, expect } from '../fixtures/testFixtures';
import { PROFILE_PICTURE_PATH } from '../config/testDataPaths';

test('Verify that the user can add or update their profile picture in My Info', async ({ dashboardPage, myInfoPage, page }) => {

    await test.step('Navigate to My Info page, update the profile picture and save it.', async() => {
        await dashboardPage.redirectToMyInfo();
        await expect(page).toHaveURL(/viewPersonalDetails/);
        await myInfoPage.changeProfilePicture();
        expect(await myInfoPage.isChangeProfilePictureSectionVisible()).toBe(true);
        await myInfoPage.uploadProfilePicture(PROFILE_PICTURE_PATH);
        const popupText = await myInfoPage.getPopUpText();
        expect(popupText).toContain('Success');  
    });

    await test.step('Verify profile picture updated in My Info and Account Menu', async() => {
        expect(await myInfoPage.isProfilePictureVisible()).toBe(true);
        expect(await dashboardPage.isProfilePictureInAccountMenuVisible()).toBe(true);
    });

});