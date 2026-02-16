const { body, param } = require("express-validator");
const Subscriber = require("../models/Subscriber");
const Plan = require("../models/Plan");

const createPaymentValidation = [
    body("paidMonths")
        .notEmpty().withMessage("عدد الأشهر المدفوعة يجب أن يتم إدخاله").bail()
        .isInt({ min: 1, max: 24 }).withMessage("عدد الأشهر المدفوعة يجب أن يتم إدخاله بشكل صحيح (عدد) بين (1 - 24)").bail(),

    body("plan")
        .optional()
        .isMongoId().withMessage("الخطة يجب ان تكون عبارة عن ID").bail()
        .custom(async id => {
            const plan = await Plan.findById(id);

            if(!plan) throw new Error("This Plan Does Not Exist");

            return true;
        }),

    param("subscriber")
        .notEmpty().withMessage("المشترك يجب أن يتم إدخاله").bail()
        .isMongoId().withMessage("المشترك يجب أن يتم إدخاله بشكل صحيح ID").bail()
        .custom(async id => {
            const subscriber = await Subscriber.findById(id);

            if(!subscriber) throw new Error("هذا المشترك غير موجود")

            return true;
        })
];

module.exports = {
    createPaymentValidation
}