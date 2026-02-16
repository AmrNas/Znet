require("dotenv").config();
const checkFromTowerCapacity = require("../helpers/checkFromTowerCapacity");
const connectDB = require("../utils/connectDB");

try {
    connectDB();

    checkFromTowerCapacity("69387d81b9c214fcdff079c9",10)
    .then(res => {
        console.log(res);
    })
} catch (error) {
    console.log(error);
}

