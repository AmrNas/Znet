const mongoose = require('mongoose');
const paginatePlugin = require('../plugins/paginate');

const agentSettlementSchema = new mongoose.Schema({
    agent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    periodStart: Date,
    periodEnd: Date,
    totalCollected: Number,
    commissionAmount: Number,
    netToCompany: Number,
    paymentReceived: {
        type: Boolean,
        default: false
    },
    payments: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Payment'
    }],
    marked: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Reset agent balance when settlement is completed
agentSettlementSchema.post('save', async function(doc) {
    if (doc.paymentReceived) {
        // Reset agent balance
        await mongoose.model('User').findByIdAndUpdate(
            doc.agent,
            { currentBalance: 0 }
        );
        
        // Mark payments as settled
        await mongoose.model('Payment').updateMany(
            { _id: { $in: doc.payments } },
            { settled: true }
        );
    }
});

agentSettlementSchema.plugin(paginatePlugin);

module.exports = mongoose.model('AgentSettlement', agentSettlementSchema);