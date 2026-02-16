const { validationResult } = require("express-validator");
const responseService = require("../utils/responseService");

const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json(responseService.collection({},
            false, 
            'Validation failed', 
            errors.array().map(err => ({
                field: err.path,
                message: err.msg,
                value: err.value
            })),
            "VALIDATION_FAILED"
        ));
    }

    next();
};

module.exports = handleValidationErrors;