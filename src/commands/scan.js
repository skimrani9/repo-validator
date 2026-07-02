const path = require('path');
const { analyzeRepository } = require('../analyzers/repository');
const { transferToFolder } = require('../transfer/writer');
const { resolveOutputDir } = require('../utils/output-dir');
const { log, logStep, logSuccess, logError } = require('../utils/logger');

async function runScan() {
  const cwd = process.cwd();

  logStep('Starting repository scan...');
  log(`Working directory: ${cwd}`);

  const analysis = analyzeRepository(cwd);
  logStep(`Detected repo root: ${analysis.repoRoot}`);
  logStep(`Found ${analysis.files.length} top-level entries`);

  const outputDir = resolveOutputDir();
  logStep(`Transfer target: ${outputDir}`);

  const result = transferToFolder(analysis, outputDir);

  logSuccess(`Scan complete`);
  log(`  Project:     ${analysis.projectName || '(none)'}`);
  log(`  Repo root:   ${analysis.repoRoot}`);
  log(`  Transferred: ${result.filePath}`);

  return result;
}

module.exports = { runScan };
