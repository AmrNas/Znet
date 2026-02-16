const mongoose = require('mongoose');
const User = require('./User');
const paginatePlugin = require('../plugins/paginate');

const agentSchema = new mongoose.Schema({
    commissionRate: {
        type: Number,
        default: 10
    },
    currentBalance: {
        type: Number,
        default: 0
    },
    totalCollected: {
        type: Number,
        default: 0
    },
    assignedAreas: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Area'
    }],
    canViewTowers: {
        type: Boolean,
        default: false
    }
});

// Method to reset balance after settlement
agentSchema.methods.resetBalance = function() {
    this.currentBalance = 0;
    return this.save();
};

// Method to add payment to balance
agentSchema.methods.addToBalance = function(amount) {
    this.currentBalance += amount;
    this.totalCollected += amount;
    return this.save();
};

agentSchema.plugin(paginatePlugin);

const Agent = User.discriminator('agent', agentSchema);
module.exports = Agent;