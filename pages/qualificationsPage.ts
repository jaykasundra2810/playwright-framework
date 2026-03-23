import { Page } from "@playwright/test";
import { clickElement, fillInput, getElementText, isElementVisible, uploadFile, waitForElementVisible } from "../utils/elementHelper";
import { WorkExperience } from "../dataObjects/qualifications/workExperience";
import { Education } from "../dataObjects/qualifications/education";
import { Skills } from "../dataObjects/qualifications/skills";
import { Languages } from "../dataObjects/qualifications/languages";
import { License } from "../dataObjects/qualifications/license";
import { Attachment } from "../dataObjects/qualifications/attachment";
import { selectRandomDropdownOption } from "../utils/randomDataUtil";


export class QualificationsPage {
    private readonly page: Page;

    private qualificationsTitle = 'role=heading[name="Qualifications"]';
    private workExperienceAddButton = 'div.orangehrm-action-header:has(h6:has-text("Work Experience")) button';
    private companyInput = 'div.oxd-input-group:has(label:has-text("Company")) input';
    private jobTitleInput = 'div.oxd-input-group:has(label:has-text("Job Title")) input';
    private fromDateInput = 'div.oxd-input-group:has(label:has-text("From")) input';
    private toDateInput = 'div.oxd-input-group:has(label:has-text("To")) input';
    private commentInput = 'div.oxd-input-group:has(label:has-text("Comment")) textarea';
    private saveButton = 'role=button[name="Save"]';
    private popUpToast = '.oxd-toast-content--success .oxd-text--toast-title';
    private workExperienceTableRow = 'div.oxd-table:has(div.oxd-table-header-cell:has-text("Company")) div.oxd-table-card';
    private educationAddButton = 'div.orangehrm-action-header:has(h6:has-text("Education")) button';
    private skillsAddButton = 'div.orangehrm-action-header:has(h6:has-text("Skills")) button';
    private languagesAddButton = 'div.orangehrm-action-header:has(h6:has-text("Languages")) button';
    private licenseAddButton = 'div.orangehrm-action-header:has(h6:has-text("License")) button';
    private attachmentsAddButton = 'div.orangehrm-action-header:has(h6:has-text("Attachments")) button';
    private addEducationFormTitle = 'role=heading[name="Add Education"]';
    private levelDropdown = 'div.oxd-input-group:has(label:has-text("Level")) .oxd-select-text-input';
    private instituteInput = 'div.oxd-input-group:has(label:has-text("Institute")) input';
    private yearInput = 'div.oxd-input-group:has(label:has-text("Year")) input';
    private startDateInput = 'div.oxd-input-group:has(label:has-text("Start Date")) input';
    private endDateInput = 'div.oxd-input-group:has(label:has-text("End Date")) input';
    private educationSaveButton = 'form:has(label:has-text("Level")) >> role=button[name="Save"]';
    private addSkillFormTitle = 'role=heading[name="Add Skill"]';
    private skillDropdown = 'div.oxd-input-group:has(label:has-text("Skill")) .oxd-select-text-input';
    private yearsOfExperienceInput = 'div.oxd-input-group:has(label:has-text("Years of Experience")) input';
    private skillsCommentsInput = 'div.oxd-input-group:has(label:has-text("Comments")) textarea';
    private skillSaveButton = 'form:has(label:has-text("Skill")) >> role=button[name="Save"]';
    private addLanguageFormTitle = 'role=heading[name="Add Language"]';
    private languageDropdown = 'div.oxd-input-group:has(label:has-text("Language")) .oxd-select-text-input';
    private fluencyDropdown = 'div.oxd-input-group:has(label:has-text("Fluency")) .oxd-select-text-input';
    private competencyDropdown = 'div.oxd-input-group:has(label:has-text("Competency")) .oxd-select-text-input';
    private languagesCommentsInput = 'div.oxd-input-group:has(label:has-text("Comments")) textarea';
    private languageSaveButton = 'form:has(label:has-text("Language")) >> role=button[name="Save"]';
    private licenseTypeDropdown = 'div.oxd-input-group:has(label:has-text("License Type")) .oxd-select-text-input';
    private licenseNumberInput = 'div.oxd-input-group:has(label:has-text("License Number")) input';
    private issuedDateInput = 'div.oxd-input-group:has(label:has-text("Issued Date")) input';
    private expiryDateInput = 'div.oxd-input-group:has(label:has-text("Expiry Date")) input';
    private licenseSaveButton = 'form:has(label:has-text("License Type")) >> role=button[name="Save"]';
    private attachmentFileInput = 'div.oxd-input-group:has(label:has-text("Select File")) input[type="file"]';
    private attachmentCommentInput = 'div.oxd-input-group:has(label:has-text("Comment")) textarea';
    private attachmentSaveButton = 'form:has(label:has-text("Select File")) >> role=button[name="Save"]';
    private educationTableRow = 'div.oxd-table:has(div.oxd-table-header-cell:has-text("Level")) div.oxd-table-card';
    private skillTableRow = 'div.oxd-table:has(div.oxd-table-header-cell:has-text("Skill")) div.oxd-table-card';
    private languageTableRow = 'div.oxd-table:has(div.oxd-table-header-cell:has-text("Language")) div.oxd-table-card';
    private licenseTableRow = 'div.oxd-table:has(div.oxd-table-header-cell:has-text("License Type")) div.oxd-table-card';
    private attachmentTableRow = 'div.oxd-table:has(div.oxd-table-header-cell:has-text("File Name")) div.oxd-table-card';
    private addLicenseFormTitle = 'role=heading[name="Add License"]';
    private addAttachmentFormTitle = 'role=heading[name="Add Attachment"]';
    private dropdownOptionSelector = '.oxd-select-dropdown .oxd-select-option span';

