import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'dist-release');
const OUT_FILE = path.join(OUT_DIR, 'aethos-med-source-clean.zip');

const EXCLUDED_DIRS = new Set([
  'node_modules',
  'dist',
  'build',
  'dist-release',
  '.git',
  '.aistudio',
  'coverage'
]);

function shouldExcludeFile(relPath) {
  const base = path.basename(relPath);
  if (base === '.DS_Store') return true;
  if (base.endsWith('.log')) return true;
  if (base.startsWith('.env') && base !== '.env.example') return true;
  if (base.endsWith('.zip')) return true;
  return false;
}

function collectFiles(dir, zip, rootDir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(rootDir, fullPath).split(path.sep).join('/');

    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name)) continue;
      collectFiles(fullPath, zip, rootDir);
    } else if (entry.isFile()) {
      if (shouldExcludeFile(relPath)) continue;
      const content = fs.readFileSync(fullPath);
      zip.file(relPath, content);
    }
  }
}

async function main() {
  const zip = new JSZip();
  collectFiles(ROOT, zip, ROOT);

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const buffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 }
  });
  fs.writeFileSync(OUT_FILE, buffer);

  const fileCount = Object.keys(zip.files).length;
  const sizeKb = (buffer.length / 1024).toFixed(1);
  console.log(`ARCHIVE_READY: ${path.relative(ROOT, OUT_FILE)} (${fileCount} fichiers, ${sizeKb} Ko)`);
}

main().catch((err) => {
  console.error('PACKAGE_ERROR:', err);
  process.exit(1);
});
