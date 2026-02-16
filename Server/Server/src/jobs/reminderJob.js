// In your cron setup
const { reminderLogger } = require('../utils/logger');
const reminderService = require('../utils/reminderService');
const cron = require('node-cron');

reminderLogger.info('Initializing reminder cron job');

// Run every hour at minute 0 (7:00, 8:00, 9:00, etc.)
const run = async () => {
    reminderLogger.info(`Running reminder job at ${new Date().getHours()}:00`);
    try {
        const startTime = Date.now();
        
        await reminderService.sendHourlyReminders();
        
        const duration = Date.now() - startTime;
        reminderLogger.info(`✅ Reminder job completed in ${duration}ms`);
    } catch (error) {
        reminderLogger.error(`❌ Reminder job failed: ${error.message}`, {
            error: error.stack,
            timestamp: new Date().toISOString()
        });
    }
};

run();

cron.schedule('0 * * * *', run, {
    scheduled: true,
    timezone: "Asia/Riyadh" // Adjust to your timezone
});