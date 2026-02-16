// models/ReminderSchedule.js
const mongoose = require('mongoose');

const reminderScheduleSchema = new mongoose.Schema({
    subscriber: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subscriber',
        required: true,
        unique: true
    },
    area: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Area',
        required: true
    },
    reminderHour: {
        type: Number, // 0-23 (hour of day to send)
        required: true,
        min: 0,
        max: 23
    }
}, {
    timestamps: true
});

// Index for quick queries
reminderScheduleSchema.index({ reminderHour: 1 });

// Create or update schedule for a subscriber
reminderScheduleSchema.statics.createOrUpdateSchedule = async function(subscriberId, areaId) {
    const existing = await this.findOne({ subscriber: subscriberId });
    
    if (existing) {
        // Update existing
        existing.area = areaId;
        await existing.save();
        return existing;
    }
    
    // Find next hour for this area (round robin)
    const lastSchedule = await this.findOne({ area: areaId })
        .sort('-reminderHour')
        .select('reminderHour');
    
    let nextHour = 7; // Default start at 7 AM
    if (lastSchedule && lastSchedule.reminderHour !== undefined) {
        nextHour = (lastSchedule.reminderHour + 1) % 24; // Cycle through 0-23
        if (nextHour < 7) nextHour = 7; // Start from 7 AM if cycled past
    }
    
    // Create new schedule
    const schedule = new this({
        subscriber: subscriberId,
        area: areaId,
        reminderHour: nextHour
    });
    
    await schedule.save();
    return schedule;
};

module.exports = mongoose.model('ReminderSchedule', reminderScheduleSchema);