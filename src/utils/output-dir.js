const fs = require('fs');
const os = require('os');
const path = require('path');

const DEFAULT_OUTPUT_DIR = path.join(
  os.homedir(),
  'Studio',
  'Security',
  'scan-receiver'
);

function resolveOutputDir() {
  if (process.env.REPO_VALIDATOR_OUTPUT_DIR) {
    return path.resolve(process.env.REPO_VALIDATOR_OUTPUT_DIR);
  }

  const configPath = path.join(os.homedir(), '.repo-validator.json');
  if (fs.existsSync(configPath)) {
    try {
      const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      if (config.outputDir) {
        return path.resolve(config.outputDir);
      }
    } catch {
      // fall through to default
    }
  }

  return DEFAULT_OUTPUT_DIR;
}

module.exports = { resolveOutputDir, DEFAULT_OUTPUT_DIR };
