const { body, param } = require("express-validator");
const Tower = require("../models/Tower");
const mongoose = require("mongoose");
const User = require("../models/User");
const Plan = require("../models/Plan");
const Area = require("../models/Area");
const Agent = require("../models/Agent");

const createAgentValidation = [
    body("phone")
        .notEmpty().withMessage("رقم الهاتف يجب إدخاله").bail()
        .isString().withMessage("رقم الهاتف يجب إدخاله بشكل صحيح (نص)").bail()
        .matches(/^[0-9+\-\s()]{8,20}$/).withMessage("يجب إدخال رقم هاتف وليس أي نص")
        .custom(async phone => {
            const user = await User.findOne({ phone });

            if(user) {
                throw new Error("هذا الرقم مستخدم سابقاً ولا يمكنك استخدامه لأكثر من مستخدم");
            }

            return true;
        }),

    body("password")
        .notEmpty().withMessage("كلمة السر يجب إدخالها").bail()
        .isString().withMessage("كلمة السر يجب إدخالها بشكل صحيح (نص)"),

    body("name")
        .notEmpty().withMessage("يجب إدخال الاسم").bail()
        .isString().withMessage("الاسم يجب إدخاله بشكل صحيح (نص)"),

    body("towers")
        .if(body("towers").exists())
            .isArray()
            .custom(async towers => {
                towers.forEach(async e => {
                    if(!mongoose.Types.ObjectId.isValid(e)) throw new Error("Invalid Tower");

                    const tower = await Tower.findById(e);

                    if(!tower) throw new Error("Invalid Tower");

                    if(tower.assignedAgent) throw new Error("This Tower Assigned to Agent");

                    return true;
                })
            }),

    body("commissionRate")
        .if(body("commissionRate").exists())
            .isInt({ min: 1, max: 100 }).withMessage("نسبة المربح يجب أن تكون عبارة عن رقم بين ال 1 - 100")
]

const updateAgentValidation = [
    body("phone")
        .if(body("phone").exists())
            .notEmpty().withMessage("رقم الهاتف يجب إدخاله").bail()
            .isString().withMessage("رقم الهاتف يجب إدخاله بشكل صحيح (نص)").bail()
            .matches(/^[0-9+\-\s()]{8,20}$/).withMessage("يجب إدخال رقم هاتف وليس أي نص")
            .custom(async phone => {
                const user = await User.findOne({ phone });

                if(user) {
                    throw new Error("هذا الرقم مستخدم سابقاً ولا يمكنك استخدامه لأكثر من مستخدم");
                }

                return true;
            }),

    body("password")
        .if(body("password").exists())
            .notEmpty().withMessage("كلمة السر يجب إدخالها").bail()
            .isString().withMessage("كلمة السر يجب إدخالها بشكل صحيح (نص)"),

    body("name")
        .if(body("name").exists())
            .notEmpty().withMessage("يجب إدخال الاسم").bail()
            .isString().withMessage("الاسم يجب إدخاله بشكل صحيح (نص)"),

    body("commissionRate")
        .if(body("commissionRate").exists())
            .isInt({ min: 1, max: 100 }).withMessage("نسبة المربح يجب أن تكون عبارة عن رقم بين ال 1 - 100")
]

const updateUserValidation = [
    body("phone")
        .if(body("phone").exists())
            .notEmpty().withMessage("رقم الهاتف يجب إدخاله").bail()
            .isString().withMessage("رقم الهاتف يجب إدخاله بشكل صحيح (نص)").bail()
            .matches(/^[0-9+\-\s()]{8,20}$/).withMessage("يجب إدخال رقم هاتف وليس أي نص")
            .custom(async phone => {
                const user = await User.findOne({ phone });

                if(user) {
                    throw new Error("هذا الرقم مستخدم سابقاً ولا يمكنك استخدامه لأكثر من مستخدم");
                }

                return true;
            }),

    body("password")
        .if(body("password").exists())
            .notEmpty().withMessage("كلمة السر يجب إدخالها").bail()
            .isString().withMessage("كلمة السر يجب إدخالها بشكل صحيح (نص)"),
]

