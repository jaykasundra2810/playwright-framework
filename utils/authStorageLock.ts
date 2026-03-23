import * as fs from 'fs';
import * as path from 'path';

const LOCK_DIR = path.join(process.cwd(), 'playwright', '.auth', '.storage-write-lock');
const POLL_MS = 75;
const TIMEOUT_MS = 120_000;

/**
 * Serializes writes to the shared `storageState` JSON when multiple Playwright workers
 * finish tests that call `reauthenticateAsAdmin` (or setup saves auth). Prevents corrupted
 * `user.json` from concurrent writes — no change to test scenarios, only I/O safety.
 */
export async function withLockedAuthStorageWrite(run: () => Promise<void>): Promise<void> {
  const deadline = Date.now() + TIMEOUT_MS;

  const acquire = async (): Promise<boolean> => {
    if (fs.existsSync(LOCK_DIR)) return false;
    return fs.promises
      .mkdir(LOCK_DIR, { recursive: false })
      .then(() => true, (err: unknown) => {
        if (err && typeof err === 'object' && 'code' in err) {
          const code = (err as { code?: string }).code;
          if (code === 'EEXIST') return false;
        }
        throw err;
      });
  };

  const release = async (): Promise<void> => {
    await fs.promises.rm(LOCK_DIR, { recursive: true, force: true }).catch(() => {});
  };

  for (;;) {
    const acquired = await acquire().catch((err) => {
      throw err;
    });
    if (acquired) break;
    if (Date.now() >= deadline) {
      throw new Error(`Timed out after ${TIMEOUT_MS}ms waiting for auth storage lock at ${LOCK_DIR}`);
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
  }

  await run().finally(() => release());
}
