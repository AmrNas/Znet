const { body } = require("express-validator");

const updateExchangeRateValidate = [
    body("price")
        .notEmpty().withMessage("يجب إدخال السعر الجديد").bail()
        .isNumeric().withMessage().bail("يجب إدخال السعر الجديد بشكل صحيح (عدد)")
];

const updateMessageValidate = [
    body("message")
        .notEmpty().withMessage("يجب إدخال الرسالة").bail()
        .isString().withMessage().bail("يجب إدخال الرسالة بشكل صحيح (نص)")
];

module.exports = {
    updateExchangeRateValidate,
    updateMessageValidate
}