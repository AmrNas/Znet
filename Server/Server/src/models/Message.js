const mongoose = require('mongoose');
const paginatePlugin = require('../plugins/paginate');

const whatsAppMessageSchema = new mongoose.Schema({
    message: {
        type: String,
        required: true
    },
    recipients: [{
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'recipientModel'
    }],
    recipientModel: {
        type: String,
        enum: ['Subscriber', 'User']
    },
    sentCount: {
        type: Number,
        default: 0
    },
    failedCount: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['scheduled', 'completed']
    }, 
    completedAt: {
        type: Date
    }
}, {
    timestamps: true
});

whatsAppMessageSchema.plugin(paginatePlugin)

module.exports = mongoose.model('WhatsAppMessage', whatsAppMessageSchema);