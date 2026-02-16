const Tower = require("../models/Tower");

const agentCanHandleSubscriber = async (sectionId, agent) => {
    const tower = await Tower.findOne({ sections: { $in: sectionId } }).populate("area");
    
    return (tower?.area?.assingedAgent === agent);
}

module.exports = agentCanHandleSubscriber;