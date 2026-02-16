const agentCanHandleSubscriber = require("../helpers/agentCanHandleSubscriber");
const handlePaymentSettlement = require("../helpers/handleAgentPaymentSettlement");
const hasPaid = require("../helpers/hasPayedThisMonth");
const Agent = require("../models/Agent");
const Area = require("../models/Area");
const Payment = require("../models/Payment");
const Subscriber = require("../models/Subscriber");
const System = require("../models/System");
const Tower = require("../models/Tower");
const asyncHanlder = require("../utils/asyncHandler");
const Transaction = require("../utils/trasnactionService");
const responseService = require("../utils/responseService");
const adminController = require("./admin.controller");
const getSubscribersWithUnpaidStatus = require("../helpers/getUnPaidSubscriber");
const arrayPaginate = require("../utils/arrayPaginate");
const AgentSettlement = require("../models/AgentSettlement");

class AgentController {
    addPayment = asyncHanlder(async (req, res, next) => {
        try {
            const { subscriber: subscriberId } = req.params;

            const plan = req.query.plan;

            const { paidMonths } = req.body;

            let payment;

            await Transaction.execute(async (session) => {
                const subscriber = await Subscriber.findById(subscriberId).populate("plan section").session(session);

                if(plan) {
                    subscriber.plan = plan;
                    await subscriber.save({ session });
                }
    
                const agent = req.user;
    
                if(!agentCanHandleSubscriber(subscriber?.section?._id, agent)) return next(responseService.error(401, "Not Authorized", "NOT_ALLOWED"));
    
                if(await hasPaid(subscriberId)) {
                    return next(responseService.error(
                        400, 
                        `Subscriber has already paid and his payments not settled yet`, 
                        "DUPLICATE_PAYMENT")
                    );
                }
    
                const { exchangeRate } = await System.getSettings();
    
                const totalAmount = paidMonths * subscriber.plan.priceUSD;
    
                const insertedData = {
                    agent: agent._id,
                    subscriber,
                    paidMonths,
                    exchangeRate,
                    amountUSD: totalAmount,
                    updatedPlan: plan? true: false
                }
    
                const createdPayment = await Payment.create([insertedData], { session });

                payment = createdPayment[0];
    
                await handlePaymentSettlement(agent._id, payment, session, subscriberId, paidMonths);
    
                res.status(200).json(responseService.collection(req,true, "Add Payment Subscriber Successfully", payment))
            });
        } catch (error) {
            next(responseService.error(500, error.message, "TRANSACTION_FAILED"));
        }
    })

    getMySubscribers = asyncHanlder(async (req, res) => {
        const agent = req.user._id; 

        const areas = await Area.find({ assignedAgent: agent });

        const towers = await Tower.find({ area: { $in: areas } }).populate("sections");

        const sectionIds = [];

        towers.forEach(tower => sectionIds.push(...tower.sections));

        const page = req._page;

        const subscribers = await Subscriber.paginate({ page }).find({ section: { $in: sectionIds }, status: "active" })
            .populate("plan").populate({
                path: "section",
                populate: {
                    path: "tower"
                }
            }).sort({ createdAt: -1 }).execPaginate();

        res.status(200).json(responseService.collection(req,true, "Get All My Subscribers Successfully", subscribers))
    })

    getMyNotPaidSubscribers = asyncHanlder(async (req, res) => {
        const agent = req.user._id; 

        const areas = await Area.find({ assignedAgent: agent });

        const towers = await Tower.find({ area: { $in: areas } }).populate("sections");

        const sectionIds = [];

        towers.forEach(tower => sectionIds.push(...tower.sections));

        const page = req._page;

        const subscribersNotPayed = await getSubscribersWithUnpaidStatus({ section: { $in: sectionIds } })
        const paginated = arrayPaginate(subscribersNotPayed, page);

        res.status(200).json(responseService.collection(req, true, "Get All My Not Paid Subscribers Successfully", paginated))
    })

    getAllTowers = asyncHanlder(async (req, res) => {
        const page = req._page;

        const area = await Area.findOne({ assignedAgent: req.user._id });

        const towers = await Tower.paginate({ page }).find({ area }).select("-__v").populate("area sections").execPaginate();

        res.status(200).json(responseService.collection(req,
            true,
            "Get My Towers Successfully",
            towers
        ))
    });

    getAllPlans = adminController.getAllPlans

    getPayments = asyncHanlder(async (req, res) => {
        const payments = await AgentSettlement
            .findOne({ agent: req.user._id, paymentReceived: false })
            .populate({
                path: "payments",
                populate: {
                    path: "subscriber"
                }
            });

        res.status(200).json(responseService.collection(req,
            true,
            "Get My Payments Successfully",
            payments
        ))
    })

    /* getSummary = asyncHanlder(async (req, res) => {
        const agent = req.user._id;

        res.status(200).json(responseService.collection(req,
            true,
            "Get Agent Summary Successfully",
            summary
        ))
    }) */
}

module.exports = new AgentController();