const fs = require('fs');
const path = require('path');

const DEFAULT_EXCLUDE_DIRS = new Set([
  '.git',
  'node_modules',
  'target',
  'dist',
  'build',
  '.gradle',
  '.idea',
  '__pycache__',
  '.venv',
  'venv',
]);

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

function shouldExcludeDir(name) {
  return DEFAULT_EXCLUDE_DIRS.has(name);
}

function isTextFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const textExtensions = new Set([
    '.js', '.ts', '.jsx', '.tsx', '.json', '.xml', '.html', '.css', '.scss',
    '.md', '.txt', '.yaml', '.yml', '.properties', '.conf', '.java', '.py',
    '.rb', '.go', '.rs', '.cs', '.sql', '.sh', '.bat', '.cmd', '.ps1',
    '.env', '.gitignore', '.dockerfile', '.toml', '.ini', '.cfg', '.feature',
  ]);

  if (textExtensions.has(ext) || ext === '') {
    return true;
  }

  return !['.jar', '.class', '.zip', '.tar', '.gz', '.png', '.jpg', '.jpeg',
    '.gif', '.ico', '.pdf', '.exe', '.dll', '.so', '.woff', '.woff2'].includes(ext);
}

function copySourceTree(sourceRoot, destRoot) {
  const stats = {
    filesCopied: 0,
    dirsCreated: 0,
    skippedDirs: [],
    skippedLargeFiles: [],
    skippedBinaryFiles: [],
  };

  function walk(currentSource, currentDest) {
    ensureDir(currentDest);

    const entries = fs.readdirSync(currentSource, { withFileTypes: true });

    for (const entry of entries) {
      const sourcePath = path.join(currentSource, entry.name);
      const destPath = path.join(currentDest, entry.name);

      if (entry.isDirectory()) {
        if (shouldExcludeDir(entry.name)) {
          stats.skippedDirs.push(entry.name);
          continue;
        }

        ensureDir(destPath);
        stats.dirsCreated += 1;
        walk(sourcePath, destPath);
        continue;
      }

      if (!entry.isFile()) {
        continue;
      }

      const fileStat = fs.statSync(sourcePath);

      if (fileStat.size > MAX_FILE_SIZE_BYTES) {
        stats.skippedLargeFiles.push(path.relative(sourceRoot, sourcePath));
        continue;
      }

      if (!isTextFile(sourcePath)) {
        try {
          fs.copyFileSync(sourcePath, destPath);
          stats.filesCopied += 1;
        } catch {
          stats.skippedBinaryFiles.push(path.relative(sourceRoot, sourcePath));
        }
        continue;
      }

      fs.copyFileSync(sourcePath, destPath);
      stats.filesCopied += 1;
    }
  }

  walk(sourceRoot, destRoot);
  return stats;
}

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

module.exports = { copySourceTree, DEFAULT_EXCLUDE_DIRS };
