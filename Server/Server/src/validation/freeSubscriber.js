const { body } = require("express-validator");
const FreeSubscriber = require("../models/FreeSubscriber");

const createFreeSubscriberValidation = [
    // name, phone, section, plan, freeMonthUsed, ipAddess, router
    body("name")
        .notEmpty().withMessage("الاسم يجب أن يتم إدخاله").bail()
        .isString().withMessage("الاسم يجب أن يكون مدخل بشكل صحيح (نص)").bail()
        .custom(async name => {
            const freeSubscriber = await FreeSubscriber.findOne({ name });

            if(freeSubscriber) throw new Error("هذا الاسم مستخدم مسبقاً")

            return true
        }),

    body("phone")
        .notEmpty().withMessage("رقم الهاتف يجب أن يتم إدخاله").bail()
        .isString().withMessage("رقم الهاتف يجب أن يكون مدخل بشكل صحيح (نص)").bail()
        .matches(/^[0-9+\-\s()]{8,20}$/).withMessage("يجب إدخال رقم هاتف وليس أي نص").bail()
        .custom(async phone => {
            const freeSubscriber = await FreeSubscriber.findOne({ phone })

            if(freeSubscriber) throw new Error("هذا الرقم مستخدم سابقاً ولا يمكنك استخدامه لأكثر من مستخدم");

            return true;
        }),
    
    body("section")
        .notEmpty().withMessage("القسم يجب أن يتم إدخاله").bail()
        .isMongoId().withMessage("القسم يجب أن يكون مدخل بشكل صحيح ID").bail(),

    body("plan")
        .notEmpty().withMessage("الخطة يجب أن يتم إدخاله").bail()
        .isMongoId().withMessage("الخطة يجب أن يكون مدخل بشكل صحيح ID").bail(),

    body("ipAddress")
        .optional()
        .isString().withMessage("عنوان ال IP يجب أن يكون نص").bail(),

    body("router")
        .optional()
        .isString().withMessage("اسم الموزع يجب أن يكون نص").bail(),
];

const updateFreeSubscriberValidation = [
    body("name")
        .optional()
            .isString().withMessage("الاسم يجب أن يكون مدخل بشكل صحيح (نص)").bail()
            .custom(async name => {
                const freeSubscriber = await FreeSubscriber.findOne({ name });

                if(freeSubscriber) throw new Error("هذا الاسم مستخدم مسبقاً")

                return true
            }),

    body("phone")
        .optional()
            .isString().withMessage("رقم الهاتف يجب أن يكون مدخل بشكل صحيح (نص)").bail()
            .matches(/^[0-9+\-\s()]{8,20}$/).withMessage("يجب إدخال رقم هاتف وليس أي نص").bail()
            .custom(async phone => {
                const freeSubscriber = await FreeSubscriber.findOne({ phone })

                if(freeSubscriber) throw new Error("هذا الرقم مستخدم سابقاً ولا يمكنك استخدامه لأكثر من مستخدم");

                return true;
            }),

    body("plan")
        .optional()
            .isMongoId().withMessage("الخطة يجب أن يكون مدخل بشكل صحيح ID").bail(),
];

module.exports = {
    createFreeSubscriberValidation,
    updateFreeSubscriberValidation
}