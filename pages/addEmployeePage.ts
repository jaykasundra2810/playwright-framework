import { Employee } from '../dataObjects/addEmployee';
import type { Page } from '@playwright/test';
import { clickElement, fillInput, getElementText, waitForElementVisible, waitForFormLoaderHidden, waitForPageStable, waitUntilPageGetsLoaded } from '../utils/elementHelper';

export class AddEmployeePage {
    private readonly page: Page;
    private firstNameInput = 'input[name="firstName"]';
    private middleNameInput = 'input[name="middleName"]';
    private lastNameInput = 'input[name="lastName"]';
    private saveButton = 'role=button[name="Save"]';
    private employeeListOption = 'a:has-text("Employee List")';
    private createLoginToggle = '.oxd-form-row.user-form-header .oxd-switch-input';
    private userNameField = 'div.oxd-input-group:has(label:has-text("Username")) input';
    private passwordField = 'input[type="password"] >> nth=0';
    private confirmPasswordField = 'input[type="password"] >> nth=1';
    private popUpToast = '.oxd-toast-content--success .oxd-text--toast-title';
    private employeeIdInput = 'div.oxd-input-group:has(label:has-text("Employee Id")) input';

    constructor(page: Page) {
        this.page = page;
    }

    async addEmployeeDetails(employee: Employee): Promise<void>{
        await waitForElementVisible(this.page, this.firstNameInput);

        await fillInput(this.page, this.firstNameInput, employee.firstName);
        await fillInput(this.page, this.middleNameInput, employee.middleName);
        await fillInput(this.page, this.lastNameInput, employee.lastName);
        await fillInput(this.page, this.employeeIdInput, String(employee.employeeId));

        await clickElement(this.page, this.createLoginToggle);

        await waitForElementVisible(this.page, this.userNameField);
        
        await fillInput(this.page, this.userNameField, employee.username);
        await fillInput(this.page, this.passwordField, employee.password);
        await fillInput(this.page, this.confirmPasswordField, employee.password);

        await clickElement(this.page, this.saveButton);
    }

    async getPopUpText():Promise<string | null>{
        await waitForElementVisible(this.page, this.popUpToast);
        return getElementText(this.page, this.popUpToast);
    }


    async navigateToEmployeeList(): Promise<void> {
        await waitUntilPageGetsLoaded(this.page);
        await waitForFormLoaderHidden(this.page);
        await waitForElementVisible(this.page, this.employeeListOption);
        await Promise.all([
            this.page.waitForURL(/pim\/viewEmployeeList/),
            clickElement(this.page, this.employeeListOption)
        ]);
        await waitForPageStable(this.page);
    }
}