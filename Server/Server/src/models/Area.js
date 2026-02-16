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