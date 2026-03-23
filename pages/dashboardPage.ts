import type { Page } from '@playwright/test';
import { clickElement, waitForFormLoaderHidden, waitForPageStable } from '../utils/elementHelper';


export class DashboardPage {
    private readonly page: Page;
    private accountsMenu = '.oxd-userdropdown-tab';
    private logoutOption = 'role=menuitem[name="Logout"]';
    private pimOption = 'role=link[name="PIM"]';
    private adminOption = 'role=link[name="Admin"]';
    private recruitmentOption = 'role=link[name="Recruitment"]';
    private myInfoOption = 'role=link[name="My Info"]';
    private accountProfileImage = 'img.oxd-userdropdown-img, .oxd-userdropdown img';
 
    
    constructor(page: Page) {
        this.page = page;
    }

    async logout(){
        if (/\/auth\/login/i.test(this.page.url())) return;

        await clickElement(this.page, this.accountsMenu);
        await clickElement(this.page, this.logoutOption);

        const redirectedToLogin = await this.page
            .waitForURL(/auth\/login/i, { timeout: 15000 })
            .then(() => true, () => false);

        if (!redirectedToLogin && !/\/auth\/login/i.test(this.page.url())) {
            await this.page.goto('/web/index.php/auth/login', { waitUntil: 'domcontentloaded', timeout: 30000 });
        }
    }

    async redirectToPim(): Promise<void>{
        await Promise.all([
            this.page.waitForURL(/pim\/viewEmployeeList/),
            clickElement(this.page, this.pimOption)
        ])   
    }

    async hasAdminAccess(): Promise<boolean>{
        // Avoid role/css brittleness: menu items may render as links or buttons.
        const adminCount = await this.page.getByText('Admin', { exact: true }).count();
        const pimCount = await this.page.getByText('PIM', { exact: true }).count();
        const recruitmentCount = await this.page.getByText('Recruitment', { exact: true }).count();
        return adminCount > 0 || pimCount > 0 || recruitmentCount > 0;
    }

    async redirectToAdmin(): Promise<void>{
        await Promise.all([
            this.page.waitForURL(/admin\/viewSystemUsers/),
            clickElement(this.page, this.adminOption)
        ])   
    }

    async redirectToRecruitment(): Promise<void>{
        await Promise.all([
            this.page.waitForURL(/recruitment\/viewCandidates/),
            clickElement(this.page, this.recruitmentOption)
        ])   
    }

    async redirectToMyInfo(): Promise<void>{
        await Promise.all([
            this.page.waitForURL(/viewPersonalDetails\/empNumber/),
            clickElement(this.page, this.myInfoOption)
        ])   
    }

    async isProfilePictureInAccountMenuVisible(): Promise<boolean> {
        await clickElement(this.page, this.accountsMenu);
        const isVisible = await this.page.locator(this.accountProfileImage).isVisible();
        return isVisible;
    }

    private async hasAccessTo(path: string, expectedUrlPattern: RegExp): Promise<boolean> {
        await this.page.goto(path, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await waitForPageStable(this.page);
        await waitForFormLoaderHidden(this.page);
        return expectedUrlPattern.test(this.page.url());
    }

    async canAccessAdminPage(): Promise<boolean> {
        return this.hasAccessTo('/web/index.php/admin/viewSystemUsers', /admin\/viewSystemUsers/i);
    }

    async canAccessPimPage(): Promise<boolean> {
        return this.hasAccessTo('/web/index.php/pim/viewEmployeeList', /pim\/viewEmployeeList/i);
    }

    async canAccessRecruitmentPage(): Promise<boolean> {
        return this.hasAccessTo('/web/index.php/recruitment/viewCandidates', /recruitment\/viewCandidates/i);
    }

}

