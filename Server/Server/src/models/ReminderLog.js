const mongoose = require('mongoose');

const reminderLogSchema = new mongoose.Schema({
    subscriber: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subscriber',
        required: true
    },
    daysBefore: {
        type: Number,
        default: 3
    },
    status: {
        type: String,
        enum: ['sent', 'failed', 'skipped']
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('ReminderLog', reminderLogSchema);