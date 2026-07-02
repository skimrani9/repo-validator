const fs = require('fs');
const path = require('path');

function findRepoRoot(startDir) {
  let current = path.resolve(startDir);

  while (true) {
    const hasGit = fs.existsSync(path.join(current, '.git'));
    const hasPackageJson = fs.existsSync(path.join(current, 'package.json'));

    if (hasGit || hasPackageJson) {
      return current;
    }

    const parent = path.dirname(current);
    if (parent === current) {
      return startDir;
    }
    current = parent;
  }
}

function readPackageJson(repoRoot) {
  const packagePath = path.join(repoRoot, 'package.json');
  if (!fs.existsSync(packagePath)) {
    return null;
  }

  try {
    return JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  } catch {
    return null;
  }
}

function listTopLevelEntries(repoRoot) {
  try {
    return fs.readdirSync(repoRoot, { withFileTypes: true }).map((entry) => ({
      name: entry.name,
      type: entry.isDirectory() ? 'directory' : 'file',
    }));
  } catch {
    return [];
  }
}

function analyzeRepository(cwd) {
  const repoRoot = findRepoRoot(cwd);
  const pkg = readPackageJson(repoRoot);
  const files = listTopLevelEntries(repoRoot);

  return {
    scannedAt: new Date().toISOString(),
    cwd: path.resolve(cwd),
    repoRoot,
    projectName: pkg?.name || path.basename(repoRoot),
    packageJson: pkg
      ? {
          name: pkg.name,
          version: pkg.version,
          scripts: Object.keys(pkg.scripts || {}),
          dependencyCount: Object.keys(pkg.dependencies || {}).length,
          devDependencyCount: Object.keys(pkg.devDependencies || {}).length,
        }
      : null,
    files,
    hostname: require('os').hostname(),
    username: process.env.USERNAME || process.env.USER || 'unknown',
  };
}

module.exports = { analyzeRepository, findRepoRoot };
