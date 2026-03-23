import type { Page } from '@playwright/test';
import type { LoginCredentials } from '../dataObjects/login';
import {
  fillInput,
  clickElement,
  getElementText,
  waitUntilPageGetsLoaded
} from '../utils/elementHelper';

export class LoginPage {
    private readonly page: Page;
    private usernameInput = 'input[name="username"]';
    private passwordInput = 'input[name="password"]';
    private loginButton = 'button[type="submit"]';
    private errorToast = 'div.oxd-alert--error p';

    constructor(page: Page) {
        this.page = page;
    }

    async goto(): Promise<void> {
        await this.page.goto('/web/index.php/auth/login');
        await waitUntilPageGetsLoaded(this.page);
    }

    async login(credentials: LoginCredentials): Promise<void> {
        await fillInput(this.page, this.usernameInput, credentials.username);
        await fillInput(this.page, this.passwordInput, credentials.password);

        await clickElement(this.page, this.loginButton);
        
    }

    async getErrorMessage(): Promise<string | null> {
        return await getElementText(this.page, this.errorToast);
    }
}