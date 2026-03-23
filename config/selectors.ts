/**
 * OrangeHRM-specific UI selectors. Centralized here so utils stay free of app-specific locators.
 * Pages may use these or define their own private locators.
 */
export const ORANGEHRM_SELECTORS = {
  formLoader: '.oxd-form-loader',
  tableCell: '.oxd-table-cell',
} as const;
