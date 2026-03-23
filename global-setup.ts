import * as fs from 'fs';
import * as path from 'path';

async function globalSetup(): Promise<void> {
  console.log('Running global setup...');

  // Create playwright/.auth directory for storing authentication state
  const authDir = path.join(process.cwd(), 'playwright', '.auth');
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
    console.log(`Created auth directory: ${authDir}`);
  }

  // Create reports directory structure for Smart Reporter and other outputs
  const reportsSmartDir = path.join(process.cwd(), 'reports', 'smart');
  if (!fs.existsSync(reportsSmartDir)) {
    fs.mkdirSync(reportsSmartDir, { recursive: true });
  }

  // Validate test data exists
  const usersPath = path.join(process.cwd(), 'testData', 'users.json');
  if (!fs.existsSync(usersPath)) {
    throw new Error(`Test data not found at ${usersPath}. Ensure testData/users.json exists.`);
  }

  // Optional: Validate users.json has required structure (validUser)
  const usersData = JSON.parse(fs.readFileSync(usersPath, 'utf-8'));
  if (!usersData.validUser?.username || !usersData.validUser?.password) {
    throw new Error('testData/users.json must contain validUser with username and password.');
  }

  console.log('Global setup completed.');
}

export default globalSetup;