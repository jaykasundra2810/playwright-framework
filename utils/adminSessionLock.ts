import * as fs from 'fs';
import * as path from 'path';

const LOCK_DIR = path.join(process.cwd(), 'playwright', '.auth', '.admin-session-lock');
const POLL_MS = 100;
const TIMEOUT_MS = 300_000;

async function acquireLock(deadline: number): Promise<void> {
  for (;;) {
    if (!fs.existsSync(LOCK_DIR)) {
      const acquired = await fs.promises.mkdir(LOCK_DIR, { recursive: false }).then(
        () => true,
        (err: unknown) => {
          if (err && typeof err === 'object' && 'code' in err) {
            const code = (err as { code?: string }).code;
            if (code === 'EEXIST') return false;
          }
          throw err;
        },
      );
      if (acquired) return;
    }

    if (Date.now() >= deadline) {
      throw new Error(`Timed out waiting for admin session lock at ${LOCK_DIR}`);
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
}

async function releaseLock(): Promise<void> {
  await fs.promises.rm(LOCK_DIR, { recursive: true, force: true }).catch(() => {});
}

export async function withAdminSessionLock(run: () => Promise<void>): Promise<void> {
  const deadline = Date.now() + TIMEOUT_MS;
  await acquireLock(deadline);
  await run().finally(() => releaseLock());
}

export async function waitForAdminSessionLockReleased(timeoutMs: number = TIMEOUT_MS): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (fs.existsSync(LOCK_DIR)) {
    if (Date.now() >= deadline) {
      throw new Error(`Timed out waiting for admin session lock to release at ${LOCK_DIR}`);
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
}

