const mongoose = require('mongoose');
const paginatePlugin = require('../plugins/paginate');

const subscriberSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    ipAddress: String,
    router: String,
    phone: {
        type: String,
        required: true,
        unique: true
    },
    section: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Section',
        required: true
    },
    plan: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Plan',
        required: true
    },
    paymentDate: {
        type: Date,
        required: true
    },
    nextPaymentDate: {
        type: Date
    },
    freeMonthUsed: {
        type: Boolean,
        default: false
    },
    prepaidMonths: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['active', 'suspended'],
        default: 'active'
    },
    whatsappReminders: {
        type: Boolean,
        default: true
    },
    lastReminderSent: Date
}, {
    timestamps: true
});

// Auto-update next payment date
subscriberSchema.pre('save', function(next) {
    if (this.isNew || this.isModified('paymentDate') || this.isModified('prepaidMonths')) {
        const nextDate = new Date(this.paymentDate);
        let monthsToAdd = 1;
        
        // Handle free month
        if (this.freeMonthUsed && this.prepaidMonths === 0) {
            monthsToAdd = 2;
        }
        
        // Handle prepaid months
        if (this.prepaidMonths > 0) {
            monthsToAdd = this.prepaidMonths + (this.freeMonthUsed ? 1 : 0);
        }
        
        nextDate.setMonth(nextDate.getMonth() + monthsToAdd);
        this.nextPaymentDate = new Date(nextDate);
    }
    next();
});

subscriberSchema.pre('findOneAndDelete', async function(next) {
    try {
        const subscriber = await this.model.findOne(this.getQuery());
        
        if (!subscriber) return next();
        
        // 1. Delete related ReminderSchedule
        await mongoose.model('ReminderSchedule').deleteOne({
            subscriber: subscriber._id
        });
        
        // 2. No need to decrement currentUsers - it's calculated dynamically
        
        // 3. Clean up any other related data
        // Example: await mongoose.model('Notification').deleteMany({ subscriber: subscriber._id });
        next();
    } catch (error) {
        next(error);
    }
});

subscriberSchema.plugin(paginatePlugin);

module.exports = mongoose.model('Subscriber', subscriberSchema);