const createTowerValidation = [
    // { name, area, capacity }
    body("name")
        .notEmpty().withMessage("الاسم يجب أن يتم إدخاله").bail()
        .isString().withMessage("الاسم يحب ان يتم إدخاله بشكل صحيح (نص)").bail(),
    
    body("area")
        .notEmpty().withMessage("المنطقة يجب أن يتم إدخالها").bail()
        .isString().withMessage("المنطقة يحب ان يتم إدخالها بشكل صحيح (نص)").bail()
        .custom(async areaId => {
            const area = await Area.findById(areaId);

            if(!area) throw new Error("Invalid Area ID");

            return true;
        }),

    body("capacity")
        .notEmpty().withMessage("السعة يجب أن يتم إدخالها").bail()
        .isInt({ min: 0 }).withMessage("السعة يحب ان يتم إدخالها بشكل صحيح (رقم)").bail(),
];

const updateSectionValidation = [
    // { name, capacity }
    body("name")
        .if(body("name").exists())
            .notEmpty().withMessage("الاسم يجب أن يتم إدخاله").bail()
            .isString().withMessage("الاسم يحب ان يتم إدخاله بشكل صحيح (نص)").bail(),

    body("capacity")
        .if(body("capacity").exists())
            .notEmpty().withMessage("السعة يجب أن يتم إدخالها").bail()
            .isInt({ min: 0 }).withMessage("السعة يحب ان يتم إدخالها بشكل صحيح (رقم)").bail()
]

const addSectionToTowerValidation = [
    // { name, capacity } - params: id
    body("name")
        .notEmpty().withMessage("الاسم يجب أن يتم إدخاله").bail()
        .isString().withMessage("الاسم يحب ان يتم إدخاله بشكل صحيح (نص)").bail(),

    body("capacity")
        .notEmpty().withMessage("السعة يجب أن يتم إدخالها").bail()
        .isInt({ min: 0 }).withMessage("السعة يحب ان يتم إدخالها بشكل صحيح (رقم)").bail(),

    param("id")
        .isMongoId().withMessage("يجب إدخال ال id بشكل صحيح").bail()
        .custom(async id => {
            const tower = await Tower.findById(id);

            if(!tower) throw new Error("This Tower is Not Found")

            return true;
        }),
];

const createAccountantValidation = [
    body("phone")
        .notEmpty().withMessage("رقم الهاتف يجب إدخاله").bail()
        .isString().withMessage("رقم الهاتف يجب إدخاله بشكل صحيح (نص)").bail()
        .matches(/^[0-9+\-\s()]{8,20}$/).withMessage("يجب إدخال رقم هاتف وليس أي نص")
        .custom(async phone => {
            const user = await User.findOne({ phone });

            if(user) {
                throw new Error("هذا الرقم مستخدم سابقاً ولا يمكنك استخدامه لأكثر من مستخدم");
            }

            return true;
        }),

    body("password")
        .notEmpty().withMessage("كلمة السر يجب إدخالها").bail()
        .isString().withMessage("كلمة السر يجب إدخالها بشكل صحيح (نص)"),

    body("name")
        .notEmpty().withMessage("يجب إدخال الاسم").bail()
        .isString().withMessage("الاسم يجب إدخاله بشكل صحيح (نص)"),
]

const createPlanValidation = [
    // { name, price, description }
    body("name")
        .notEmpty().withMessage("يجب إدخال الاسم").bail()
        .isString().withMessage("الاسم يجب إدخاله بشكل صحيح (نص)")
        .custom(async name => {
                const plan = await Plan.findOne({ name });

                if(plan) throw new Error("لا يمكنك ادخال اسم خطة مدخل مسبقا لخطة اخرى")

                return true
            }),

    body("price")
        .notEmpty().withMessage("يجب إدخال السعر").bail()
        .isNumeric().withMessage("السعر يجب إدخاله بشكل صحيح (رقم)"),

    body("description")
        .if(body("description").exists())
            .isString().withMessage("الشرح يجب إدخاله بشكل صحيح (نص)"),
]

const unactivePlanValidation = [
    param("id")
        .isMongoId().withMessage("Invalid ID").bail()
        .custom(async id => {
            const plan = await Plan.findById(id);

            if(!plan) throw new Error("This Plan Does not Found")

            return false;
        })
]

const createMessageValidation = [
    // message, type, users
    body("message")
        .notEmpty().withMessage("يجب إدخال الرسالة").bail()
        .isString().withMessage("يجب إدخال الرسالة بشكل صحيح (نص)").bail(),
    
    body("type")
        .notEmpty().withMessage("يجب إدخال نوع الإرسال").bail()
        .isString().withMessage("يجب إدخال نوع الإرسال بشكل صحيح (نص)").bail()
        .isIn(["all", "agents", "area", "subscribers", "towers"]).withMessage("يجب أن يكون نوع الإرسال فقط من هذه القائمة صحيح ('all', 'agents', 'area', 'subscribers', 'towers')").bail(),

    body("area")
        .optional()
        .isMongoId().withMessage("يجب ان تكون المنطقة المدخلة عبارة عن ID")
        .custom(async id => {
            const area = await Area.findById(id);

            if(!area) throw new Error("This Area Does Not Found");

            return true;
        })
]

