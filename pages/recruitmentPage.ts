import { type Page } from '@playwright/test';
import { clickElement, fillInput, getElementText, waitForElementHidden, waitForElementVisible, waitForFormLoaderHidden, waitForPageStable } from '../utils/elementHelper';
import type { Candidate } from '../dataObjects/candidate';

export class RecruitmentPage {
    private readonly page: Page;
    private addButton = '.oxd-button--secondary >> text=Add';
    private firstNameInput = 'input[name="firstName"]';
    private middleNameInput = 'input[name="middleName"]';
    private lastNameInput = 'input[name="lastName"]';
    private emailInput = 'div.oxd-input-group:has(label:has-text("Email")) input';
    private contactNumberInput = 'div.oxd-input-group:has(label:has-text("Contact Number")) input';
    private saveButton = 'role=button[name="Save"]';
    private popUpToast = '.oxd-toast-content--success .oxd-text--toast-title';
    private tableBody = 'div.oxd-table-body';
    private candidateTableRow = 'div.oxd-table-body div.oxd-table-card';
    private viewIcon = '.bi-eye-fill';
    private editSwitch = '.orangehrm-card-container:has(h6.orangehrm-main-title:has-text("Candidate Profile")) .oxd-switch-input';
    private deleteIcon = '.bi-trash';
    private confirmDeleteButton = '.orangehrm-dialog-popup button:has-text("Yes, Delete")';
    private candidateNameFilter = '.oxd-table-filter div.oxd-input-group:has(label:has-text("Candidate Name")) input';
    private searchButton = '.oxd-table-filter .oxd-form-actions button:has-text("Search")';
    private resetButton = '.oxd-table-filter .oxd-form-actions button:has-text("Reset")';
    private candidateProfileSection = '.orangehrm-card-container:has(h6.orangehrm-main-title:has-text("Candidate Profile"))';
    private candidateProfileFirstNameInput = 'input[name="firstName"]';
    private candidateProfileLastNameInput = 'input[name="lastName"]';
    private autocompleteSearchingPlaceholder = '.oxd-autocomplete-dropdown div.oxd-autocomplete-option:has-text("Searching....")';
    private autocompleteOption = '.oxd-autocomplete-dropdown .oxd-autocomplete-option';

    constructor(page: Page) {
        this.page = page;
    }

    async clickOnAdd(): Promise<void> {
        await Promise.all([
            this.page.waitForURL(/recruitment\/addCandidate/),
            clickElement(this.page, this.addButton),
        ]);
    }

    async addCandidateDetails(candidate: Candidate): Promise<void> {
        await waitForElementVisible(this.page, this.firstNameInput);
        await fillInput(this.page, this.firstNameInput, candidate.firstName);
        if (candidate.middleName) {
            await fillInput(this.page, this.middleNameInput, candidate.middleName);
        }
        await fillInput(this.page, this.lastNameInput, candidate.lastName);
        await fillInput(this.page, this.emailInput, candidate.email);
        if (candidate.contactNumber) {
            await fillInput(this.page, this.contactNumberInput, candidate.contactNumber);
        }
        await clickElement(this.page, this.saveButton);
    }

    async waitForPageReady(): Promise<void> {
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
    }

    async getPopUpText(): Promise<string | null> {
        await waitForElementVisible(this.page, this.popUpToast);
        return getElementText(this.page, this.popUpToast);
    }

    async navigateToCandidatesList(): Promise<void> {
        await this.page.goto('/web/index.php/recruitment/viewCandidates');
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
    }

    private filterForm = '.oxd-table-filter';
    private candidateNameInputInFilter = 'div.oxd-input-group:has(label:has-text("Candidate Name")) input';
    private searchButtonInFilter = '.oxd-form-actions button:has-text("Search")';

    async searchCandidateByName(firstName: string): Promise<void> {
        const filterFormEl = this.page.locator(this.filterForm).first();
        const candidateNameInput = filterFormEl.locator(this.candidateNameInputInFilter);
        await candidateNameInput.first().click();
        await candidateNameInput.first().pressSequentially(firstName, { delay: 100 });
        await waitForElementHidden(this.page, this.autocompleteSearchingPlaceholder, 10000);
        await this.page
            .locator(this.autocompleteOption)
            .filter({ hasNotText: 'No Records Found' })
            .filter({ hasText: firstName })
            .first()
            .click();
        await filterFormEl.locator(this.searchButtonInFilter).first().click();
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
        await this.page.locator(this.tableBody).waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    }

    async isCandidateInList(firstName: string, lastName: string): Promise<boolean> {
        const row = this.page
            .locator(this.candidateTableRow)
            .filter({ hasText: firstName })
            .filter({ hasText: lastName });
        return await row.first().isVisible();
    }

    async clickViewIconForCandidate(firstName: string, lastName: string): Promise<void> {
        const row = this.page
            .locator(this.candidateTableRow)
            .filter({ hasText: firstName })
            .filter({ hasText: lastName });
        await row.first().locator(this.viewIcon).first().click();
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
    }

    async clickEditRadio(): Promise<void> {
        await waitForElementVisible(this.page, this.editSwitch);
        await clickElement(this.page, this.editSwitch);
        await waitForPageStable(this.page);
    }

    async updateCandidateDetails(updates: Partial<Candidate>): Promise<void> {
        if (updates.firstName) {
            await this.page.locator(this.firstNameInput).first().fill(updates.firstName);
        }
        if (updates.lastName) {
            await this.page.locator(this.lastNameInput).first().fill(updates.lastName);
        }
        if (updates.email) {
            await this.page.locator(this.emailInput).first().fill(updates.email);
        }
        await clickElement(this.page, this.saveButton);
    }

    async clickDeleteIconForCandidate(firstName: string, lastName: string): Promise<void> {
        const row = this.page
            .locator(this.candidateTableRow)
            .filter({ hasText: firstName })
            .filter({ hasText: lastName });
        await row.first().locator(this.deleteIcon).first().click();
    }

    async waitForDeleteConfirmationVisible(): Promise<void> {
        await waitForElementVisible(this.page, this.confirmDeleteButton);
    }
    async confirmDelete(): Promise<void> {
        await waitForElementVisible(this.page, this.confirmDeleteButton);
        await clickElement(this.page, this.confirmDeleteButton);
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
    }

    async isCandidateProfileDisplayed(firstName: string, lastName: string): Promise<boolean> {
        const profile = this.page.locator(this.candidateProfileSection).first();
        await profile.waitFor({ state: 'visible', timeout: 20000 });
        await profile.locator(this.candidateProfileFirstNameInput).waitFor({ state: 'attached', timeout: 10000 });
        const firstNameValue = (await profile.locator(this.candidateProfileFirstNameInput).inputValue())?.trim() ?? '';
        const lastNameValue = (await profile.locator(this.candidateProfileLastNameInput).inputValue())?.trim() ?? '';
        return firstNameValue === firstName && lastNameValue === lastName;
    }

    async isSaveButtonVisible(): Promise<boolean> {
        return await this.page.locator(this.saveButton).isVisible();
    }

    async resetSearchFilter(): Promise<void> {
        await this.page.locator(this.resetButton).first().click();
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
    }

    async isCandidateRowVisible(firstName: string, lastName: string): Promise<boolean> {
        const row = this.page
            .locator(this.candidateTableRow)
            .filter({ hasText: firstName })
            .filter({ hasText: lastName });
        return await row.first().isVisible();
    }
}
