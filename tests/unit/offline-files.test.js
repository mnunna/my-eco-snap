import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { writeOfflineFiles } from '../../scripts/offline-files.js';

test('lists app files, and changes the build ID when a file changes', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ecosnap-'));
  const build = html => {
    writeFileSync(join(dir, 'index.html'), html);
    writeFileSync(join(dir, 'stats.html'), 'online only');
    writeFileSync(join(dir, 'service-worker.js'), '// __BUILD_ID__');
    return writeOfflineFiles(dir);
  };
  const first = build('one'), same = build('one'), changed = build('two');
  expect(first.list).toEqual(['./', './files.js', './index.html']);
  expect(same.buildId).toBe(first.buildId);
  expect(changed.buildId).not.toBe(first.buildId);
  expect(readFileSync(join(dir, 'service-worker.js'), 'utf8')).toBe('// ' + changed.buildId);
  rmSync(dir, { recursive: true });
});
