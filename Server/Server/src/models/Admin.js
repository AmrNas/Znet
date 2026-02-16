const mongoose = require('mongoose');
const User = require('./User');

const adminSchema = new mongoose.Schema({
  // No additional fields needed since admin has all permissions by default
});

const Admin = User.discriminator('admin', adminSchema);
module.exports = Admin;