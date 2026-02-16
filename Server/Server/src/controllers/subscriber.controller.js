const { default: mongoose } = require("mongoose");
const checkFromSectionCapacity = require("../helpers/checkFromSectionCapacity");
const getSubscribersWithUnpaidStatus = require("../helpers/getUnPaidSubscriber")
const Area = require("../models/Area");
const Payment = require("../models/Payment");
const Section = require("../models/Section");
const Subscriber = require("../models/Subscriber");
const Tower = require("../models/Tower");
const asyncHanlder = require("../utils/asyncHandler");
const reminderService = require("../utils/reminderService");
const responseService = require("../utils/responseService");
const arrayPaginate = require("../utils/arrayPaginate")

class SubscriberController {
    getAllSubscribers = asyncHanlder(async (req, res) => {
        const page = req._page;

        const subscribers = await Subscriber.paginate({ page }).find({ status: "active" }).populate("plan").populate({
            path: "section",
            populate: {
                path: "tower",
                populate: {
                    path: "area"
                }
            }
        }).sort({ createdAt: -1 }).execPaginate();

        res.status(200).json(responseService.collection(req,
            true,
            "Get All Subscribers Successfully",
            subscribers
        ))
    })

    getNotPayedSubscribers = asyncHanlder(async (req, res, next) => {
        const page = req._page;
        const area = req.query.area;
        let areaDoc = {};
        let filter = {};

        if(area) {
            if(!mongoose.Types.ObjectId.isValid(area)) return next(responseService.error(400, "Invalid Area ID"));

            areaDoc = await Area.findById(area);

            if(!area) return next(responseService.error(404, "This Area Does Not Exist", "NOT_FOUND"));

            const towers = await Tower.find({ area });

            const sections = towers.flatMap(tower => tower.sections);

            filter = { section: { $in: sections } }
        }

        const subscribersNotPayed = await getSubscribersWithUnpaidStatus(filter);
        const paginated = arrayPaginate(subscribersNotPayed, page)

        res.status(200).json(responseService.collection(req,
            true,
            "Get All Not Payed Subscribers Successfully",
            paginated
        ))
    })

    createSubscriber = asyncHanlder(async (req, res, next) => {
        const { name, phone, section, plan, freeMonthUsed, ipAddress, router } = req.body;

        // 1. Find the section and populate the tower -> area to get the billing day
        const sectionDoc = await Section.findById(section)
            .populate({
                path: 'tower',
                populate: { path: 'area' }
            });

        if(!await checkFromSectionCapacity(section)) return next(responseService.error(400, 'لا يمكنك إضافة مشترك لهذا القسم لأنه ممتلئ', "FAILED"));

        if (!sectionDoc || !sectionDoc.tower || !sectionDoc.tower.area) {
            return next(responseService.error(404, 'Section, Tower, or Area not found', "NOT_FOUND"));
        }

        // 2. Get the billing day from the area (assuming the field is named 'billingDay')
        const billingDay = sectionDoc.tower.area.day; // e.g., 15 (1-31)

        // 3. Calculate the next payment date
        const paymentDate = new Date();
        paymentDate.setDate(billingDay);

        const insertedData = {
            name,
            phone,
            section,
            plan,
            freeMonthUsed,
            paymentDate,
            ipAddress, 
            router
        };

        const subscriber = await Subscriber.create(insertedData);

        reminderService.setupSubscriberSchedule(subscriber._id, sectionDoc.tower.area._id).catch(console.error);

        res.status(201).json(responseService.collection(req,
            true,
            "Created Subscriber Successfully",
            subscriber
        ))
    })

    updateSubscriber = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const subscriber = await Subscriber.findById(id).populate("section", "-__v").select("-__v");

        if(!subscriber) return next(responseService.error(404, "This Subscriber Does not Exist", "NOT_FOUND"))

        const { name, phone, plan } = req.body;

        subscriber.name = name || subscriber.name;
        subscriber.phone = phone || subscriber.phone;
        subscriber.plan = plan || subscriber.plan;

        await subscriber.save();

        res.status(200).json(responseService.collection(req,
            true,
            "Updated Subscriber Successfully",
            subscriber
        ))
    })

    toggleWhatsappRemindersToSubscriber = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const subscriber = await Subscriber.findById(id);

        if(!subscriber) return next(responseService.error(404, "This Subscriber Does not Exist","NOT_FOUND"))

        subscriber.whatsappReminders = !subscriber.whatsappReminders;
        await subscriber.save();

        res.status(200).json(responseService.collection(req,true, "Updated Subscirber Successfully", subscriber))
    })

    getSubscriberById = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const subscriber = await Subscriber.findById(id)
            .populate("plan")
            .populate({
                path: "section",
                populate: {
                    path: "tower",
                    populate: {
                        path: "area",
                        populate: {
                            path: "assignedAgent",
                            select: "-password"
                        }
                    }
                }
            });

        if(!subscriber) return next(responseService.error(404, "This Subscriber Does not Exist","NOT_FOUND"))

        res.status(200).json(responseService.collection(req,true, "Get Subscirber Successfully", subscriber))
    })

    deleteSubscriberById = asyncHanlder(async (req, res) => {
        const id = req.params.id;

        const subscriber = await Subscriber.findOneAndDelete({ _id: id });

        if(!subscriber) return next(responseService.error(404, "This Subscriber Does not Exist","NOT_FOUND"))

        res.status(200).json(responseService.collection(req,true, "Deleted Subscirber Successfully", null))
    })

    getSubscriberByArea = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;
        const page = req._page;

        const area = await Area.findById(id);

        if(!area) return next(responseService.error(404, "This Area Not Found", "NOT_FOUND"));

        const towers = await Tower.find({ area }).populate("sections");

        const targetSections = towers.flatMap(tower => tower.sections);

        const subscribers = await Subscriber
            .paginate({ page })
            .find({ section: { $in: targetSections } })
            .execPaginate();

        res.status(200).json(responseService.collection(req, true, subscribers))
    }) 
}

module.exports = new SubscriberController();