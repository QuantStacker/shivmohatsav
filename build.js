const fs = require('fs');
const fsp = fs.promises;
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');

const INCLUDE_FILES = [
  'index.html',
  'style.css',
  'script.js',
  // Optional: add favicon if present
  'favicon.ico'
];

const INCLUDE_DIRS = [
  'images'
];

async function rimraf(target) {
  try {
    await fsp.rm(target, { recursive: true, force: true });
  } catch (_) {}
}

async function ensureDir(p) {
  await fsp.mkdir(p, { recursive: true });
}

async function copyFile(src, dest) {
  await ensureDir(path.dirname(dest));
  await fsp.copyFile(src, dest);
}

async function copyDir(srcDir, destDir) {
  const entries = await fsp.readdir(srcDir, { withFileTypes: true });
  await ensureDir(destDir);
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath);
    } else if (entry.isFile()) {
      await copyFile(srcPath, destPath);
    }
  }
}

async function main() {
  await rimraf(DIST);
  await ensureDir(DIST);

  // Copy individual files if they exist
  for (const file of INCLUDE_FILES) {
    const src = path.join(ROOT, file);
    try {
      const stat = await fsp.stat(src);
      if (stat.isFile()) {
        await copyFile(src, path.join(DIST, file));
      }
    } catch (_) {
      // ignore missing optional files
    }
  }

  // Copy directories if they exist
  for (const dir of INCLUDE_DIRS) {
    const src = path.join(ROOT, dir);
    try {
      const stat = await fsp.stat(src);
      if (stat.isDirectory()) {
        await copyDir(src, path.join(DIST, dir));
      }
    } catch (_) {
      // ignore missing directories
    }
  }

  // Basic success message
  console.log('Build completed. Output in ./dist');
}

main().catch(err => {
  console.error('Build failed:', err);
  process.exit(1);
});

