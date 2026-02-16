const mongoose = require('mongoose');
const User = require('./User');

const accountantSchema = new mongoose.Schema({
  // No additional fields needed
  canMakeReset: {
    type: Boolean,
    default: false
  },
  canHandleExchangeRate: {
    type: Boolean,
    default: false
  }
});

const Accountant = User.discriminator('accountant', accountantSchema);
module.exports = Accountant;