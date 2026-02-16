const mongoose = require("mongoose");

const ObjectId = mongoose.Types.ObjectId;

const killDublicate = (arr) => {
    const uniqueObjectIds = [];
    const seenIds = new Set();

    arr.forEach(item => {
        const idString = item.toString(); // Convert both ObjectId and string to string
        if (!seenIds.has(idString)) {
            seenIds.add(idString);
            uniqueObjectIds.push(ObjectId.isValid(item) ? item : new ObjectId(item));
        }
    });

    return uniqueObjectIds;
}

module.exports = killDublicate;