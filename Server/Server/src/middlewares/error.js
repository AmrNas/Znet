const { logger } = require("../utils/logger");
const responseService = require("../utils/responseService");

const handleError = (err, req, res, next) => {
    const status = err.statusCode || 500;
    const code = err.customCode || "SERVER_ERROR";
    const message = err.message || 'Internal Server Error';  
    const stack = err.stack

    logger.error(`Error Handler: ${status} - ${code} - ${message}`);

    const data = process.env.NODE_ENV === "development"? stack: null;
    
    return res.status(status).json(
        responseService.collection({}, false, message, data, code)
    );
}

module.exports = handleError