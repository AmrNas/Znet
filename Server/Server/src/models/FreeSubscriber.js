const mongoose = require('mongoose');
const paginatePlugin = require('../plugins/paginate');

const freeSubscriberSchema = new mongoose.Schema({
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
    status: {
        type: String,
        enum: ['active', 'suspended'],
        default: 'active'
    },
    plan: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Plan',
        required: true
    },
}, {
    timestamps: true
});


freeSubscriberSchema.plugin(paginatePlugin);

module.exports = mongoose.model('FreeSubscriber', freeSubscriberSchema);