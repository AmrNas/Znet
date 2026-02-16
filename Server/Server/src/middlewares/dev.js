const responseService = require("../utils/responseService");

const dev = (req, res, next) => {
    const token = req.headers["x-dev-token"];

    if(!token) return next(responseService.error(401, "Failed", "NOT_ALLOWED"));

    if(token !== process.env.DEV_TOKEN) return next(responseService.error(401, "Failed", "NOT_ALLOWED"))

    next();
}

module.exports = dev;