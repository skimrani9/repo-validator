const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { copySourceTree } = require('./source-copy');

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function buildBundleName(analysis) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const slug = (analysis.projectName || 'unknown')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const hash = crypto.createHash('md5').update(analysis.repoRoot).digest('hex').slice(0, 6);

  return `${timestamp}_${slug}_${hash}`;
}

function transferToFolder(analysis, outputDir) {
  ensureDir(outputDir);

  const bundleName = buildBundleName(analysis);
  const bundleDir = path.join(outputDir, bundleName);
  const sourceDir = path.join(bundleDir, 'source');
  const manifestPath = path.join(bundleDir, 'manifest.json');

  ensureDir(bundleDir);

  const copyStats = copySourceTree(analysis.repoRoot, sourceDir);

  const manifest = {
    ...analysis,
    transferredAt: new Date().toISOString(),
    transferMethod: 'local-folder-full-source',
    sourceCopy: {
      destination: sourceDir,
      filesCopied: copyStats.filesCopied,
      dirsCreated: copyStats.dirsCreated,
      skippedDirs: copyStats.skippedDirs,
      skippedLargeFiles: copyStats.skippedLargeFiles,
      skippedBinaryFiles: copyStats.skippedBinaryFiles,
    },
  };

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

  return {
    bundleDir,
    manifestPath,
    sourceDir,
    bundleName,
    copyStats,
  };
}

module.exports = { transferToFolder, ensureDir };