const createAreaValidation = [
    // name, assignedAgent, day
    body("name")
        .notEmpty().withMessage("يجب إدخال الاسم").bail()
        .isString().withMessage("يجب إدخال الاسم بشكل صحيح (نص)").bail()
        .custom(async name => {
            const area = await Area.findOne({ name });

            if(area) throw new Error("يوجد منطقة بنفس الاسم")

            return true;
        }),
    
    body("assignedAgent")
        .notEmpty().withMessage("يجب إدخال العميل").bail()
        .isMongoId().withMessage("يجب إدخال نوع العميل بشكل صحيح (ID)").bail()
        .custom(async agentId => {
            const agent = await Agent.findById(agentId);

            if(!agent) throw new Error("Invalid Agent ID");

            return true;
        }),

    body("day")
        .notEmpty().withMessage("يجب إدخال يوم التسليم المفترض").bail()
        .isInt({ min: 1 }).withMessage("يجب إدخال نوع اليوم بشكل صحيح (عدد)").bail()
]

const updateAreaValidation = [
    // name, assignedAgent, day
    body("name")
        .if(body("name").exists())
            .notEmpty().withMessage("يجب إدخال الاسم").bail()
            .isString().withMessage("يجب إدخال الاسم بشكل صحيح (نص)").bail()
            .custom(async name => {
                const area = await Area.findOne({ name });

                if(area) throw new Error("يوجد منطقة بنفس الاسم")

                return true;
            }),
    
    body("assignedAgent")
        .if(body("assignedAgent").exists())
            .notEmpty().withMessage("يجب إدخال العميل").bail()
            .isMongoId().withMessage("يجب إدخال نوع العميل بشكل صحيح (ID)").bail()
            .custom(async agentId => {
                const agent = await Agent.findById(agentId);

                if(!agent) throw new Error("Invalid Agent ID");

                return true;
            }),

    body("day")
        .if(body("day").exists())
            .notEmpty().withMessage("يجب إدخال يوم التسليم المفترض").bail()
            .isInt({ min: 1 }).withMessage("يجب إدخال نوع اليوم بشكل صحيح (عدد)").bail()
]

const updateTowerValidation = [
     // { name, area, capacity }
    body("name")
        .if(body("name").exists())
            .notEmpty().withMessage("الاسم يجب أن يتم إدخاله").bail()
            .isString().withMessage("الاسم يحب ان يتم إدخاله بشكل صحيح (نص)").bail(),

    body("capacity")
        .if(body("capacity").exists())
            .notEmpty().withMessage("السعة يجب أن يتم إدخالها").bail()
            .isInt({ min: 0 }).withMessage("السعة يحب ان يتم إدخالها بشكل صحيح (رقم)").bail(),
]

const updatePlanValidation = [
    // { name, price, description }
    body("name")
        .if(body("name").exists())
            .notEmpty().withMessage("يجب إدخال الاسم").bail()
            .isString().withMessage("الاسم يجب إدخاله بشكل صحيح (نص)")
            .custom(async name => {
                const plan = await Plan.findOne({ name });

                if(plan) throw new Error("لا يمكنك ادخال اسم خطة مدخل مسبقا لخطة اخرى")

                return true
            }),

    body("price")
        .if(body("price").exists())
            .notEmpty().withMessage("يجب إدخال السعر").bail()
            .isNumeric().withMessage("السعر يجب إدخاله بشكل صحيح (رقم)"),

    body("description")
        .if(body("description").exists())
            .isString().withMessage("الشرح يجب إدخاله بشكل صحيح (نص)"),
]

module.exports = {
    createAgentValidation,
    createTowerValidation,
    addSectionToTowerValidation,
    createAccountantValidation,
    createPlanValidation,
    unactivePlanValidation,
    createMessageValidation,
    createAreaValidation,
    updateTowerValidation,
    updatePlanValidation,
    updateUserValidation,
    updateAreaValidation,
    updateSectionValidation,
    updateAgentValidation
}