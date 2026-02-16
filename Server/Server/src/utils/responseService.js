const fieldSelector = require("./fieldSelector");

class ResponseService {
    collection(req, success, message, data, code = "SUCCESS") {
        return { 
            success, 
            code, 
            message, 
            data: fieldSelector.selectFields(data, req.selectedFields),
            timestamp: new Date().toISOString()
        }
    }

    error(status, message, code = "FAILED") {
        const error = new Error(message);
        error.statusCode = status;
        error.customCode = code;
        return error;
    }
}

module.exports = new ResponseService()