const Agent = require("../models/Agent");
const AgentSettlement = require("../models/AgentSettlement");
const Subscriber = require("../models/Subscriber");
const { logger } = require("../utils/logger");

const handlePaymentSettlement = async (agentId, payment, session = null, subscriberId, paidMonths) => {
    try {
        // Validate payment exists
        if (!payment || !payment._id) {
            throw new Error("Invalid payment object provided");
        }

        // Find an active (unreceived) settlement for the agent
        const activeSettlement = await AgentSettlement.findOne({
            agent: agentId,
            paymentReceived: false
        }).session(session);
        
        const agent = await Agent.findById(agentId).populate("assignedAreas").session(session);

        if(!agent) throw new Error("This Agent Not Found");

        const commission = agent.commissionRate * Math.pow(10, -2);
        const amount = payment.amountUSD;

        if (activeSettlement) {
            // Add payment to existing settlement
            activeSettlement.payments.push(payment._id);
            const total = activeSettlement.totalCollected + amount;
            activeSettlement.totalCollected = total;
            
            const commissionAmount = total * commission;
            activeSettlement.commissionAmount = commissionAmount;
            activeSettlement.netToCompany = total - commissionAmount;

            await activeSettlement.save({ session });
        } else {
            // Create a new settlement for the agent
            await AgentSettlement.create([{
                agent: agentId,
                periodStart: new Date(),
                payments: [payment._id],
                totalCollected: amount,
                commissionAmount: commission * amount,
                netToCompany: amount - (commission * amount),
                paymentReceived: false
            }], { session });
        }

        await Agent.findByIdAndUpdate(
            agentId,
            { $inc: { 
                currentBalance: payment.amountUSD,
                totalCollected: payment.amountUSD 
            }},
            { session }
        );

        const subscriber = await Subscriber.findById(subscriberId).session(session);

        if(!subscriber) throw new Error("Subscriber Not Found");

        subscriber.prepaidMonths = paidMonths;
        await subscriber.save({ session });
    } catch (error) {
        // Log the error but don't fail the payment
        logger.error("Settlement error:", error);
        throw new Error(`Error handling settlement for payment: ${payment?._id || 'unknown'}`);
    }
};

module.exports = handlePaymentSettlement