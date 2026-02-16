const rateLimiter = require("express-rate-limit");
const responseService = require("../utils/responseService");

const apiLimiter = rateLimiter({
    windowMs: 5 * 60 * 1000, // 15 min
    max: 250,
    message: responseService.collection({},false, "Too many requests from this IP, please try again later", null, "TOO_MANY_REQUESTS"),
    standardHeaders: true,
});

const loginLimiter = rateLimiter({
    windowMs: 15 * 60 * 1000, // 15 min
    max: 5,
    message: responseService.collection({},false, "Too many requests from this IP, please try again later", null, "TOO_MANY_REQUESTS"),
    standardHeaders: true,
});

module.exports = {
    apiLimiter,
    loginLimiter
}