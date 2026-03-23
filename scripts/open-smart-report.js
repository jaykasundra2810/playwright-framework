import { execSync } from 'child_process';
import { resolve } from 'path';

const reportPath = resolve(process.cwd(), 'reports', 'smart', 'smart-report.html');
const command = process.platform === 'win32'
  ? `start "" "${reportPath}"`
  : process.platform === 'darwin'
    ? `open "${reportPath}"`
    : `xdg-open "${reportPath}"`;

execSync(command);