    constructor(page: Page) {
        this.page = page;
    }

    async clickAddWorkExperience(): Promise<void>{
        await waitForElementVisible(this.page, this.workExperienceAddButton);
        await clickElement(this.page, this.workExperienceAddButton);
    }

     async isQualificationsTitleVisible(): Promise<boolean> {
        await waitForElementVisible(this.page, this.qualificationsTitle);
        return await isElementVisible(this.page, this.qualificationsTitle);
    }

    async addWorkExperience(data: WorkExperience): Promise<void> {
        await fillInput(this.page, this.companyInput, data.company);
        await fillInput(this.page, this.jobTitleInput, data.jobTitle);
        if (data.fromDate) await fillInput(this.page, this.fromDateInput, data.fromDate);
        if (data.toDate) await fillInput(this.page, this.toDateInput, data.toDate);
        if (data.comment) await fillInput(this.page, this.commentInput, data.comment);
        await clickElement(this.page, this.saveButton);
    }

    async getPopUpText(): Promise<string | null> {
        await waitForElementVisible(this.page, this.popUpToast);
        return getElementText(this.page, this.popUpToast);
    }

    async isWorkExperienceInTable(company: string): Promise<boolean> {
        const row = this.page.locator(this.workExperienceTableRow).filter({ hasText: company });
        await row.first().waitFor({ state: 'visible', timeout: 15000 });
        return true;
    }

    async clickAddEducation(): Promise<void> {
        await clickElement(this.page, this.educationAddButton);
        await waitForElementVisible(this.page, this.addEducationFormTitle);
    }

    async addEducation(data: Education): Promise<string> {
        const selectedLevel = await selectRandomDropdownOption(this.page, this.levelDropdown, this.dropdownOptionSelector);
        await fillInput(this.page, this.instituteInput, data.institute);
        if (data.year) await fillInput(this.page, this.yearInput, data.year);
        if (data.startDate) await fillInput(this.page, this.startDateInput, data.startDate);
        if (data.endDate) await fillInput(this.page, this.endDateInput, data.endDate);
        await clickElement(this.page, this.educationSaveButton);
        return selectedLevel;
    }

