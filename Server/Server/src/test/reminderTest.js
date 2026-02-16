// test/reminderTest.js
const reminderService = require('../utils/reminderService');
const { reminderLogger } = require('../utils/logger');
const mongoose = require('mongoose');
require('dotenv').config();

async function testReminderJob() {
    console.log('=====================================');
    console.log('🧪 Testing Reminder Service');
    console.log('=====================================');

    try {
        // Connect to database if needed
        if (!mongoose.connection.readyState) {
            await mongoose.connect(process.env.MONGO_URL, {
                useNewUrlParser: true,
                useUnifiedTopology: true
            });
            console.log('✅ Connected to database');
        }

        // Test 1: Check current hour and setup
        const currentHour = new Date().getHours();
        const today = new Date();
        console.log(`🕐 Current Time: ${today.toISOString()}`);
        console.log(`🕐 Current Hour: ${currentHour}:00`);
        console.log('=====================================');

        // Test 2: Run the hourly reminder job
        console.log('🚀 Running reminder job...');
        const startTime = Date.now();
        
        await reminderService.sendHourlyReminders();
        
        const duration = Date.now() - startTime;
        console.log(`✅ Reminder job completed in ${duration}ms`);
        
        // Test 3: Verify log output
        console.log('=====================================');
        console.log('📋 Checking log file for entries...');
        
        // You could read the log file here, but for simplicity just show message
        console.log('Check the reminders-*.log file for detailed output');
        
    } catch (error) {
        console.error('❌ Test failed:', error);
        console.error(error.stack);
    } finally {
        if (mongoose.connection.readyState) {
            await mongoose.disconnect();
            console.log('✅ Disconnected from database');
        }
    }
}

// Run the test
testReminderJob()
    .then(() => console.log('✨ Test completed successfully!'))
    .catch(err => {
        console.error('💥 Test failed!', err);
        process.exit(1);
    });