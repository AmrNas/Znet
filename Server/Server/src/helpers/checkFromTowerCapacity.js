const Tower = require("../models/Tower")

const checkFromTowerCapacity = async (towerId, capacity, finalMinus = 0) => {
    capacity = +capacity;

    if(capacity <= 0) return false;

    const tower = await Tower.findById(towerId).populate("sections");

    const towerCapacity = tower.capacity;

    // console.log(1, towerCapacity, capacity);

    if(towerCapacity < capacity) return false;

    const sectionsCapacity = tower.sections.map(s => s.capacity).reduce((a, b) => a + b, 0) - finalMinus;

    const ifAddedCapacity = sectionsCapacity + capacity;

    //console.log(1, ifAddedCapacity, capacity, sectionsCapacity);

    if(ifAddedCapacity > towerCapacity) return false;

    return true
}

module.exports = checkFromTowerCapacity