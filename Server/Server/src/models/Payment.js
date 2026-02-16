const mongoose = require('mongoose');
const paginatePlugin = require('../plugins/paginate');

const paymentSchema = new mongoose.Schema({
    subscriber: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subscriber',
        required: true
    },
    agent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amountUSD: {
        type: Number,
        required: true
    },
    exchangeRate: {
        type: Number,
        required: true
    },
    paidMonths: {
        type: Number,
        default: 1
    },
    settled: {
        type: Boolean,
        default: false
    },
    updatedPlan: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true }, 
    toObject: { virtuals: true } 
});

// Auto-calculate amount in local currency
paymentSchema.virtual('amountLocal').get(function() {
    return this.amountUSD * this.exchangeRate;
});

paymentSchema.virtual('oldExchangeRate').get(function() {
    return this.exchangeRate * 100;
});

paymentSchema.virtual('oldAmountLocal').get(function() {
    return this.amountUSD * this.exchangeRate * 100;
});

paymentSchema.plugin(paginatePlugin);

module.exports = mongoose.model('Payment', paymentSchema);