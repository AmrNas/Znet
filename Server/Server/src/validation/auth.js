const { body } = require("express-validator");

const loginValidation = [
    body("phone")
        .notEmpty().withMessage("رقم الهاتف يجب إدخاله").bail()
        .isString().withMessage("رقم الهاتف يجب إدخاله بشكل صحيح (نص)").bail()
        .matches(/^[0-9+\-\s()]{8,20}$/).withMessage("يجب إدخال رقم هاتف وليس أي نص")
    ,

    body("password")
        .notEmpty().withMessage("كلمة السر يجب إدخالها").bail()
        .isString().withMessage("كلمة السر يجب إدخالها بشكل صحيح (نص)").bail()
]

module.exports = {
    loginValidation
}