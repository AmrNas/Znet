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