    async isEducationInTable(level: string): Promise<boolean> {
        const row = this.page.locator(this.educationTableRow).filter({ hasText: level });
        await row.first().waitFor({ state: 'visible', timeout: 15000 });
        return true;
    }

    async clickAddSkill(): Promise<void> {
        await clickElement(this.page, this.skillsAddButton);
        await waitForElementVisible(this.page, this.addSkillFormTitle);
    }

    async addSkill(data: Skills): Promise<string> {
        const selectedSkill = await selectRandomDropdownOption(this.page, this.skillDropdown, this.dropdownOptionSelector);
        if (data.yearsOfExperience) await fillInput(this.page, this.yearsOfExperienceInput, data.yearsOfExperience);
        if (data.comments) await fillInput(this.page, this.skillsCommentsInput, data.comments);
        await clickElement(this.page, this.skillSaveButton);
        return selectedSkill;
    }

    async isSkillInTable(skill: string): Promise<boolean> {
        const row = this.page.locator(this.skillTableRow).filter({ hasText: skill });
        await row.first().waitFor({ state: 'visible', timeout: 15000 });
        return true;
    }

    async clickAddLanguage(): Promise<void> {
        await clickElement(this.page, this.languagesAddButton);
        await waitForElementVisible(this.page, this.addLanguageFormTitle);
    }

    async addLanguage(data: Languages): Promise<string> {
        const selectedLanguage = await selectRandomDropdownOption(this.page, this.languageDropdown, this.dropdownOptionSelector);
        await selectRandomDropdownOption(this.page, this.fluencyDropdown, this.dropdownOptionSelector);
        await selectRandomDropdownOption(this.page, this.competencyDropdown, this.dropdownOptionSelector);
        if (data.comments) await fillInput(this.page, this.languagesCommentsInput, data.comments);
        await clickElement(this.page, this.languageSaveButton);
        return selectedLanguage;
    }

    async isLanguageInTable(language: string): Promise<boolean> {
        const row = this.page.locator(this.languageTableRow).filter({ hasText: language });
        await row.first().waitFor({ state: 'visible', timeout: 15000 });
        return true;
    }

    async clickAddLicense(): Promise<void> {
        await clickElement(this.page, this.licenseAddButton);
        await waitForElementVisible(this.page, this.addLicenseFormTitle);
    }

    async addLicense(data: License): Promise<string> {
        const selectedLicenseType = await selectRandomDropdownOption(this.page, this.licenseTypeDropdown, this.dropdownOptionSelector);
        if (data.licenseNumber) await fillInput(this.page, this.licenseNumberInput, data.licenseNumber);
        if (data.issuedDate) await fillInput(this.page, this.issuedDateInput, data.issuedDate);
        if (data.expiryDate) await fillInput(this.page, this.expiryDateInput, data.expiryDate);
        await clickElement(this.page, this.licenseSaveButton);
        return selectedLicenseType;
    }

    async isLicenseInTable(licenseType: string): Promise<boolean> {
        const row = this.page.locator(this.licenseTableRow).filter({ hasText: licenseType });
        await row.first().waitFor({ state: 'visible', timeout: 15000 });
        return true;
    }

    async clickAddAttachment(): Promise<void> {
        await clickElement(this.page, this.attachmentsAddButton);
        await waitForElementVisible(this.page, this.addAttachmentFormTitle);
    }

    async addAttachment(data: Attachment): Promise<void> {
        await uploadFile(this.page, this.attachmentFileInput, data.filePath);
        if (data.comment) await fillInput(this.page, this.attachmentCommentInput, data.comment);
        await clickElement(this.page, this.attachmentSaveButton);
    }

    async isAttachmentInTable(fileName: string): Promise<boolean> {
        const row = this.page.locator(this.attachmentTableRow).filter({ hasText: fileName });
        await row.first().waitFor({ state: 'visible', timeout: 15000 });
        return true;
    }

}