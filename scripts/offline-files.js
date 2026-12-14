// Runs after a build. Writes files.js (everything the app needs offline) and
// stamps the same build ID into the service worker, so phones notice updates.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

// Not needed in the field: the live counter, the large printable and the vector QR code.
const ONLINE_ONLY = ['stats.html', 'ecosnap-printables.pdf', 'qr.svg'];
const GENERATED = ['files.js', 'service-worker.js'];

export function writeOfflineFiles(dir) {
  const files = readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && !entry.name.startsWith('.'))
    .map(entry => relative(dir, join(entry.parentPath, entry.name)).split(sep).join('/'))
    .filter(file => !ONLINE_ONLY.includes(file) && !GENERATED.includes(file))
    .sort();

  const hash = createHash('sha256');
  for (const file of [...files, 'service-worker.js']) hash.update(file).update(readFileSync(join(dir, file)));
  const buildId = hash.digest('hex').slice(0, 12);

  const list = ['./', './files.js', ...files.map(file => './' + file)];
  writeFileSync(join(dir, 'files.js'),
    `self.ECO_CACHE='ecosnap-${buildId}';\nself.ECO_FILES=${JSON.stringify(list)};\n`);

  const worker = join(dir, 'service-worker.js');
  writeFileSync(worker, readFileSync(worker, 'utf8').replace('__BUILD_ID__', buildId));
  return { buildId, list };
}
