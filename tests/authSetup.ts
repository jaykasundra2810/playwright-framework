import { test as setup } from '@playwright/test';
import { LoginData } from '../dataFactory/loginData';
import { UserType } from '../enums/userType';
import { LoginPage } from '../pages/loginPage';
import { withLockedAuthStorageWrite } from '../utils/authStorageLock';

const authFile = 'playwright/.auth/user.json';

setup('Authenticate as Admin and save session for reuse', async ({ page }) => {
  const validUser = LoginData.getData(UserType.ValidUser);
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(validUser);
  await page.waitForURL(/dashboard/);
  await withLockedAuthStorageWrite(async () => {
    await page.context().storageState({ path: authFile });
  });
});