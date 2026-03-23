import type { Page } from '@playwright/test';
import { clickElement, fillInput, waitForElementVisible, getElementText, typeIntoInput, getInputValue, uploadFile, waitForPageStable } from '../utils/elementHelper';
import type { PersonalDetails } from '../dataObjects/personalDetails';

export class MyInfoPage {
    private readonly page: Page;
    
    private firstNameInput = 'input.orangehrm-firstname';
    private middleNameInput = 'input.orangehrm-middlename';
    private lastNameInput = 'input.orangehrm-lastname';
    private otherIdInput = 'div.oxd-input-group:has(label:has-text("Other Id")) input';
    private driverLicenseInput = 'div.oxd-input-group:has(label:has-text("Driver\'s License Number")) input';
    private licenseExpiryInput = 'div.oxd-input-group:has(label:has-text("License Expiry Date")) input';
    private nationalityDropdown = 'div.oxd-input-group:has(label:has-text("Nationality")) .oxd-select-text-input';
    private maritalStatusDropdown = 'div.oxd-input-group:has(label:has-text("Marital Status")) .oxd-select-text-input';
    private dateOfBirthInput = 'div.oxd-input-group:has(label:has-text("Date of Birth")) input';
    private saveButton = 'form:has(input.orangehrm-firstname) >> role=button[name="Save"]';
    private popUpToast = '.oxd-toast-content--success .oxd-text--toast-title';
    private profilePicture = '.orangehrm-edit-employee-image .employee-image';
    private changeProfilePictureHeading = 'role=heading[name="Change Profile Picture"]';
    /** Fallback when heading text differs between OrangeHRM builds. */
    private changeProfileDialogFileInput =
        '.oxd-dialog-container input[type="file"], .oxd-input-overlay-wrapper input[type="file"]';
    /** Modal wrapper when changing avatar (OrangeHRM 5.x uses overlay + dialog patterns). */
    private changeProfilePictureModal =
        '.oxd-dialog-container, .oxd-input-overlay-wrapper, .orangehrm-modal, [role="dialog"]';
    private profilePictureInput = 'input[type="file"]';
    private profilePictureSaveButton = 'role=button[name="Save"]';
    private qualificationsButton = 'role=tab[name="Qualifications"]';
    private jobTab = 'role=tab[name="Job"]';
    private jobTitleValue = 'div.oxd-input-group:has(label:has-text("Job Title")) .oxd-select-text-input';
    private employmentStatusValue = 'div.oxd-input-group:has(label:has-text("Employment Status")) .oxd-select-text-input';
    private jobCategoryValue = 'div.oxd-input-group:has(label:has-text("Job Category")) .oxd-select-text-input';


    constructor(page: Page) {
        this.page = page;
    }

    async updatePersonalDetails(details: PersonalDetails): Promise<void> {
        await waitForElementVisible(this.page, this.firstNameInput);
        if (details.driverLicenseNumber) await fillInput(this.page, this.driverLicenseInput, details.driverLicenseNumber);
        if (details.licenseExpiryDate) await fillInput(this.page, this.licenseExpiryInput, details.licenseExpiryDate);
        if (details.nationality) await this.selectDropdown(this.nationalityDropdown, details.nationality);
        if (details.maritalStatus) await this.selectDropdown(this.maritalStatusDropdown, details.maritalStatus);
        if (details.dateOfBirth) await fillInput(this.page, this.dateOfBirthInput, details.dateOfBirth);
        if (details.otherId) await typeIntoInput(this.page, this.otherIdInput, details.otherId);
        await typeIntoInput(this.page, this.firstNameInput, details.firstName);
        await typeIntoInput(this.page, this.middleNameInput, details.middleName);
        await typeIntoInput(this.page, this.lastNameInput, details.lastName);
        await clickElement(this.page, this.saveButton);
    }

    private getOptionByName(optionName: string): string {
        return `role=option[name="${optionName}"]`;
    }

    private async selectDropdown(dropdownSelector: string, value: string): Promise<void> {
        const option = this.getOptionByName(value);
        await clickElement(this.page, dropdownSelector);
        await waitForElementVisible(this.page, option);
        await clickElement(this.page, option);
    }

    async getPopUpText(): Promise<string | null> {
        await waitForElementVisible(this.page, this.popUpToast);
        return getElementText(this.page, this.popUpToast);
    }

    async isPersonalDetailsUpdated(details: PersonalDetails): Promise<boolean> {
        const firstName = await getInputValue(this.page, this.firstNameInput);
        const middleName = await getInputValue(this.page, this.middleNameInput);
        const lastName = await getInputValue(this.page, this.lastNameInput);
        return firstName === details.firstName && middleName === details.middleName && lastName === details.lastName;
    }

    async changeProfilePicture(): Promise<void> {
        await waitForElementVisible(this.page, this.profilePicture);
        await clickElement(this.page, this.profilePicture);
        await this.waitForChangeProfilePictureSection();
    }

