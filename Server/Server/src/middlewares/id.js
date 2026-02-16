const { default: mongoose } = require("mongoose");
const responseService = require("../utils/responseService");

const isMongoId = (req, res, next) => {
    const id = req.params.id;

    if(!mongoose.Types.ObjectId.isValid(id)) return next(responseService.error(400, "Invalid Mongo ID"), "INVALID_ID");

    next();
}

module.exports = isMongoId