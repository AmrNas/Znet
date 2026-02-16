const AgentStatisticsHelper = require("../helpers/PaymentDetailsToAgent");
const Agent = require("../models/Agent");
const AgentSettlement = require("../models/AgentSettlement");
const Payment = require("../models/Payment");
const asyncHanlder = require("../utils/asyncHandler");
const DateRangeHandler = require("../utils/dateRangeHandler");
const responseService = require("../utils/responseService");
const adminController = require("./admin.controller");

class AccountantController {
    getPayments = asyncHanlder(async (req, res) => {
        // Use DateRangeHelper for consistent date handling
        const dateRange = DateRangeHandler.parseDateRange(req.query);
        
        // Simple: Get payments in date range with agent details
        const payments = await Payment.find({
            createdAt: {
                $gte: dateRange.start,
                $lte: dateRange.end
            }
        })
        .populate('agent', 'name phone commissionRate')
        .populate('subscriber', 'name phone')
        .sort({ createdAt: -1 })
        .lean();

        // Group by agent
        const groupedByAgent = {};
        payments.forEach(payment => {
            const agentId = payment.agent._id.toString();
            if (!groupedByAgent[agentId]) {
                groupedByAgent[agentId] = {
                    agent: payment.agent,
                    payments: [],
                    totalUSD: 0,
                    totalLocal: 0
                };
            }
            groupedByAgent[agentId].payments.push(payment);
            groupedByAgent[agentId].totalUSD += payment.amountUSD;
            groupedByAgent[agentId].totalLocal += payment.amountUSD * payment.exchangeRate;
        });

        // Calculate totals
        const totals = {
            totalUSD: payments.reduce((sum, p) => sum + p.amountUSD, 0),
            totalLocal: payments.reduce((sum, p) => sum + (p.amountUSD * p.exchangeRate), 0),
            count: payments.length
        };

        res.status(200).json(responseService.collection(req, true, "Get All Payments Successfully", 
            {
                dateRange: {
                    start: dateRange.startISO,
                    end: dateRange.endISO
                },
                totals,
                paymentsByAgent: Object.values(groupedByAgent),
                allPayments: payments
            },
        ));
    })

    getAgentsWithPayments = adminController.getAllSettlements;

    getAgentById = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const agent = await Agent.findById(id);

        if(!agent) return next(responseService.error(404, "This Agent Does not Exist", "NOT_FOUND"))

        const result = await AgentStatisticsHelper.getAgentPaymentSummary(id, req.query);

        res.status(200).json(responseService.collection(req, true, "Get Agent Successfully", result));
    })

    markPayment = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const agent = await Agent.findById(id);

        if(!agent) return next(responseService.error(404, "This Agent Does Not Found", "NOT_FOUND"));

        const agentSettlement = await AgentSettlement.findOneAndUpdate({ agent: id, marked: false, paymentReceived: false }, { marked: true }, { new: true })
            .select("-__v -payments").populate("agent", "name phone");

        res.status(200).json(responseService.collection(req, true, "Updated Agent Settlment Recieved Field Successfully", agentSettlement))
    })

    getSummary = adminController.getAllStatistics;
}

module.exports = new AccountantController();