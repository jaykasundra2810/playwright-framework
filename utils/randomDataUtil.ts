import { Page } from "@playwright/test";
import { clickElement, waitForFormLoaderHidden } from "./elementHelper";

const CHARSET = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';

export function getRandomString(length: number): string {
  let result = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * CHARSET.length);
    result += CHARSET[randomIndex];
  }
  return result;
}

export function getUniqueId(): number {
  return Math.floor(100000 + Math.random() * 900000);
}

export function getRandomPassword(length: number = 8): string {
    const chars = CHARSET + DIGITS;
    let result = '';
  
    // Ensure at least one letter and one number
    result += CHARSET[Math.floor(Math.random() * CHARSET.length)];
    result += DIGITS[Math.floor(Math.random() * DIGITS.length)];
  
    // Fill the rest randomly
    for (let i = 2; i < length; i++) {
      result += chars[Math.floor(Math.random() * chars.length)];
    }
  
    // Shuffle the result so letter/number aren't always at the start
    return result.split('').sort(() => Math.random() - 0.5).join('');
  }

export function getRandomDateRangeWithSixMonthDifference(): { fromDate: string; toDate: string } {
  const startYear = 2018 + Math.floor(Math.random() * 5);
  const startMonth = Math.floor(Math.random() * 12);
  const startDay = 1 + Math.floor(Math.random() * 28);

  const fromDate = new Date(startYear, startMonth, startDay);
  const toDate = new Date(fromDate);
  toDate.setMonth(toDate.getMonth() + 6);

  const formatYyyyDdMm = (date: Date): string => {
    const year = date.getFullYear();
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${day}-${month}`;
  };

  return {
    fromDate: formatYyyyDdMm(fromDate),
    toDate: formatYyyyDdMm(toDate),
  };
}

export function getRandomYear(minYear: number = 2015, range: number = 10): string {
    return String(minYear + Math.floor(Math.random() * range));
}

export function getRandomFromArray<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)]!;
}

export function getRandomYears(min: number = 1, max: number = 20): string {
  return String(min + Math.floor(Math.random() * (max - min + 1)));
}

/**
 * Selects a random option from a dropdown. All selectors must be passed by the caller
 * to keep utils free of UI locators (framework guideline).
 */
export async function selectRandomDropdownOption(
  page: Page,
  dropdownSelector: string,
  optionSelector: string
): Promise<string> {
  await waitForFormLoaderHidden(page);
  await clickElement(page, dropdownSelector);

  await page.locator(optionSelector).filter({ hasNotText: /No records found/i }).first()
    .waitFor({ state: 'visible', timeout: 10000 });

  const options = page.locator(optionSelector).filter({ hasNotText: /No records found/i });
  await options.first().waitFor({ state: 'visible', timeout: 5000 });

  const count = await options.count();
  if (count === 0) throw new Error(`No options found in dropdown: ${dropdownSelector}`);

  const randomIndex = Math.floor(Math.random() * count);
  const option = options.nth(randomIndex);
  const text = (await option.textContent())?.trim() ?? '';
  await option.click();
  return text;
}

export function getRandomDate(): string {
  const year = 2020 + Math.floor(Math.random() * 5);
  const month = 1 + Math.floor(Math.random() * 12);
  const day = 1 + Math.floor(Math.random() * 28);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${year}-${pad(day)}-${pad(month)}`;
}

export function getUniqueUsername(prefix: string = 'user'): string {
  const timestamp = Date.now().toString(36);
  const random = getRandomString(4);
  return `${prefix}_${timestamp}_${random}`;
}