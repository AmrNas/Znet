const Accountant = require("../models/Accountant");
const responseService = require("../utils/responseService");

const canMakeReset = async (req, res, next) => {
    const accountant = await Accountant.findById(req.user._id);

    if(!accountant.canMakeReset) return next(responseService.error(401, "You Can Not Make Reset To Payments","NOT_ALLOWED"))

    next();
}

const canUpdateExchange = async (req, res, next) => {
    const accountant = await Accountant.findById(req.user._id);

    if(!accountant.canHandleExchangeRate) return next(responseService.error(401, "You Can Not Handle Exchange Rate","NOT_ALLOWED"))

    next();
}

module.exports = {
    canMakeReset,
    canUpdateExchange
}