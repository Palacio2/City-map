import fs from 'node:fs';
import path from 'node:path';

const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', 'coverage', '__snapshots__', '.vscode']);

/** Files under dir whose name matches the pattern. Directories are skipped by exact name only. */
export function listSourceFiles(dir, pattern) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    if (SKIP_DIRS.has(entry.name)) return [];
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return listSourceFiles(full, pattern);
    return pattern.test(entry.name) ? [full] : [];
  });
}
