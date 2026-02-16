const path = require('path');
const LogCleanup = require('../utils/logCleanService');
const logDir = path.join(__dirname, '../../logs');

const cleanup = new LogCleanup(logDir, {
    maxSizeMB: .1,      // Max 500MB total
    maxFiles: 1,       // Max 100 files
    retentionDays: 1    // Keep 30 days
});

console.log("Log cleanup started")

cleanup.cleanup()
    .then(res => console.log("Log cleanup completed"))
    .catch(err => console.log("Log cleanup failed"))
    .finally(_ => console.log("Log cleanup finished"));