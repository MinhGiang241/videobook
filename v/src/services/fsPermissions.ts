import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

/**
 * Grant Modify (includes Delete) permission to Authenticated Users on Windows
 * so thumbnails remain deletable even after reinstalling Windows or switching accounts.
 * Never throws so thumbnail saving always succeeds.
 */
export async function ensureThumbDeletable(filePath: string): Promise<void> {
  if (process.platform !== "win32" || !filePath) return;
  try {
    await execFileAsync("icacls", [
      filePath,
      "/grant",
      "Authenticated Users:(M)",
    ]);
  } catch {
    // Best-effort only (e.g. legacy files owned by an old Windows SID)
  }
}
