import { test, expect } from '../fixtures/testFixtures';

test('Verify that qualifications can be added under My Info and display correctly in each section', async ({ dashboardPage, myInfoPage, qualificationsPage, page, workExperience, education, skills, languages, license, attachment }) => {

    await test.step('Navigate to My Info page, click on Qualifications tab and verify user is redirected to Qualifications', async() => {
        await dashboardPage.redirectToMyInfo();
        await expect(page).toHaveURL(/viewPersonalDetails/);
        await myInfoPage.navigateToQualifications();
        expect(await qualificationsPage.isQualificationsTitleVisible()).toBe(true);
    });

    await test.step('Add Work experience, save it and verify newly added work experience should be visible in the Work Experience table', async() => {
        await qualificationsPage.clickAddWorkExperience();
        await qualificationsPage.addWorkExperience(workExperience);
        const popupText = await qualificationsPage.getPopUpText();
        expect(popupText).toContain('Success');
        const isVisible = await qualificationsPage.isWorkExperienceInTable(workExperience.company);
        expect(isVisible).toBe(true);
    });

    await test.step('Add Education, save it and verify newly added education should be visible in the education table', async() => {
        await qualificationsPage.clickAddEducation();
        const selectedLevel = await qualificationsPage.addEducation(education);
        const popupText = await qualificationsPage.getPopUpText();
        expect(popupText).toContain('Success');
        expect(await qualificationsPage.isEducationInTable(selectedLevel)).toBe(true);
    }); 

    await test.step('Add Skills, save it and verify newly added skills should be visible in the skills table', async() => {
        await qualificationsPage.clickAddSkill();
        const selectedSkill = await qualificationsPage.addSkill(skills);
        const popupText = await qualificationsPage.getPopUpText();
        expect(popupText).toContain('Success');
        expect(await qualificationsPage.isSkillInTable(selectedSkill)).toBe(true);
    }); 

    await test.step('Add Languages, save it and verify newly added languages should be visible in the languages table', async() => {
        await qualificationsPage.clickAddLanguage();
        const selectedLanguage = await qualificationsPage.addLanguage(languages);
        const popupText = await qualificationsPage.getPopUpText();
        expect(popupText).toContain('Success');
        expect(await qualificationsPage.isLanguageInTable(selectedLanguage)).toBe(true);
    }); 

    await test.step('Add License, save it and verify newly added license should be visible in the license table', async() => {
        await qualificationsPage.clickAddLicense();
        const selectedLicenseType = await qualificationsPage.addLicense(license);
        const popupText = await qualificationsPage.getPopUpText();
        expect(popupText).toContain('Success');
        expect(await qualificationsPage.isLicenseInTable(selectedLicenseType)).toBe(true);
    }); 

    await test.step('Add attachment, save it and verify newly added attachment should be visible in the attachment table', async() => {
        await qualificationsPage.clickAddAttachment();
        await qualificationsPage.addAttachment(attachment);
        const popupText = await qualificationsPage.getPopUpText();
        expect(popupText).toContain('Success');
        const fileName = attachment.filePath.replace(/^.*[/\\]/, '');
        const isVisible = await qualificationsPage.isAttachmentInTable(fileName);
        expect(isVisible).toBe(true);
    }); 

});