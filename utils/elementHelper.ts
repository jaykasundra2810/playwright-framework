import { Page } from '@playwright/test';
import { ORANGEHRM_SELECTORS } from '../config/selectors';

export async function fillInput(
  page: Page,
  selector: string,
  value: string
): Promise<void> {
  await page.locator(selector).fill(value);
}

export async function clickElement(
  page: Page,
  selector: string
): Promise<void> {
  await page.locator(selector).click();
}

export async function getElementText(
  page: Page,
  selector: string
): Promise<string | null> {
  return await page.locator(selector).textContent();
}

export async function isElementVisible(
  page: Page,
  selector: string
): Promise<boolean> {
  return await page.locator(selector).isVisible();
}

export async function waitUntilPageGetsLoaded(
  page: Page
): Promise<void> {
  await page.waitForLoadState('domcontentloaded');
}

/**
 * OrangeHRM / SPA: avoid `networkidle` — under parallel workers it often never settles
 * (long-polling, analytics), causing tests to hit the global timeout (~5 min).
 * Use `load` + form loader hidden instead (same intent: page ready for interaction).
 */
export async function waitForPageStable(page: Page, timeoutMs: number = 45000): Promise<void> {
  await page.waitForLoadState('load', { timeout: timeoutMs });
  await waitForFormLoaderHidden(page, timeoutMs);
}

/** @deprecated Prefer waitForPageStable — networkidle is unreliable for SPAs and parallel runs. */
export async function waitForNetworkIdle(page: Page): Promise<void> {
  await waitForPageStable(page);
}

/**
 * @param timeoutMs — When omitted, Playwright falls back to the test timeout (often 5m). Pass a value for toasts / fast UI to fail quickly.
 */
export async function waitForElementVisible(page: Page, selector: string, timeoutMs?: number): Promise<void> {
  await page.locator(selector).waitFor({
    state: 'visible',
    ...(timeoutMs !== undefined ? { timeout: timeoutMs } : {}),
  });
}

export async function waitForElementHidden(page: Page, selector: string, timeout?: number): Promise<void> {
  await page.locator(selector).waitFor({ state: 'hidden', timeout: timeout ?? 10000 });
}

export async function typeIntoInput(page: Page, selector: string, value: string, delay?: number): Promise<void> {
  await page.locator(selector).click();
  await page.locator(selector).clear();
  await page.locator(selector).pressSequentially(value, { delay: delay ?? 50 });
}

export async function getInputValue(page: Page, selector: string): Promise<string> {
  return (await page.locator(selector).inputValue())?.trim() ?? '';
}

export async function uploadFile(page: Page, selector: string, filePath: string): Promise<void> {
  await page.locator(selector).setInputFiles(filePath);
}

export async function selectDropdown(page: Page, dropdownSelector: string, value: string): Promise<void> {
    await clickElement(page, dropdownSelector);
    await waitForElementVisible(page, `role=option[name="${value}"]`);
    await clickElement(page, `role=option[name="${value}"]`);
}

export async function waitForFormLoaderHidden(
  page: Page,
  timeout?: number,
  loaderSelector: string = ORANGEHRM_SELECTORS.formLoader
): Promise<void> {
  const loader = page.locator(loaderSelector);
  await loader.waitFor({ state: 'hidden', timeout: timeout ?? 10000 }).catch(() => {});
}

export async function getReadOnlyFieldText(page: Page, selector: string): Promise<string> {
  return (await page.locator(selector).textContent())?.trim() ?? '';
}

export type SortOrder = 'asc' | 'desc';

export async function getTableColumnValues(
  page: Page,
  tableSelector: string,
  rowSelector: string,
  columnIndex: number,
  excludeRowWithText?: string,
  cellSelector: string = ORANGEHRM_SELECTORS.tableCell
): Promise<string[]> {
  let rows = page.locator(tableSelector).locator(rowSelector);
  if (excludeRowWithText) {
    rows = rows.filter({ hasNotText: excludeRowWithText });
  }
  const count = await rows.count();
  const values: string[] = [];

  for (let i = 0; i < count; i++) {
    const cells = rows.nth(i).locator(cellSelector);
    const cellCount = await cells.count();
    if (columnIndex < cellCount) {
      const text = (await cells.nth(columnIndex).textContent())?.trim() ?? '';
      values.push(text);
    }
  }
  return values;
}
