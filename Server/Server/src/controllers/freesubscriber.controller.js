const checkFromSectionCapacity = require("../helpers/checkFromSectionCapacity");
const FreeSubscriber = require("../models/FreeSubscriber");
const Section = require("../models/Section");
const Subscriber = require("../models/Subscriber");
const asyncHanlder = require("../utils/asyncHandler");
const assign = require("../utils/objectAssign");
const responseService = require("../utils/responseService");

class FreeSubscriberController {
    getAll = asyncHanlder(async (req, res) => {
        const page = req._page;

        const freeSubscribers = await FreeSubscriber
            .paginate({ page })
            .populate({
                path: "section",
                populate: {
                    path: "tower",
                    populate: {
                        path: "area"
                    }
                }
            })
            .execPaginate();

        res.status(200).json(responseService.collection(req, true, "Get All Free Subscribers Successfully", freeSubscribers))
    })

    getById = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const freeSubscriber = await FreeSubscriber
            .findById(id)
            .populate({
                path: "section",
                populate: {
                    path: "tower",
                    populate: {
                        path: "area"
                    }
                }
            });

        if(!freeSubscriber) return next(responseService.error(404, "This Free Subscriber Does Not Exist", "NOT_FOUND"))

        res.status(200).json(responseService.collection(req, true, "Get Free Subscriber Successfully", freeSubscriber))
    })

    add = asyncHanlder(async (req, res) => {
        const { name, router, ipAddress, section, plan, phone } = req.body;

        const insertedDate = { name,phone, router, ipAddress, section, plan };

        const freeSubscriber = await FreeSubscriber.create(insertedDate);

        res.status(201).json(responseService.collection(req, true, "Added Free Subscriber Successfully", freeSubscriber))
    })

    update = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        let freeSubscriber = await FreeSubscriber.findById(id)

        if(!freeSubscriber) return next(responseService.error(404, "This Free Subscriber Does Not Exist", "NOT_FOUND"))

        const { name, phone, plan } = req.body;

        freeSubscriber = assign({ name, phone, plan }, freeSubscriber);
        await freeSubscriber.save();

        res.status(200).json(responseService.collection(req, true, "Updated Free Subscriber Successfully", freeSubscriber))
    })

    upgrade = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const freeSubscriber = await FreeSubscriber.findById(id);

        if(!freeSubscriber) return next(responseService.error(404, "This Free Subscriber Does Not Exist", "NOT_FOUND"));

        const section = freeSubscriber.section;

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
            name: freeSubscriber.name,
            phone: freeSubscriber.phone,
            section: freeSubscriber.section,
            plan: freeSubscriber.plan,
            paymentDate,
            ipAddress: freeSubscriber?.ipAddress, 
            router: freeSubscriber?.router
        };

        const subscriber = await Subscriber.create(insertedData);

        await FreeSubscriber.findByIdAndDelete(id);

        res.status(200).json(responseService.collection(req, true, "Upgraded Free Subscriber Successfully", subscriber))
    })

    deleteById = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const freeSubscriber = await FreeSubscriber.findByIdAndDelete(id)

        if(!freeSubscriber) return next(responseService.error(404, "This Free Subscriber Does Not Exist", "NOT_FOUND"))

        res.status(200).json(responseService.collection(req, true, "Deleted Free Subscriber Successfully", null))
    })
}

module.exports = new FreeSubscriberController();