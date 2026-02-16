// test/reminderMockTest.js
const reminderService = require('../utils/reminderService');
const whatsAppService = require('../utils/whatsappService');
const { reminderLogger } = require('../utils/logger');
const mongoose = require('mongoose');

// Mock WhatsApp service
const originalSendMessage = whatsAppService.sendMessage;
let mockMessages = [];

whatsAppService.sendMessage = async function(phone, message) {
    mockMessages.push({
        phone,
        message,
        timestamp: new Date().toISOString()
    });
    
    console.log(`📱 Mock WhatsApp message to ${phone}:`);
    console.log(`   ${message}`);
    console.log('   ---');
    
    return true; // Always return success for testing
};

async function runMockTest() {
    console.log('🧪 Running Reminder Service Test with Mock WhatsApp');
    console.log('===================================================');
    
    try {
        // Connect to DB
        await mongoose.connect(process.env.MONGO_URL);
        console.log('✅ Database connected');
        
        // Clear previous mock data
        mockMessages = [];
        
        // Run the reminder service
        const startTime = Date.now();
        await reminderService.sendHourlyReminders();
        const duration = Date.now() - startTime;
        
        // Report results
        console.log('\n📊 Test Results:');
        console.log('================');
        console.log(`⏱️  Duration: ${duration}ms`);
        console.log(`📱 Messages sent: ${mockMessages.length}`);
        
        if (mockMessages.length > 0) {
            console.log('\n📨 Message Details:');
            mockMessages.forEach((msg, index) => {
                console.log(`${index + 1}. To: ${msg.phone}`);
                console.log(`   Message: ${msg.message.substring(0, 50)}...`);
            });
        } else {
            console.log('ℹ️  No messages were sent (check your data and logic)');
        }
        
        // Check for errors in logs
        console.log('\n🔍 Check the log files for any errors:');
        console.log('   - logs/reminders-*.log');
        console.log('   - logs/combined-*.log');
        
    } catch (error) {
        console.error('❌ Test failed:', error);
    } finally {
        // Restore original function
        whatsAppService.sendMessage = originalSendMessage;
        
        await mongoose.disconnect();
        console.log('✅ Database disconnected');
    }
}

// Add to package.json scripts
/*
"scripts": {
    "test:reminders": "node test/reminderMockTest.js",
    "test:reminders-interactive": "node test/reminderInteractiveTest.js",
    "test:reminders-quick": "node test/reminderTest.js"
}
*/