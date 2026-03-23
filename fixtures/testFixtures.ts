import { test as base, type Page, type TestInfo } from '@playwright/test';
import { ensureAdminDashboardOrLogin, reauthenticateAsAdmin } from '../utils/authHelper';
import { LoginPage } from '../pages/loginPage';
import { DashboardPage } from '../pages/dashboardPage';
import { LoginData } from '../dataFactory/loginData';
import { LoginCredentials } from '../dataObjects/login';
import { PimPage } from '../pages/pimPage';
import { AddEmployeePage } from '../pages/addEmployeePage';
import { UserType } from '../enums/userType';
import { Employee } from '../dataObjects/addEmployee';
import { AddEmployeeData } from '../dataFactory/addEmployeeData';
import { AdminPage } from '../pages/adminPage';
import { SystemUserData } from '../dataFactory/systemUserData';
import { SystemUser } from '../dataObjects/systemUser';
import { MyInfoPage } from '../pages/myInfoPage';
import { PersonalDetails } from '../dataObjects/personalDetails';
import { PersonalDetailsData } from '../dataFactory/personalDetailsData';
import { QualificationsPage } from '../pages/qualificationsPage';
import { WorkExperienceData } from '../dataFactory/qualifications/workExperienceData';
import { WorkExperience } from '../dataObjects/qualifications/workExperience';
import { Education } from '../dataObjects/qualifications/education';
import { EducationData } from '../dataFactory/qualifications/educationData';
import { Skills } from '../dataObjects/qualifications/skills';
import { SkillsData } from '../dataFactory/qualifications/skillsData';
import { Languages } from '../dataObjects/qualifications/languages';
import { LanguagesData } from '../dataFactory/qualifications/languagesData';
import { License } from '../dataObjects/qualifications/license';
import { LicenseData } from '../dataFactory/qualifications/licenseData';
import { Attachment } from '../dataObjects/qualifications/attachment';
import { AttachmentData } from '../dataFactory/qualifications/attachmentData';
import { JobDetails } from '../dataObjects/jobDetails';
import { JobDetailsData } from '../dataFactory/jobDetailsData';
import { RecruitmentPage } from '../pages/recruitmentPage';
import { Candidate } from '../dataObjects/candidate';
import { CandidateData } from '../dataFactory/candidateData';
import { withAdminSessionLock, waitForAdminSessionLockReleased } from '../utils/adminSessionLock';

type MyFixtures = {
    loginPage: LoginPage;
    validUser: LoginCredentials;
    invalidUser: LoginCredentials;
    dashboardPage: DashboardPage;
    pimPage: PimPage;
    addEmployeePage: AddEmployeePage;
    newEmployee: Employee;
    adminPage: AdminPage;
    newSystemUser: SystemUser;
    myInfoPage: MyInfoPage;
    personalDetails: PersonalDetails;
    qualificationsPage: QualificationsPage;
    workExperience: WorkExperience;
    education: Education;
    skills: Skills;
    languages: Languages;
    license: License;
    attachment: Attachment;
    jobDetails: JobDetails;
    recruitmentPage: RecruitmentPage;
    newCandidate: Candidate;
    sessionRestorer: void;
}

export const test = base.extend<MyFixtures>({
    page: async ({ page, validUser }: { page: Page; validUser: LoginCredentials }, use, testInfo) => {
        if (testInfo.project.name === 'chromium-authenticated') {
            await waitForAdminSessionLockReleased();
            await ensureAdminDashboardOrLogin(page, validUser);
        }
        await use(page);
    },

    loginPage: async ({ page }: { page: Page }, use) => {
        await use(new LoginPage(page));
    },

    dashboardPage: async ({ page }: { page: Page }, use) => {
        await use(new DashboardPage(page));
    },

    validUser: async ({}, use) => {
        await use(LoginData.getData(UserType.ValidUser));
    },

    invalidUser: async ({}, use) => {
        await use(LoginData.getData(UserType.InvalidUser));
    },

    pimPage: async ({ page }: { page: Page }, use) => {
        await use(new PimPage(page));
    },

    addEmployeePage: async ({ page }: { page: Page }, use) => {
        await use(new AddEmployeePage(page));
    },

    newEmployee: async ({}, use) => {
        await use(AddEmployeeData.getData());
    },

    adminPage: async ({ page }: { page: Page }, use) => {
        await use(new AdminPage(page));
    },

    newSystemUser: async ({}, use) => {
        await use(SystemUserData.getData());
    },

    myInfoPage: async ({ page }: { page: Page }, use) => {
        await use(new MyInfoPage(page));
    },

    personalDetails: async ({}, use) => {
        await use(PersonalDetailsData.getData());
    },

    qualificationsPage: async ({ page }: { page: Page }, use) => {
        await use(new QualificationsPage(page));
    },

    workExperience: async ({}, use) => {
        await use(WorkExperienceData.getData());
    },

    education: async ({}, use) => {
        await use(EducationData.getData());
    },

    skills: async ({}, use) => {
        await use(SkillsData.getData());
    },

    languages: async ({}, use) => {
        await use(LanguagesData.getData());
    },

    license: async ({}, use) => {
        await use(LicenseData.getData());
    },

    attachment: async ({}, use) => {
        await use(AttachmentData.getData());
    },

    jobDetails: async ({}, use) => {
        await use(JobDetailsData.getData());
    },

    recruitmentPage: async ({ page }: { page: Page }, use) => {
        await use(new RecruitmentPage(page));
    },

    newCandidate: async ({}, use) => {
        await use(CandidateData.getData());
    },

    /**
     * Opt-in fixture for tests that log in as a different user and invalidate the shared Admin session.
     * Restores Admin session in teardown so subsequent tests receive valid storage state.
     */
    sessionRestorer: async ({ page }: { page: Page }, use: () => Promise<void>, testInfo: TestInfo) => {
        if (testInfo.project.name !== 'chromium-authenticated') {
            await use();
            return;
        }

        await withAdminSessionLock(async () => {
            await use();
            if (!page.isClosed()) {
                await reauthenticateAsAdmin(page);
            }
        });
    },
});

export { expect } from '@playwright/test';