// test/reminderInteractiveTest.js
const reminderService = require('../utils/reminderService');
const ReminderSchedule = require('../models/ReminderSchedule');
const Subscriber = require('../models/Subscriber');
const Area = require('../models/Area');
const mongoose = require('mongoose');
require('dotenv').config();

class ReminderTester {
    constructor() {
        this.testData = [];
    }

    async connect() {
        if (!mongoose.connection.readyState) {
            await mongoose.connect(process.env.MONGO_URL, {
                useNewUrlParser: true,
                useUnifiedTopology: true
            });
            console.log('✅ Connected to database');
        }
    }

    async disconnect() {
        await mongoose.disconnect();
        console.log('✅ Disconnected from database');
    }

    async createTestData() {
        console.log('\n📝 Creating test data...');
        
        // Find existing area or create test area
        let area = await Area.findOne({ name: 'Test Area' });
        if (!area) {
            area = await Area.create({
                name: 'Test Area',
                day: new Date().getDate() + 2, // Bill 2 days from now
                description: 'Test area for reminder testing'
            });
            console.log(`✅ Created test area with billing day: ${area.day}`);
        }

        // Create test subscribers
        const testSubscribers = [
            {
                name: 'Test User 1',
                phone: '+966500000001',
                whatsappReminders: true,
                status: 'active'
            },
            {
                name: 'Test User 2',
                phone: '+966500000002',
                whatsappReminders: false,
                status: 'active'
            },
            {
                name: 'Test User 3',
                phone: '+966500000003',
                whatsappReminders: true,
                status: 'inactive'
            }
        ];

        for (const subData of testSubscribers) {
            const subscriber = await Subscriber.create(subData);
            
            // Create reminder schedule for current hour
            const schedule = await ReminderSchedule.createOrUpdateSchedule(
                subscriber._id,
                area._id
            );
            
            // Update to current hour for testing
            await ReminderSchedule.findByIdAndUpdate(schedule._id, {
                reminderHour: new Date().getHours()
            });

            this.testData.push({
                subscriber,
                schedule,
                area
            });

            console.log(`✅ Created ${subscriber.name} - WhatsApp: ${subscriber.whatsappReminders}, Status: ${subscriber.status}`);
        }

        return this.testData;
    }

    async cleanupTestData() {
        console.log('\n🧹 Cleaning up test data...');
        
        for (const data of this.testData) {
            await Subscriber.findByIdAndDelete(data.subscriber._id);
            await ReminderSchedule.findByIdAndDelete(data.schedule._id);
        }
        
        // Only delete area if we created it
        if (this.testData.length > 0) {
            const area = this.testData[0].area;
            const areaSubscribers = await Subscriber.countDocuments({ area: area._id });
            if (areaSubscribers === 0) {
                await Area.findByIdAndDelete(area._id);
            }
        }
        
        console.log('✅ Test data cleaned up');
    }

    async runTestScenario(scenarioName) {
        console.log(`\n🎭 Running scenario: ${scenarioName}`);
        
        switch(scenarioName) {
            case 'hourly':
                return await this.testHourlyReminder();
            case 'check':
                return await this.testReminderCheck();
            case 'setup':
                return await this.testScheduleSetup();
            default:
                console.log('❌ Unknown scenario');
        }
    }

    async testHourlyReminder() {
        console.log('🔄 Testing hourly reminder service...');
        
        const currentHour = new Date().getHours();
        console.log(`Current hour: ${currentHour}:00`);
        
        // Count schedules for this hour
        const schedules = await ReminderSchedule.find({
            reminderHour: currentHour
        }).countDocuments();
        
        console.log(`Schedules for hour ${currentHour}: ${schedules}`);
        
        // Run the service
        await reminderService.sendHourlyReminders();
        
        return { success: true, schedules };
    }

    async testReminderCheck() {
        console.log('🔍 Testing individual reminder check...');
        
        const schedule = await ReminderSchedule.findOne()
            .populate('subscriber')
            .populate('area');
        
        if (!schedule) {
            console.log('❌ No schedules found');
            return { success: false };
        }

        console.log(`Testing schedule for: ${schedule.subscriber?.name}`);
        console.log(`Area billing day: ${schedule.area?.day}`);
        console.log(`Reminder hour: ${schedule.reminderHour}`);
        
        // You could mock the checkAndSendReminder method here
        // or create a test that runs the logic manually
        
        return { success: true, schedule };
    }

    async testScheduleSetup() {
        console.log('⚙️ Testing schedule setup...');
        
        const subscriber = await Subscriber.findOne({ name: 'Test User 1' });
        const area = await Area.findOne({ name: 'Test Area' });
        
        if (!subscriber || !area) {
            console.log('❌ Test data not found. Create test data first.');
            return { success: false };
        }
        
        await reminderService.setupSubscriberSchedule(subscriber._id, area._id);
        console.log('✅ Schedule setup completed');
        
        return { success: true };
    }
}

// CLI Interface
async function runInteractiveTest() {
    const tester = new ReminderTester();
    const readline = require('readline').createInterface({
        input: process.stdin,
        output: process.stdout
    });

    try {
        await tester.connect();

        console.log('=====================================');
        console.log('🎪 Reminder Service Interactive Test');
        console.log('=====================================');
        console.log('1. Create test data');
        console.log('2. Test hourly reminder job');
        console.log('3. Test reminder check logic');
        console.log('4. Test schedule setup');
        console.log('5. Run full test suite');
        console.log('6. Cleanup test data');
        console.log('7. Exit');
        console.log('=====================================');

        const question = (query) => new Promise(resolve => readline.question(query, resolve));

        while (true) {
            const choice = await question('\nSelect option (1-7): ');
            
            switch(choice) {
                case '1':
                    await tester.createTestData();
                    break;
                case '2':
                    await tester.runTestScenario('hourly');
                    break;
                case '3':
                    await tester.runTestScenario('check');
                    break;
                case '4':
                    await tester.runTestScenario('setup');
                    break;
                case '5':
                    console.log('\n🧪 Running full test suite...');
                    await tester.createTestData();
                    await tester.testHourlyReminder();
                    await tester.testReminderCheck();
                    await tester.testScheduleSetup();
                    console.log('\n✨ Full test suite completed!');
                    break;
                case '6':
                    await tester.cleanupTestData();
                    break;
                case '7':
                    console.log('👋 Exiting...');
                    readline.close();
                    await tester.disconnect();
                    process.exit(0);
                default:
                    console.log('❌ Invalid option');
            }
        }
    } catch (error) {
        console.error('💥 Test failed:', error);
        readline.close();
        await tester.disconnect();
        process.exit(1);
    }
}

// Run interactive test
if (require.main === module) {
    runInteractiveTest();
}

module.exports = ReminderTester;