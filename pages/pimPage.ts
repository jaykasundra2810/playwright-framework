import type { Page } from '@playwright/test';
import { clickElement, fillInput, getElementText, waitForElementHidden, waitForElementVisible, waitForFormLoaderHidden, waitForPageStable } from '../utils/elementHelper';
import { selectRandomDropdownOption } from '../utils/randomDataUtil';
import { JobDetails } from '../dataObjects/jobDetails';

export class PimPage {
    private readonly page: Page;
    private addButton = '.oxd-button--secondary >> text=Add';
    private employeeNameSearch = '.oxd-table-filter div.oxd-input-group:has(label:has-text("Employee Name")) input'; 
    private searchButton = '.oxd-table-filter button[type="submit"]'; 
    private tableRow = 'div.oxd-table-card'; 
    private jobTab = 'role=tab[name="Job"]';
    private jobTitleDropdown = 'div.oxd-input-group:has(label:has-text("Job Title")) .oxd-select-text-input';
    private employmentStatusDropdown = 'div.oxd-input-group:has(label:has-text("Employment Status")) .oxd-select-text-input';
    private jobSaveButton = 'form:has(label:has-text("Job Title")) >> role=button[name="Save"]';
    private popUpToast = '.oxd-toast-content--success .oxd-text--toast-title';
    private jobCategoryDropdown = 'div.oxd-input-group:has(label:has-text("Job Category")) .oxd-select-text-input';
    private joinDateInput = 'div.oxd-input-group:has(label:has-text("Joined Date")) input';
    private editIcon = '.bi-pencil-fill';
    private autocompleteSearchingPlaceholder = '.oxd-autocomplete-dropdown div.oxd-autocomplete-option:has-text("Searching....")';
    private autocompleteOption = '.oxd-autocomplete-dropdown .oxd-autocomplete-option';
    private noRecordsRow = '.oxd-table-card:has-text("No Records Found")';
    private dropdownOptionSelector = '.oxd-select-dropdown .oxd-select-option span';

    constructor(page:Page){
        this.page = page;
    }

    async clickOnAdd(): Promise<void>{
        await Promise.all([
            this.page.waitForURL(/pim\/addEmployee/),
            clickElement(this.page, this.addButton)
        ]);
        
    }

    async searchEmployeeByName(firstName: string, lastName: string, middleName?: string): Promise<void> {
        const input = this.page.locator(this.employeeNameSearch).first();
        await input.click();
        await input.clear();
        const searchText = middleName ? `${firstName} ${middleName} ${lastName}` : `${firstName} ${lastName}`;
        await input.pressSequentially(searchText, { delay: 100 });
        await waitForElementHidden(this.page, this.autocompleteSearchingPlaceholder, 10000);
        await this.page
            .locator(this.autocompleteOption)
            .filter({ hasNotText: 'No Records Found' })
            .filter({ hasText: firstName })
            .filter({ hasText: lastName })
            .first()
            .click();
        await clickElement(this.page, this.searchButton);
        await this.waitForEmployeeListTableLoaded();
    }

    async waitForEmployeeListTableLoaded(timeoutMs: number = 10000): Promise<void> {
        await Promise.race([
            this.page.locator(this.tableRow).first().waitFor({ state: 'visible', timeout: timeoutMs }),
            this.page.locator(this.noRecordsRow).waitFor({ state: 'visible', timeout: timeoutMs }),
        ]).catch(() => {});
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
    }

    async isEmployeeInList(firstName: string, lastName: string): Promise<boolean> {
        const row = this.page
            .locator(this.tableRow)
            .filter({ hasNotText: 'No Records Found' })
            .filter({ hasText: firstName })
            .filter({ hasText: lastName });
        return row.first().waitFor({ state: 'visible', timeout: 5000 })
            .then(() => true)
            .catch(() => false);
    }

    async clickEditIconForEmployee(firstName: string, lastName: string): Promise<void> {
        const row = this.page.locator(this.tableRow).filter({ hasText: firstName }).filter({ hasText: lastName });
        const editButton =  row.first().locator(this.editIcon).first();
        await editButton.waitFor({ state: 'visible', timeout: 10000 });
        await editButton.click();
        await this.page.waitForURL(/pim\/viewPersonalDetails/);
    }

    async navigateToJobTab(): Promise<void> {
        await clickElement(this.page, this.jobTab);
        await waitForPageStable(this.page);
    }

    async updateJobDetails(jobDetails: JobDetails): Promise<{ jobTitle?: string; employmentStatus?: string; jobCategory?: string }> {
        const selected: { jobTitle?: string; employmentStatus?: string; jobCategory?: string } = {};

        if (jobDetails.jobTitle) {
            selected.jobTitle = await selectRandomDropdownOption(this.page, this.jobTitleDropdown, this.dropdownOptionSelector);
        }
        selected.employmentStatus = await selectRandomDropdownOption(this.page, this.employmentStatusDropdown, this.dropdownOptionSelector);
        selected.jobCategory = await selectRandomDropdownOption(this.page, this.jobCategoryDropdown, this.dropdownOptionSelector);

        if (jobDetails.joinDate) {
            await fillInput(this.page, this.joinDateInput, jobDetails.joinDate);
        }

        await clickElement(this.page, this.jobSaveButton);
        return selected;
    }

    async getPopUpText(): Promise<string | null> {
        await waitForElementVisible(this.page, this.popUpToast);
        return getElementText(this.page, this.popUpToast);
    }

}