// services/simpleReminderService.js
const ReminderSchedule = require('../models/ReminderSchedule');
const Subscriber = require('../models/Subscriber');
const Area = require('../models/Area');
const whatsAppService = require('./whatsappService');
const { reminderLogger } = require('./logger');
const Setting = require('../models/System');

class SimpleReminderService {
    
    /**
     * Send reminders for current hour
     */
    async sendHourlyReminders() {
        try {
            const currentHour = new Date().getHours();
            const today = new Date();

            reminderLogger.info(`Starting reminder job for hour ${currentHour}:00`);
            
            // Get all schedules for this hour
            const schedules = await ReminderSchedule.find({
                reminderHour: currentHour
            }).populate({
                path: 'subscriber',
                select: 'name phone whatsappReminders status'
            });
            
            if (schedules.length === 0) {
                reminderLogger.info(`#Reminder ${currentHour}:00: No schedules for this hour`);
                return;
            }
            
            reminderLogger.info(`#Reminder ${currentHour}:00: Processing ${schedules.length} subscribers`);
            
            // Process each schedule
            let sentCount = 0;
            let failedCount = 0;
            let skippedCount = 0;

            const message = await Setting.getSettings().message || "عزيزي المشترك عليك تجديد الاشتراك خلال يومين - Z Net";
            
            // Process each schedule
            for (const schedule of schedules) {
                const result = await this.checkAndSendReminder(schedule, today, message);
                
                if (result === 'sent') sentCount++;
                else if (result === 'failed') failedCount++;
                else if (result === 'skipped') skippedCount++;
            }
            
            // Log summary
            reminderLogger.info(
                `Reminder job completed for hour ${currentHour}:00. ` +
                `Sent: ${sentCount}, Failed: ${failedCount}, Skipped: ${skippedCount}`
            );
        } catch (error) {
            reminderLogger.error(`#Reminder Error: ${error.message}`, {
                error: error.stack,
                timestamp: new Date().toISOString()
            });
        }
    }
    
    /**
     * Check if reminder should be sent and send it
     */
    async checkAndSendReminder(schedule, today, message) {
        try {
            const currentDate = new Date();
            const subscriber = schedule.subscriber;
            
            // Skip if subscriber doesn't exist or inactive
            if (!subscriber) {
                reminderLogger.warn(`Subscriber not found for schedule ${schedule._id}`);
                return 'skipped';
            }

            // Skip if inactive
            if (subscriber.status !== 'active') {
                reminderLogger.debug(`Skipping inactive subscriber: ${subscriber.name} (${subscriber._id})`);
                return 'skipped';
            }
            
            // Skip if WhatsApp reminders disabled
            if (!subscriber.whatsappReminders) {
                reminderLogger.debug(`Skipping inactive subscriber: ${subscriber.name} (${subscriber._id})`);
                return 'skipped';
            }
            
            // Get area's billing day
            const area = await Area.findById(schedule.area).select('day');
            if (!area) {
                reminderLogger.warn(`Area not found for schedule ${schedule._id}`);
                return 'skipped';
            };

            // Calculate reminder date (3 days before billing day)
            const billingDay = area.day;
            let calculatedReminderDay = (billingDay - 3);

            if(billingDay <= 3 || billingDay > 31) {
                calculatedReminderDay = 28;
            }
            
            const reminderDay = calculatedReminderDay;
            
            // Check if today is the reminder day
            /* console.log(today.getDate(), reminderDay); */
            
            if (today.getDate() !== reminderDay) {
                reminderLogger.debug(`Not reminder day for ${subscriber.name}. Today: ${currentDate}`);
                return 'skipped';
            }
            
            // Send message
            const sent = await this.sendWhatsAppMessage(subscriber, message);
            
            return sent ? 'sent' : 'failed';
        } catch (error) {
            reminderLogger.error(`#Reminder Error for schedule ${schedule._id}: ${error.message}`, {
                error: error.stack,
                timestamp: new Date().toISOString()
            });
        }
    }
    
    /**
     * Send WhatsApp message
     */
    async sendWhatsAppMessage(subscriber, msg) {
        const message = msg.replace("X", subscriber.name);
        
        try {
            const sent = await whatsAppService.sendMessage(subscriber.phone, message);
            
            if (sent) {
                reminderLogger.info(`#Reminder Sent to ${subscriber.name} (${subscriber.phone})`);
                
                // Update last reminder sent
                await Subscriber.findByIdAndUpdate(subscriber._id, {
                    lastReminderSent: new Date()
                });
            } else {
                reminderLogger.info(`#Reminder Failed: ${subscriber.name}`);
            }
        } catch (error) {
            reminderLogger.error(`#Reminder WhatsApp error for ${ubscriber.name}: ${error.message}`, {
                error: error.stack,
                timestamp: new Date().toISOString()
            });
        }
    }
    
    /**
     * Setup schedule for new subscriber (call this when creating subscriber)
     */
    async setupSubscriberSchedule(subscriberId, areaId) {
        try {
            await ReminderSchedule.createOrUpdateSchedule(subscriberId, areaId);
            reminderLogger.info(`Setup reminder schedule for subscriber ${subscriberId}`);
        } catch (error) {
            reminderLogger.error(`Error setting ${error.message}`, {
                error: error.stack,
                timestamp: new Date().toISOString()
            });
        }
    }
    
    /**
     * Update schedule when subscriber's area changes
     */
    async updateSubscriberSchedule(subscriberId, newAreaId) {
        try {
            await ReminderSchedule.createOrUpdateSchedule(subscriberId, newAreaId);
            reminderLogger.info(`Updated reminder schedule for subscriber ${subscriberId}`);
        } catch (error) {
            reminderLogger.error(`Error updating ${error.message}`, {
                error: error.stack,
                timestamp: new Date().toISOString()
            });
        }
    }
}

// Create and export instance
const reminderService = new SimpleReminderService();
module.exports = reminderService;