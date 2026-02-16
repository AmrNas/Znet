const Section = require("../models/Section");
const Subscriber = require("../models/Subscriber");

const checkFromSectionCapacity = async (sectionId) => {
    const section = await Section.findById(sectionId)

    if(!section) return false;

    const capacity = section.capacity;

    const subscribersCount = await Subscriber.countDocuments({ section });

    return (capacity > subscribersCount);
}

module.exports = checkFromSectionCapacity;