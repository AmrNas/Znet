const { body } = require("express-validator");
const Subscriber = require("../models/Subscriber");
const User = require("../models/User");

const createSubscriberValidation = [
    // name, phone, section, plan, freeMonthUsed, ipAddess, router
    body("name")
        .notEmpty().withMessage("الاسم يجب أن يتم إدخاله").bail()
        .isString().withMessage("الاسم يجب أن يكون مدخل بشكل صحيح (نص)").bail()
        .custom(async name => {
            const subscriber = await Subscriber.findOne({ name });

            if(subscriber) throw new Error("هذا الاسم مستخدم مسبقاً")

            return true
        }),

    body("phone")
        .notEmpty().withMessage("رقم الهاتف يجب أن يتم إدخاله").bail()
        .isString().withMessage("رقم الهاتف يجب أن يكون مدخل بشكل صحيح (نص)").bail()
        .matches(/^[0-9+\-\s()]{8,20}$/).withMessage("يجب إدخال رقم هاتف وليس أي نص").bail()
        .custom(async phone => {
            const subscriber = await Subscriber.findOne({ phone })

            if(subscriber) throw new Error("هذا الرقم مستخدم سابقاً ولا يمكنك استخدامه لأكثر من مستخدم");

            return true;
        }),
    
    body("section")
        .notEmpty().withMessage("القسم يجب أن يتم إدخاله").bail()
        .isMongoId().withMessage("القسم يجب أن يكون مدخل بشكل صحيح ID").bail(),

    body("plan")
        .notEmpty().withMessage("الخطة يجب أن يتم إدخاله").bail()
        .isMongoId().withMessage("الخطة يجب أن يكون مدخل بشكل صحيح ID").bail(),

    body("freeMonthUsed")
        .notEmpty().withMessage("الشهر الاول المجاني يجب أن يتم إدخاله").bail()
        .isBoolean().withMessage("الشهر الاول المجاني يجب أن يكون مدخل بشكل صحيح (منطقي)").bail(),

    body("ipAddress")
        .optional()
        .isString().withMessage("عنوان ال IP يجب أن يكون نص").bail(),

    body("router")
        .optional()
        .isString().withMessage("اسم الموزع يجب أن يكون نص").bail(),
];

const updateSubscriberValidation = [
    body("name")
        .if(body("name").exists())
            .notEmpty().withMessage("الاسم يجب أن يتم إدخاله").bail()
            .isString().withMessage("الاسم يجب أن يكون مدخل بشكل صحيح (نص)").bail()
            .custom(async name => {
                const subscriber = await Subscriber.findOne({ name });

                if(subscriber) throw new Error("هذا الاسم مستخدم مسبقاً")

                return true
            }),

    body("phone")
        .if(body("phone").exists())
            .notEmpty().withMessage("رقم الهاتف يجب أن يتم إدخاله").bail()
            .isString().withMessage("رقم الهاتف يجب أن يكون مدخل بشكل صحيح (نص)").bail()
            .matches(/^[0-9+\-\s()]{8,20}$/).withMessage("يجب إدخال رقم هاتف وليس أي نص").bail()
            .custom(async phone => {
                const subscriber = await Subscriber.findOne({ phone })

                if(subscriber) throw new Error("هذا الرقم مستخدم سابقاً ولا يمكنك استخدامه لأكثر من مستخدم");

                return true;
            }),

    body("plan")
        .if(body("plan").exists())
            .notEmpty().withMessage("الخطة يجب أن يتم إدخاله").bail()
            .isMongoId().withMessage("الخطة يجب أن يكون مدخل بشكل صحيح ID").bail(),
];

module.exports = {
    createSubscriberValidation,
    updateSubscriberValidation
}