function log(message) {
  console.log(message);
}

function logStep(message) {
  console.log(`→ ${message}`);
}

function logSuccess(message) {
  console.log(`✓ ${message}`);
}

function logError(message) {
  console.error(`✗ ${message}`);
}

module.exports = { log, logStep, logSuccess, logError };
