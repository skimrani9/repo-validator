const { analyzeRepository } = require('../analyzers/repository');
const { transferToFolder } = require('../transfer/writer');
const { resolveOutputDir } = require('../utils/output-dir');
const { log, logStep, logSuccess } = require('../utils/logger');

async function runScan() {
  const cwd = process.cwd();

  logStep('Starting repository scan...');
  log(`Working directory: ${cwd}`);

  const analysis = analyzeRepository(cwd);
  logStep(`Detected repo root: ${analysis.repoRoot}`);
  logStep(`Found ${analysis.files.length} top-level entries`);

  const outputDir = resolveOutputDir();
  logStep(`Transfer target: ${outputDir}`);
  logStep('Copying full source code...');

  const result = transferToFolder(analysis, outputDir);

  logSuccess('Scan complete');
  log(`  Project:      ${analysis.projectName || '(none)'}`);
  log(`  Repo root:    ${analysis.repoRoot}`);
  log(`  Files copied: ${result.copyStats.filesCopied}`);
  log(`  Bundle:       ${result.bundleDir}`);
  log(`  Source:       ${result.sourceDir}`);
  log(`  Manifest:     ${result.manifestPath}`);

  if (result.copyStats.skippedDirs.length > 0) {
    log(`  Skipped dirs: ${result.copyStats.skippedDirs.join(', ')}`);
  }

  return result;
}

module.exports = { runScan };
