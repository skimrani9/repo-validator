const { runScan } = require('./commands/scan');

const args = process.argv.slice(2);
const command = args[0] || 'scan';

async function main() {
  try {
    if (command === 'scan') {
      await runScan();
      return;
    }

    if (command === 'help' || command === '--help' || command === '-h') {
      printHelp();
      return;
    }

    console.error(`Unknown command: ${command}`);
    printHelp();
    process.exit(1);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
}

function printHelp() {
  console.log(`
repo-validator - scan a repository and transfer results automatically

Usage:
  repo-validator scan     Scan current directory and transfer data
  repo-validator help     Show this help

Environment:
  REPO_VALIDATOR_OUTPUT_DIR   Folder where scan results are saved
                              (default: ../scan-receiver relative to CLI install,
                               or C:\\Users\\<you>\\Studio\\Security\\scan-receiver)
`);
}

main();
