const responseService = require("../utils/responseService");

const agentCanViewTowers = (req, res, next) => {
    const canViewTowers = req.user?.canViewTowers;

    if(!canViewTowers) return next(responseService.error(401, "You Can not view towers", "NOT_ALLOWED"));

    next();
}

module.exports = {
    agentCanViewTowers
}