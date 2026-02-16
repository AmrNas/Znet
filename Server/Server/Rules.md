# Mongoose Models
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

const mongoose = require('mongoose');
const User = require('./User');

const adminSchema = new mongoose.Schema({
  // No additional fields needed since admin has all permissions by default
});

const Admin = User.discriminator('admin', adminSchema);
module.exports = Admin;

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
        await mongoose.model('Agent').findByIdAndUpdate(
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

const mongoose = require('mongoose');
const paginatePlugin = require('../plugins/paginate');

const areaSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    assignedAgent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    day: {
        type: Number,
        required: true
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },   // ✅ Include virtuals in JSON
    toObject: { virtuals: true },  // ✅ Include virtuals when converting to object
    id: false
});

// Virtual for available capacity
areaSchema.virtual('subscribersCount').get(function() {
    // Return the pre-computed value
    return this._subscribersCount || 0;
});

areaSchema.virtual('towersCount').get(function() {
    // Return the pre-computed value
    return this._towersCount || 0;
});

// Auto-populate these values when you fetch a tower
areaSchema.post('find', async function(docs) {
    for (let doc of docs) {
        await doc.setCounts();
    }
});

areaSchema.post('findOne', async function(doc) {
    if (doc) {
        await doc.setCounts();
    }
});

areaSchema.methods.setCounts = async function() {
    // Set the values on the document
    const towers = await mongoose.model("Tower").find({ area: this._id }).populate("sections");

    this._towersCount = towers.length;

    this._subscribersCount = towers.map(e => e.sections.length).reduce((a, b) => a + b, 0);
    
    return this;
};

areaSchema.plugin(paginatePlugin);

module.exports = mongoose.model('Area', areaSchema);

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

const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    priceUSD: {
        type: Number,
        required: true
    },
    description: String,
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Plan', planSchema);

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

const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema({
    name: {
        type: String, 
        required: true
    },
    capacity: {
        type: Number,
        required: true
    },
    tower: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Tower",
        required: true
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },   // ✅ Include virtuals in JSON
    toObject: { virtuals: true },  // ✅ Include virtuals when converting to object
    id: false
});

// Virtual for available capacity

sectionSchema.virtual('currentUsers').get(function() {
    // Return the pre-computed value
    return this._currentUsers || 0;
});

sectionSchema.virtual('availableCapacity').get(function() {
    // Return the pre-computed value
    return this._availableCapacity || null;
});

// Auto-populate these values when you fetch a tower
sectionSchema.post('find', async function(docs) {
    for (let doc of docs) {
        await doc.setCounts();
    }
});

sectionSchema.post('findOne', async function(doc) {
    if (doc) {
        await doc.setCounts();
    }
});

sectionSchema.methods.setCounts = async function() {
    const currentUsers =  await mongoose.model('Subscriber').countDocuments({
        section: this._id
    });
    
    // Set the values on the document
    this._currentUsers = currentUsers;
    this._availableCapacity = this.capacity - currentUsers;
    
    return this;
};

module.exports = mongoose.model('Section', sectionSchema);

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

const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
    exchangeRate: {
        type: Number,
        default: 120
    },
    message: {
        type: String,
        default: "عزيزي X، يرجى تجديد اشتراكك في خدمة Starlink خلال يومين. شكراً لثقتكم. إن كنت قد قمت بدفع المتسحقات يمكنك تخطي هذه الرسالة. - Z Net"
    }
}, {
    timestamps: true,
    toJSON: { 
        virtuals: true,
        transform: function(doc, ret) {
            // Remove the automatic id getter
            delete ret._id;
            delete ret.__v;
            delete ret.createdAt;
            delete ret.updatedAt
            return ret;
        }
    },
    toObject: { 
        virtuals: true,
        transform: function(doc, ret) {
            delete ret._id;
            delete ret.__v;
            delete ret.createdAt;
            delete ret.updatedAt
            return ret;
        }
    },
    id: false
});

// Ensure only one settings document exists
settingsSchema.statics.getSettings = async function() {
    let settings = await this.findOne()
    
    if (!settings) {
        settings = await this.create({ 
            exchangeRate: 120,
            message: "عزيزي X، يرجى تجديد اشتراكك في خدمة Starlink خلال يومين. شكراً لثقتكم. إن كنت قد قمت بدفع المتسحقات يمكنك تخطي هذه الرسالة. - Z Net"
        })
    }

    return settings;
};

settingsSchema.virtual('oldExchangeRate').get(function() {
    // Return the pre-computed value
    return this.exchangeRate * 100;
});

module.exports = mongoose.model('Setting', settingsSchema);

