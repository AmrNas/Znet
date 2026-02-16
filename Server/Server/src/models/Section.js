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