    /** OrangeHRM opens an overlay/dialog; file inputs are often hidden — wait for attached/visible text, not only isVisible on file. */
    private async waitForChangeProfilePictureSection(timeoutMs: number = 15000): Promise<void> {
        const start = Date.now();
        const heading = this.page.locator(this.changeProfilePictureHeading);
        const h6 = this.page.locator('h6').filter({ hasText: /change profile picture/i });
        const byText = this.page.getByText(/change profile picture/i).first();
        const modalFiles = this.page.locator(`${this.changeProfilePictureModal} input[type="file"]`);
        const dialogFiles = this.page.locator(this.changeProfileDialogFileInput);

        while (Date.now() - start < timeoutMs) {
            if (await heading.isVisible().catch(() => false)) return;
            if (await h6.first().isVisible().catch(() => false)) return;
            if (await byText.isVisible().catch(() => false)) return;
            if ((await modalFiles.count()) > 0) {
                await modalFiles.first().waitFor({ state: 'attached', timeout: 2000 });
                return;
            }
            if ((await dialogFiles.count()) > 0) {
                await dialogFiles.first().waitFor({ state: 'attached', timeout: 2000 });
                return;
            }
            await new Promise((r) => setTimeout(r, 150));
        }
        throw new Error('Change Profile Picture section did not open after clicking the avatar');
    }

    /** After clicking the avatar, the Change Profile Picture dialog should be visible (TC5). */
    async isChangeProfilePictureSectionVisible(): Promise<boolean> {
        const heading = this.page.locator(this.changeProfilePictureHeading);
        const h6 = this.page.locator('h6').filter({ hasText: /change profile picture/i });
        const byText = this.page.getByText(/change profile picture/i).first();
        const modalFiles = this.page.locator(`${this.changeProfilePictureModal} input[type="file"]`);
        const dialogFiles = this.page.locator(this.changeProfileDialogFileInput);

        if (await heading.isVisible().catch(() => false)) return true;
        if (await h6.first().isVisible().catch(() => false)) return true;
        if (await byText.isVisible().catch(() => false)) return true;
        if ((await modalFiles.count()) > 0) return true;
        if ((await dialogFiles.count()) > 0) return true;
        return false;
    }

    async uploadProfilePicture(filePath: string): Promise<void> {
        await uploadFile(this.page, this.profilePictureInput, filePath);
        await clickElement(this.page, this.profilePictureSaveButton);
    }

    async isProfilePictureVisible(): Promise<boolean> {
        return await this.page.locator(this.profilePicture).isVisible();
    }

    async navigateToQualifications(): Promise<void> {
        await waitForElementVisible(this.page, this.qualificationsButton);
        await clickElement(this.page, this.qualificationsButton);
    }

    async navigateToJobTab(): Promise<void> {
        await waitForElementVisible(this.page, this.jobTab);
        await clickElement(this.page, this.jobTab);
        await waitForPageStable(this.page);
        await this.waitForJobTabFieldsVisible();
    }

    /** OrangeHRM may render readonly job fields with innerText vs textContent differences; normalize NBSP/dashes. */
    private normalizeJobCompare(s: string): string {
        return s
            .replace(/\u00a0/g, ' ')
            .replace(/[\u2013\u2014\u2212]/g, '-')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
    }

    private async getJobFieldDisplay(selector: string): Promise<string> {
        const loc = this.page.locator(selector).first();
        await loc.waitFor({ state: 'visible', timeout: 15000 });
        const inner = await loc.evaluate((el) => {
            const h = el as HTMLElement;
            return (h.innerText || h.textContent || '').trim();
        });
        if (inner) return inner;
        const inputVal = await loc.locator('input').first().inputValue().catch(() => '');
        return inputVal.trim();
    }

    async waitForJobTabFieldsVisible(timeoutMs: number = 20000): Promise<void> {
        const start = Date.now();
        const isReady = (s: string): boolean => {
            const t = s.trim();
            return t.length > 0 && !/^--\s*select\s*--$/i.test(t);
        };
        while (Date.now() - start < timeoutMs) {
            const status = await this.getJobFieldDisplay(this.employmentStatusValue).catch(() => '');
            const category = await this.getJobFieldDisplay(this.jobCategoryValue).catch(() => '');
            if (isReady(status) && isReady(category)) {
                return;
            }
            await new Promise((r) => setTimeout(r, 300));
        }
    }

    private jobValuesMatch(actualRaw: string, expectedRaw: string): boolean {
        const actual = this.normalizeJobCompare(actualRaw);
        const expected = this.normalizeJobCompare(expectedRaw);
        if (actual === expected) return true;
        if (actual.includes(expected) || expected.includes(actual)) return true;
        return false;
    }

    async verifyJobDetailsMatch(expected: { jobTitle?: string; employmentStatus?: string; jobCategory?: string }): Promise<boolean> {
        if (expected.jobTitle) {
            const actual = await this.getJobFieldDisplay(this.jobTitleValue);
            if (!this.jobValuesMatch(actual, expected.jobTitle)) return false;
        }
        if (expected.employmentStatus) {
            const actual = await this.getJobFieldDisplay(this.employmentStatusValue);
            if (!this.jobValuesMatch(actual, expected.employmentStatus)) return false;
        }
        if (expected.jobCategory) {
            const actual = await this.getJobFieldDisplay(this.jobCategoryValue);
            if (!this.jobValuesMatch(actual, expected.jobCategory)) return false;
        }
        return true;
    }

}