const mongoose = require('mongoose');
const paginatePlugin = require('../plugins/paginate');

const towerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    area: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Area",
        required: true
    },
    capacity: {
        type: Number,
        required: true
    },
    sections: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Section"
    }],
}, {
    timestamps: true,
    toJSON: { virtuals: true },   // ✅ Include virtuals in JSON
    toObject: { virtuals: true },  // ✅ Include virtuals when converting to object
    id: false
});

// Virtual for available capacity
towerSchema.virtual('currentUsers').get(function() {
    // Return the pre-computed value
    return this._currentUsers || 0;
});

towerSchema.virtual('availableCapacity').get(function() {
    // Return the pre-computed value
    return this._availableCapacity || 0;
});

// Auto-populate these values when you fetch a tower
towerSchema.post('find', async function(docs) {
    for (let doc of docs) {
        await doc.setCounts();
    }
});

towerSchema.post('findOne', async function(doc) {
    if (doc) {
        await doc.setCounts();
    }
});

// Add a simple method to set counts
towerSchema.methods.setCounts = async function() {
    const sections = await mongoose.model('Section').find({
        tower: this._id
    }).select('_id');
    
    const sectionIds = sections.map(s => s._id);
    
    const currentUsers = await mongoose.model('Subscriber').countDocuments({
        section: { $in: sectionIds }
    });
    
    // Set the values on the document
    this._currentUsers = currentUsers;
    this._availableCapacity = this.capacity - currentUsers;
    
    return this;
};

towerSchema.plugin(paginatePlugin);

module.exports = mongoose.model('Tower', towerSchema);

const mongoose = require('mongoose');
const passwordService = require('../utils/passwordService');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    phone: {
        type: String,
        required: [true, 'Phone is required'],
        unique: true
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: 6
    },
    role: {
        type: String,
        enum: ['admin', 'agent', 'accountant'],
        required: [true, 'Role is required']
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    }
}, {
    timestamps: true,
    discriminatorKey: 'role'
});

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    
    try {
        this.password = await passwordService.hashPassword(this.password);
        next();
    } catch (error) {
        next(error);
    }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await passwordService.verifyPassword(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;

# My Way to create api:

1) choose the right router or create one in routes folder => EX: routes/auth.route.js 
2) create the router => EX: router.get("/", AuthController.getUsers)
3) choose the right controller to create the handler or create one: controllers/auth.controller.js
=> auth.controller.js:
```
// import the libraries and packges
class AuthController {
    static getUsers = asyncHanlder(async (req, res) => {
        // create the code
    })

    // ...
}

module.exports = AuthController;
```
4) implement the right middlewares on router => EX: router.get("/", [auth, role(".."), ...], AuthController.getUsers)
5) implement validation if required => EX:
create validation file special to all route (all router apis) inside validation folder like `auth.validate.js`
then create validation array special to the api like:
// import requried libraries
const addUserValidate = [
    body("name")
        .isString().withMessage("")
        . .....,
    body("age")
        ...,
    ...
]

module.exports = {
    ...,
    ...,
    addUserValidate
}
6) add the validation to the route:
router.post("/", [...addUserValidate, handleValidationErrors], AuthController.addUser)
7) test the api in postman

# Requirments:

1) Make one API to make search on this:
- Subscribers by (area, name, phone, plan, section, status, ip adress, router)
- Free Subscribers by (area, name, phone, plan, section, status, ip adress, router)
- Un Paid Subscriber by (area, agent, tower, section)
- Sections by (area, tower, agent)
- Towers by (area, agent)
- Area by Agent
- Users by (name, phone, role)
- Agent Settlments by (agent, paymentRecived)
- Payments by (subscriber, settled, updatedPlan, agent)

2) Make one API to sort:
- Subscribers by name
- Free Subscribers by name
- Sections by capacity
- Towers by capacity
- Users by name
- Areas by day
- Agent Settlments by (totalCollected, netToCompany, commissionAmount)
- Agent by (currentBalance, commissionRate, totalCollected)
- payments by (amountUSD, paidMonths)

3) Make one API to mix sorting and search

4) Make one API to get full details and full summary on the system:
- areas: total count
- towers: total count
- agents: total count, notActive Agents total count, active Agents total count
- subscribers: total count, notActive subscribers total count, active subscribers total count, un paid subscriber total count
- accountants: total count, notActive accountants total count, active accountants total count
- plans: total count, notActive plans total count, active plans total count
- exchangeRate: new, old
- financialStats: total settlements count, totalCommission, totalCollected, netToCompany => (this month, this week, this year, this day)