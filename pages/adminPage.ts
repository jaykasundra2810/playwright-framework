import { type Page } from '@playwright/test';
import { clickElement, waitForElementVisible, getElementText, fillInput, waitForElementHidden, waitForFormLoaderHidden, waitForPageStable, SortOrder, getTableColumnValues, isElementVisible, selectDropdown } from '../utils/elementHelper';
import { ORANGEHRM_SELECTORS } from '../config/selectors';
import { SESSION_LOST_ON_SYSTEM_USER_SAVE } from '../config/constants';
import { UserRole } from '../enums/userRole';
import { SystemUser } from '../dataObjects/systemUser';
import { EmployeeStatus } from '../enums/employeeStatus';
import type { LoginCredentials } from '../dataObjects/login';
import { ensureAdminDashboardOrLogin } from '../utils/authHelper';

export class AdminPage{
    private readonly page: Page;
    private addButton = '.oxd-button--secondary >> text=Add';
    private userRoleDropdown = 'div.oxd-input-group:has(label:has-text("User Role")) .oxd-select-text-input';
    private statusDropdown = 'div.oxd-input-group:has(label:has-text("Status")) .oxd-select-text-input';
    private employeeNameInput = 'div.oxd-input-group:has(label:has-text("Employee Name")) input';
    private autocompleteSearchingPlaceholder = '.oxd-autocomplete-dropdown div.oxd-autocomplete-option:has-text("Searching....")';
    private userNameField = 'div.oxd-input-group:has(label:has-text("Username")) input';
    private passwordField = 'div.oxd-input-group:has(label:has-text("Password")) input >> nth=0';
    private confirmPasswordField = 'div.oxd-input-group:has(label:has-text("Confirm Password")) input';
    private saveButton = 'role=button[name="Save"]';
    private popUpToast = '.oxd-toast-content--success .oxd-text--toast-title';
    private usernameFilterInput = '.oxd-table-filter div.oxd-input-group:has(label:has-text("Username")) input';
    private searchButton = 'button[type="submit"]';
    private systemUserTableRow = 'div.oxd-table-card';
    private systemUsersTable = '.oxd-table:has(.oxd-table-header-cell:has-text("Username"))';
    private sortIcon = '.oxd-table-header-sort-icon';
    private sortDropdownItem = '.oxd-table-header-sort-dropdown-item';
    private userManagementTableHeader = '.oxd-table-header-cell';
    private systemUsersTableBodyRows = '.oxd-table-body .oxd-table-card';
    private noRecordsRow = '.oxd-table-card:has-text("No Records Found")';
    private userRoleFilterDropdown = '.oxd-table-filter div.oxd-input-group:has(label:has-text("User Role")) .oxd-select-text-input';
    private employeeNameFilterInput = '.oxd-table-filter div.oxd-input-group:has(label:has-text("Employee Name")) input';
    private statusFilterDropdown = '.oxd-table-filter div.oxd-input-group:has(label:has-text("Status")) .oxd-select-text-input';
    private resetButton = '.oxd-table-filter .oxd-form-actions button:has-text("Reset")';
    private autocompleteOption = '.oxd-autocomplete-dropdown .oxd-autocomplete-option';
    private filterForm = '.oxd-table-filter';
    private paginationNextButton = '.oxd-pagination-button:has-text("Next"), .oxd-pagination-button--next, button:has-text("›")';
    private autocompleteDropdown = '.oxd-autocomplete-dropdown';

    /**
     * Table may render cell ordering differently across builds.
     * Compute the current column index from the visible header cells.
     */
    private async getSystemUsersColumnIndex(columnName: string): Promise<number> {
        await this.ensureOnSystemUsersPage();
        const headers = this.page.locator(this.userManagementTableHeader);
        const count = await headers.count();
        const expected = columnName.toLowerCase();

        for (let i = 0; i < count; i++) {
            const raw = (await headers.nth(i).textContent())?.trim() ?? '';
            const cleaned = raw
                .replace(/ascending/gi, '')
                .replace(/descending/gi, '')
                .replace(/\s+/g, ' ')
                .trim();

            if (cleaned.toLowerCase() === expected || cleaned.toLowerCase().includes(expected)) return i;
        }

        throw new Error(`Unknown column: ${columnName}. Header cells: ${await this.getSystemUsersHeaderNames()}`);
    }

