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