const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function buildFileName(analysis) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const slug = (analysis.projectName || 'unknown')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const hash = crypto.createHash('md5').update(analysis.repoRoot).digest('hex').slice(0, 6);

  return `${timestamp}_${slug}_${hash}.json`;
}

function transferToFolder(analysis, outputDir) {
  ensureDir(outputDir);

  const fileName = buildFileName(analysis);
  const filePath = path.join(outputDir, fileName);

  const payload = {
    ...analysis,
    transferredAt: new Date().toISOString(),
    transferMethod: 'local-folder',
  };

  fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), 'utf8');

  return { filePath, fileName };
}

module.exports = { transferToFolder, ensureDir };
