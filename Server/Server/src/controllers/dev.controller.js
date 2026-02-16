const ReminderSchedule = require("../models/ReminderSchedule");
const Subscriber = require("../models/Subscriber");
const Tower = require("../models/Tower");
const asyncHanlder = require("../utils/asyncHandler");
const reminderService = require("../utils/reminderService");
const responseService = require("../utils/responseService");

class DevController {
    getSubscribersWithDetails = asyncHanlder(async (req, res) => {
        const subscribers = await Subscriber.find({ status: "active" }).select("-__v");

        const shcedules = await ReminderSchedule.find({}).select("-__v");

        const subscribersWithShcedules = await ReminderSchedule.find({ subscriber: { $in: subscribers.map(e => e._id) } }).select("-__v");;

        const subscribersWithoutShcedules = await Subscriber.find({ _id: { $not: { $in: shcedules.map(e => e.subscriber) } } }).select("-__v");

        const data = {
            subscribers: {
                total: subscribers.length,
                data: subscribers
            },
            shcedules: {
                total: shcedules.length,
                data: shcedules
            },
            subscribersWithShcedules: {
                total: subscribersWithShcedules.length,
                data: subscribersWithShcedules
            },
            subscribersWithoutShcedules: {
                total: subscribersWithoutShcedules.length,
                data: subscribersWithoutShcedules
            }
        }

        res.status(200).json(responseService.collection(req, true, "Get full data successfully", data))
    })

    handleAllSubscribersWithoutReminder = asyncHanlder(async (req, res) => {
        const shcedules = await ReminderSchedule.find({}).select("-__v");

        const before = await Subscriber.find({ _id: { $not: { $in: shcedules.map(e => e.subscriber) } } })
            .populate({
                path: "section",
                populate: {
                    path: "tower",
                    populate: {
                        path: "area"
                    }
                }
            })
            .select("-__v");

        await Promise.all(before.forEach(async subscriber => {
            const area = subscriber?.section?.tower?.area;

            reminderService.setupSubscriberSchedule(subscriber._id, area._id).catch(console.error);
        }))

        const after = await Subscriber.find({ _id: { $not: { $in: shcedules.map(e => e.subscriber) } } })
            .populate({
                path: "section",
                populate: {
                    path: "tower",
                    populate: {
                        path: "area"
                    }
                }
            })
            .select("-__v");

        const data = {
            before: before.length,
            after: after.length
        }

        res.status(201).json(responseService.collection(req, true, "Handled all data successfully", data))
    })
}

module.exports = new DevController();