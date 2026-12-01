import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const manifestPath = path.join(root, 'manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
function fail(message) { throw new Error('ECG package validation failed: ' + message); }
function assert(value, message) { if (!value) fail(message); }
function digest(buffer) { return createHash('sha256').update(buffer).digest('hex'); }
function safeRelative(value) {
  return typeof value === 'string' && value.length > 0 && value.length <= 240 &&
    !value.startsWith('/') && !value.includes('\\') && !value.includes(':') &&
    value.split('/').every(part => part && part !== '.' && part !== '..');
}

assert(manifest.schema === 'shbace-ecg-pack-v1', 'Unexpected package schema.');
assert(manifest.packageId === 'ecg-complete', 'Unexpected package ID.');
assert(/^[A-Za-z0-9._-]{1,64}$/.test(manifest.version), 'Invalid package version.');
assert(Number.isInteger(manifest.fileCount) && manifest.fileCount === manifest.files.length,
  'Declared file count does not match the file list.');
assert(Array.isArray(manifest.files) && manifest.files.length === 33, 'The complete ECG pack must contain 33 payload files.');
assert(Array.isArray(manifest.assembledFiles) && manifest.assembledFiles.length === 2,
  'Both thorax and valve-heart models must be assembled.');

const seen = new Set();
let total = 0;
const buffers = new Map();
for (const item of manifest.files) {
  assert(item && safeRelative(item.path), 'Unsafe package path.');
  assert(!seen.has(item.path), 'Duplicate package path: ' + item.path);
  seen.add(item.path);
  assert(Number.isInteger(item.bytes) && item.bytes >= 0 && item.bytes <= 32 * 1024 * 1024,
    'Invalid file size: ' + item.path);
  assert(/^[a-f0-9]{64}$/i.test(item.sha256), 'Invalid SHA-256: ' + item.path);
  const ext = item.path.toLowerCase();
  assert(ext.endsWith('.jpg') || ext.endsWith('.json') || /\.bin\.part\d{3}$/.test(ext),
    'Executable or unsupported file type in package: ' + item.path);
  const absolute = path.resolve(root, item.path);
  assert(absolute.startsWith(root + path.sep), 'Package path escapes its folder.');
  const bytes = await readFile(absolute);
  assert(bytes.byteLength === item.bytes, 'Byte length mismatch: ' + item.path);
  assert(digest(bytes) === item.sha256.toLowerCase(), 'SHA-256 mismatch: ' + item.path);
  total += bytes.byteLength;
  buffers.set(item.path, bytes);
}
assert(total === manifest.totalBytes, 'Manifest totalBytes mismatch.');
assert(manifest.totalBytes === 16073594, 'Unexpected ECG package payload size.');
assert([...seen].filter(p => p.startsWith('assets/ecg-cases/')).length === 16,
  'Expected 16 original ECG case images.');
assert(seen.has('assets/models/thorax.json') && seen.has('assets/models/valve-heart.json'),
  'Missing 3D model metadata.');

const assembledSeen = new Set();
for (const model of manifest.assembledFiles) {
  assert(safeRelative(model.path) && model.path.startsWith('assets/models/') && model.path.endsWith('.bin'),
    'Invalid assembled model path.');
  assert(!assembledSeen.has(model.path), 'Duplicate assembled model.');
  assembledSeen.add(model.path);
  assert(Array.isArray(model.chunkPaths) && model.chunkPaths.length > 0, 'Missing model chunks.');
  const chunks = [];
  let chunkTotal = 0;
  for (const chunkPath of model.chunkPaths) {
    assert(seen.has(chunkPath) && /\.bin\.part\d{3}$/.test(chunkPath),
      'Missing or invalid model chunk: ' + chunkPath);
    const buffer = buffers.get(chunkPath);
    chunkTotal += buffer.byteLength;
    chunks.push(buffer);
  }
  const assembled = Buffer.concat(chunks);
  assert(chunkTotal === model.bytes && assembled.byteLength === model.bytes,
    'Assembled model byte count mismatch: ' + model.path);
  assert(digest(assembled) === model.sha256.toLowerCase(),
    'Assembled model SHA-256 mismatch: ' + model.path);
}
assert(assembledSeen.has('assets/models/thorax.bin') &&
  assembledSeen.has('assets/models/valve-heart.bin'), 'Required 3D models are incomplete.');

console.log('ECG package valid: ' + manifest.fileCount + ' files, ' +
  manifest.totalBytes + ' bytes (' + (manifest.totalBytes / 1048576).toFixed(2) +
  ' MiB), 16 case images and 2 verified 3D models.');