    private async getSystemUsersHeaderNames(): Promise<string> {
        const headers = this.page.locator(this.userManagementTableHeader);
        const count = await headers.count();
        const names: string[] = [];
        for (let i = 0; i < count; i++) {
            names.push(((await headers.nth(i).textContent())?.trim() ?? ''));
        }
        return names.join(', ');
    }

    constructor(page:Page){
        this.page = page;
    }

    private async ensureOnSystemUsersPage(): Promise<void> {
        if (!/\/admin\/viewSystemUsers/i.test(this.page.url())) {
            await this.navigateToSystemUsersList();
        }
    }

    private getOptionByName(optionName: string): string {
        return `role=option[name="${optionName}"]`;
    }

    async clickOnAdd(): Promise<void>{
        await Promise.all([
            this.page.waitForURL(/admin\/saveSystemUser/, { timeout: 30000 }),
            clickElement(this.page, this.addButton)
        ]);
        
    }

    async openAddSystemUserForm(): Promise<void> {
        await this.navigateToSystemUsersList();
        await this.clickOnAdd();
    }

    /**
     * Demo session can get invalidated mid-flow (shared site + parallel workers),
     * causing Save to redirect to /auth/login. Retry creation once or twice
     * to keep specs clean (no try/catch in the test files).
     */
    async createSystemUserWithRetry(
        systemUser: SystemUser,
        credentials: LoginCredentials,
        maxAttempts: number = 2,
    ): Promise<string> {
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            await ensureAdminDashboardOrLogin(this.page, credentials);
            await this.openAddSystemUserForm();
            const outcome = await this.addSystemUserDetails(systemUser);

            // If session was lost mid-save, retry by re-authing as Admin.
            if (outcome.status === 'sessionLost') {
                continue;
            }

            // Verify the record is actually present before returning.
            // This also handles "Already exists" where no success toast is shown.
            await this.navigateToSystemUsersList();
            await this.searchSystemUserByUsername(systemUser.username);
            const exists = await this.isSystemUserInList(systemUser.username, 20000);

            if (!exists) continue;
            return outcome.employeeName;
        }
        throw new Error('System user creation failed after retries');
    }

    /**
     * After saving a system user, OrangeHRM often stays on the add/edit URL.
     * Do not rely on waitForURL(viewSystemUsers) — it can hang until test timeout and break teardown.
     */
    async navigateToSystemUsersList(): Promise<void> {
        await this.page.goto('/web/index.php/admin/viewSystemUsers', {
            waitUntil: 'domcontentloaded',
            timeout: 30000,
        });
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
        await this.waitForSystemUsersTableLoaded(15000);
    }

    /**
     * Poll until role filter results are applied (avoids parallel / SPA timing flakes).
     */
    async waitForUserRoleFilterResults(role: UserRole, timeoutMs: number = 25000): Promise<void> {
        const start = Date.now();
        while (Date.now() - start < timeoutMs) {
            await this.waitForSystemUsersTableLoaded(12000);
            const values = await this.getSystemUsersColumnValues('User Role');
            if (values.length > 0 && (await this.doAllTableRowsMatchUserRole(role))) {
                return;
            }
            await new Promise((r) => setTimeout(r, 400));
        }
        throw new Error(`Timeout waiting for User Role filter to show only "${role}" rows`);
    }

    async selectUserRole(role: UserRole): Promise<void>{
        await clickElement(this.page, this.userRoleDropdown);
        const roleOption = this.getOptionByName(role);
        await waitForElementVisible(this.page, roleOption);
        await clickElement(this.page, roleOption);

        // Ensure the dropdown actually updated (shared demo UI sometimes ignores fast clicks).
        const expected = role.toLowerCase();
        const start = Date.now();
        let chosen = '';
        while (Date.now() - start < 10000) {
            chosen = (await this.page.locator(this.userRoleDropdown).textContent())?.trim() ?? '';
            if (chosen.toLowerCase().includes(expected)) break;
            await this.page.waitForTimeout(250);
        }

        if (!chosen.toLowerCase().includes(expected)) {
            throw new Error(`Failed to select User Role "${role}" (dropdown shows "${chosen}")`);
        }
    }

    async selectEmployeeFromAutocomplete(firstLetter: string = 'a', optionIndex: number = 0): Promise<string> {
        const input = this.page.locator(this.employeeNameInput);
        await input.click();
        await input.pressSequentially(firstLetter, { delay: 100 });
        await waitForElementHidden(this.page, this.autocompleteSearchingPlaceholder, 20000);
        const options = this.page.locator(this.autocompleteOption)
            .filter({ hasNotText: 'No Records Found' })
            .filter({ hasNotText: /searching/i });
        await options.first().waitFor({ state: 'visible', timeout: 20000 });
        const count = await options.count();
        const index = Math.min(optionIndex, count - 1);
        const option = options.nth(index);
        const selectedName = (await option.textContent())?.trim() ?? '';
        await option.click();
        await waitForFormLoaderHidden(this.page);
        const inputValue = (await input.inputValue())?.trim() ?? '';
        return inputValue || selectedName;
    }

    async selectStatus(status: EmployeeStatus): Promise<void> {
        await clickElement(this.page, this.statusDropdown);
        const statusOption = this.getOptionByName(status);
        await waitForElementVisible(this.page, statusOption);
        await clickElement(this.page, statusOption);
    }

    /**
     * After Save, OrangeHRM may show a success toast or redirect to /auth/login if the session died (demo + parallel runs).
     * Races toast vs login with a bounded timeout so we do not hang until the full test timeout.
     */
    private async waitAfterSystemUserSave(saveWaitTimeoutMs: number): Promise<'success' | 'login' | 'timeout'> {
        const toastLoc = this.page.locator(this.popUpToast);
        const timeoutPromise = new Promise<'timeout'>((resolve) =>
            setTimeout(() => resolve('timeout'), saveWaitTimeoutMs),
        );

        const toastPromise = toastLoc
            .waitFor({ state: 'visible', timeout: saveWaitTimeoutMs })
            .then(() => 'success' as const, () => 'timeout' as const);

        const loginPromise = this.page
            .waitForURL(/\/auth\/login/i, { timeout: saveWaitTimeoutMs })
            .then(() => 'login' as const, () => 'timeout' as const);

        // Sometimes OrangeHRM navigates back to the list without leaving the toast visible long enough.
        const listPromise = this.page
            .waitForURL(/\/admin\/viewSystemUsers/i, { timeout: saveWaitTimeoutMs })
            .then(() => 'success' as const, () => 'timeout' as const);

        const outcome = await Promise.race([toastPromise, loginPromise, listPromise, timeoutPromise]);
        await waitForPageStable(this.page).catch(() => {});
        return outcome;
    }

    /**
     * @param saveWaitTimeoutMs — Max wait for success toast vs login redirect after Save (default 2m).
     */
    async addSystemUserDetails(
        systemUser: SystemUser,
        saveWaitTimeoutMs: number = 30_000,
    ): Promise<{ status: 'success' | 'sessionLost' | 'timeout'; employeeName: string }> {
        await this.selectUserRole(systemUser.userRole);
        const employeeName = await this.selectEmployeeFromAutocomplete('a');
        await this.selectStatus(systemUser.status);
        await fillInput(this.page, this.userNameField, systemUser.username);
        await fillInput(this.page, this.passwordField, systemUser.password);
        await fillInput(this.page, this.confirmPasswordField, systemUser.password);
        await clickElement(this.page, this.saveButton);

        const outcome = await this.waitAfterSystemUserSave(saveWaitTimeoutMs);
        if (outcome === 'login') return { status: 'sessionLost', employeeName };
        if (outcome === 'timeout') return { status: 'timeout', employeeName };
        return { status: 'success', employeeName };
    }

    async getPopUpText(toastVisibleTimeoutMs: number = 15_000): Promise<string | null> {
        await waitForElementVisible(this.page, this.popUpToast, toastVisibleTimeoutMs);
        return getElementText(this.page, this.popUpToast);
    }

    async searchSystemUserByUsername(username: string): Promise<void> {
        await this.resetSearchFilter().catch(() => {});
        await fillInput(this.page, this.usernameFilterInput, username);
        await clickElement(this.page, this.searchButton);
        await waitForFormLoaderHidden(this.page);
        await this.waitForSystemUsersTableLoaded(15000);
    }

    async isSystemUserInList(username: string, timeoutMs: number = 10000): Promise<boolean> {
        const start = Date.now();
        while (Date.now() - start < timeoutMs) {
            if (this.page.isClosed()) return false;
            const row = this.page.locator(this.systemUserTableRow).filter({ hasText: username });
            if (await row.first().isVisible()) {
                return true;
            }
            const nextBtn = this.page.locator(this.paginationNextButton).first();
            if (!(await nextBtn.isVisible()) || await nextBtn.isDisabled()) {
                return false;
            }
            await nextBtn.click();
            await waitForFormLoaderHidden(this.page, 15000);
        }
        return false;
    }

    async sortByColumn(columnName: string, order: SortOrder): Promise<void> {
        await this.ensureOnSystemUsersPage();
        const header = this.page.locator(this.userManagementTableHeader).filter({ hasText: columnName });
        await header.locator(this.sortIcon).click();
        const optionText = order === 'asc' ? 'Ascending' : 'Descending';
        const dropdownItem = header.locator(this.sortDropdownItem).filter({ hasText: new RegExp(optionText, 'i') });
        await dropdownItem.waitFor({ state: 'visible', timeout: 5000 });
        await dropdownItem.scrollIntoViewIfNeeded();
        await dropdownItem.click();
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
    }

    async getSystemUsersColumnValues(columnName: string): Promise<string[]> {
        await this.ensureOnSystemUsersPage();
        const columnIndex = await this.getSystemUsersColumnIndex(columnName);
        return getTableColumnValues(this.page, this.systemUsersTable, this.systemUsersTableBodyRows, columnIndex, 'No Records Found');
    }

    async hasSystemUsersInTable(): Promise<boolean> {
        const hasNoRecords = await isElementVisible(this.page, this.noRecordsRow);
        if (hasNoRecords) return false;
        const rows = this.page.locator(this.systemUserTableRow);
        return (await rows.count()) > 0;
    }

    async waitForSystemUsersTableLoaded(timeoutMs: number = 10000): Promise<void> {
        const loader = this.page.locator(ORANGEHRM_SELECTORS.formLoader);
        await loader.waitFor({ state: 'hidden', timeout: timeoutMs }).catch(() => {});
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
        await Promise.race([
            this.page.locator(this.systemUsersTable).locator(this.systemUsersTableBodyRows).first().waitFor({ state: 'visible', timeout: 5000 }),
            this.page.locator(this.noRecordsRow).waitFor({ state: 'visible', timeout: 5000 }),
        ]).catch(() => {});
    }

    async filterByUsername(username: string): Promise<void> {
        await fillInput(this.page, this.usernameFilterInput, username);
        await clickElement(this.page, this.searchButton);
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
    }

    async filterByUserRole(role: UserRole): Promise<void> {
        await selectDropdown(this.page, this.userRoleFilterDropdown, role);
        await clickElement(this.page, this.searchButton);
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
    }

    async filterByEmployeeName(employeeName: string): Promise<void> {
        const firstName = employeeName.trim().split(/\s+/)[0] ?? employeeName;
        const input = this.page.locator(this.employeeNameFilterInput);
        await input.click();
        await input.pressSequentially(firstName, { delay: 100 });
        await waitForElementHidden(this.page, this.autocompleteSearchingPlaceholder, 10000);
        const options = this.page.locator(this.autocompleteOption)
            .filter({ hasNotText: 'No Records Found' })
            .filter({ hasText: firstName });
        await options.first().waitFor({ state: 'visible', timeout: 5000 });
        const escapedName = employeeName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const exactMatch = options.filter({ hasText: new RegExp(`^\\s*${escapedName}\\s*$`) });
        const toClick = (await exactMatch.count()) > 0 ? exactMatch.first() : options.filter({ hasText: employeeName }).first();
        await toClick.click();
        await this.page.locator(this.autocompleteDropdown).waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
        await clickElement(this.page, this.searchButton);
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
    }

    async filterByStatus(status: EmployeeStatus): Promise<void> {
        await selectDropdown(this.page, this.statusFilterDropdown, status);
        await clickElement(this.page, this.searchButton);
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
    }

    async filterByAll(filters: Partial<Omit<SystemUser, 'password'>>): Promise<void> {
        if (filters.username) {
            await fillInput(this.page, this.usernameFilterInput, filters.username);
        }
        if (filters.userRole) {
            await selectDropdown(this.page, this.userRoleFilterDropdown, filters.userRole);
        }
        if (filters.employeeName) {
            const firstName = filters.employeeName.trim().split(/\s+/)[0] ?? filters.employeeName;
            const input = this.page.locator(this.employeeNameFilterInput);
            await input.click();
            await input.clear();
            await input.pressSequentially(firstName, { delay: 100 });
            await waitForElementHidden(this.page, this.autocompleteSearchingPlaceholder, 10000);
            const options = this.page.locator(this.filterForm)
                .locator(this.autocompleteOption)
                .filter({ hasNotText: 'No Records Found' })
                .filter({ hasText: firstName });
            await options.first().waitFor({ state: 'visible', timeout: 5000 });
            const exactMatch = options.filter({ hasText: new RegExp(`^\\s*${filters.employeeName!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`) });
            const toClick = (await exactMatch.count()) > 0 ? exactMatch.first() : options.filter({ hasText: filters.employeeName }).first();
            await toClick.click();
            await this.page.locator(this.autocompleteDropdown).waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
        }
        if (filters.status) {
            await selectDropdown(this.page, this.statusFilterDropdown, filters.status);
        }
        await clickElement(this.page, this.searchButton);
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
    }

    async resetSearchFilter(): Promise<void> {
        await this.page.locator(this.resetButton).first().click();
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
        const start = Date.now();
        while (Date.now() - start < 3000) {
            if (await this.areFilterFieldsEmpty()) break;
            await waitForPageStable(this.page);
        }
    }

    async areFilterFieldsEmpty(): Promise<boolean> {
        const usernameValue = (await this.page.locator(this.usernameFilterInput).inputValue())?.trim() ?? '';
        const userRoleText = (await this.page.locator(this.userRoleFilterDropdown).textContent())?.trim() ?? '';
        const employeeNameValue = (await this.page.locator(this.employeeNameFilterInput).inputValue())?.trim() ?? '';
        const statusText = (await this.page.locator(this.statusFilterDropdown).textContent())?.trim() ?? '';
        const isPlaceholder = (t: string) => !t || /--\s*select\s*--/i.test(t);
        return usernameValue === '' && isPlaceholder(userRoleText) && employeeNameValue === '' && isPlaceholder(statusText);
    }

    async doAllTableRowsMatchUserRole(role: UserRole): Promise<boolean> {
        const values = await this.getSystemUsersColumnValues('User Role');
        if (values.length === 0) return false;
        const roleMatches = (displayValue: string, expectedRole: UserRole): boolean => {
            const normalized = displayValue.trim().toLowerCase();
            const roleLower = expectedRole.toLowerCase();
            if (expectedRole === UserRole.Admin) {
                return normalized === 'admin' || normalized === 'administrator';
            }
            if (expectedRole === UserRole.ESS) {
                return normalized === 'ess' || normalized.includes('employee self service');
            }
            return normalized === roleLower;
        };
        return values.every((v) => roleMatches(v, role));
    }

    async doAllTableRowsMatchStatus(status: EmployeeStatus): Promise<boolean> {
        const values = await this.getSystemUsersColumnValues('Status');
        if (values.length === 0) return false;
        return values.every((v) => v.trim().toLowerCase() === status.toLowerCase());
    }

    async isTableShowingRecords(): Promise<boolean> {
        const hasNoRecords = await isElementVisible(this.page, this.noRecordsRow);
        return !hasNoRecords;
    }

    async waitForFilterFormReady(): Promise<void> {
        const usernameInput = this.page.locator(this.usernameFilterInput).first();
        await usernameInput.waitFor({ state: 'visible', timeout: 5000 });
    }

}