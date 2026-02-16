// utils/AgentStatisticsHelper.js
const DateRangeHelper = require('../utils/dateRangeHandler');
const Payment = require('../models/Payment');
const Agent = require('../models/Agent');
const Subscriber = require('../models/Subscriber');
const Tower = require('../models/Tower');

class AgentStatisticsHelper {
    /**
     * Get agents with payments in date range
     */
    static async getAgentsWithPayments(query = {}) {
        const dateFilter = DateRangeHelper.getMongoFilter(query);
        
        // Get payments in range grouped by agent
        const paymentsByAgent = await Payment.aggregate([
            { $match: dateFilter },
            {
                $group: {
                    _id: '$agent',
                    totalAmountUSD: { $sum: '$amountUSD' },
                    totalLocal: { $sum: { $multiply: ['$amountUSD', '$exchangeRate'] } },
                    count: { $sum: 1 },
                    payments: { 
                        $push: {
                            _id: '$_id',
                            subscriber: '$subscriber',
                            amountUSD: '$amountUSD',
                            exchangeRate: '$exchangeRate',
                            paidMonths: '$paidMonths',
                            settled: '$settled',
                            createdAt: '$createdAt'
                        }
                    }
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'agentInfo'
                }
            },
            { $unwind: '$agentInfo' },
            {
                $project: {
                    agentId: '$_id',
                    agentName: '$agentInfo.name',
                    agentPhone: '$agentInfo.phone',
                    commissionRate: '$agentInfo.commissionRate',
                    currentBalance: '$agentInfo.currentBalance',
                    totalCollected: '$agentInfo.totalCollected',
                    totalAmountUSD: 1,
                    totalLocal: 1,
                    paymentCount: '$count',
                    payments: 1
                }
            },
            { $sort: { totalAmountUSD: -1 } }
        ]);

        return paymentsByAgent;
    }

    /**
     * Get agent's unpaid subscribers
     */
    static async getAgentUnpaidSubscribers(agentId, query = {}) {
        // Get agent's assigned areas
        const agent = await Agent.findById(agentId).select('assignedAreas');
        if (!agent) return [];

        // Get subscribers in agent's areas who haven't paid in date range
        const dateRange = DateRangeHelper.parseDateRange(query);
        
        // Get paid subscriber IDs in date range
        const paidSubscribers = await Payment.find({
            agent: agentId,
            createdAt: { $gte: dateRange.start, $lte: dateRange.end }
        }).select('subscriber').lean();

        const paidSubscriberIds = paidSubscribers.map(p => p.subscriber.toString());

        // Get all sections in agent's areas
        const towers = await Tower.find({ 
            area: { $in: agent.assignedAreas } 
        }).select('sections').populate('sections', '_id');

        const sectionIds = towers.reduce((acc, tower) => {
            return [...acc, ...tower.sections.map(s => s._id)];
        }, []);

        // Get subscribers who didn't pay
        const unpaidSubscribers = await Subscriber.find({
            section: { $in: sectionIds },
            status: 'active',
            _id: { $nin: paidSubscriberIds }
        })
        .select('name phone section plan paymentDate nextPaymentDate status')
        .populate('plan', 'name price')
        .populate({
            path: 'section',
            select: 'name tower',
            populate: {
                path: 'tower',
                select: 'name area',
                populate: {
                    path: 'area',
                    select: 'name'
                }
            }
        })
        .lean();

        return unpaidSubscribers;
    }

    /**
     * Get agent's settled payments
     */
    static async getAgentSettledPayments(agentId, query = {}) {
        const dateFilter = DateRangeHelper.getMongoFilter(query);
        
        return await Payment.find({
            agent: agentId,
            settled: true,
            ...dateFilter
        })
        .populate('subscriber', 'name phone')
        .sort({ createdAt: -1 })
        .lean();
    }

    /**
     * Get agent's unsettled payments
     */
    static async getAgentUnsettledPayments(agentId, query = {}) {
        const dateFilter = DateRangeHelper.getMongoFilter(query);
        
        return await Payment.find({
            agent: agentId,
            settled: false,
            ...dateFilter
        })
        .populate('subscriber', 'name phone')
        .sort({ createdAt: -1 })
        .lean();
    }

    /**
     * Get complete agent payment summary
     */
    static async getAgentPaymentSummary(agentId, query = {}) {
        const dateRange = DateRangeHelper.parseDateRange(query);
        
        const [payments, unpaidSubscribers, settledPayments, unsettledPayments] = await Promise.all([
            Payment.find({
                agent: agentId,
                createdAt: { $gte: dateRange.start, $lte: dateRange.end }
            }),
            this.getAgentUnpaidSubscribers(agentId, query),
            this.getAgentSettledPayments(agentId, query),
            this.getAgentUnsettledPayments(agentId, query)
        ]);

        const totalAmountUSD = payments.reduce((sum, p) => sum + p.amountUSD, 0);
        const totalLocal = payments.reduce((sum, p) => sum + (p.amountUSD * p.exchangeRate), 0);

        return {
            agentId,
            dateRange: {
                start: dateRange.startISO,
                end: dateRange.endISO
            },
            summary: {
                totalPayments: payments.length,
                totalAmountUSD,
                totalAmountLocal: totalLocal,
                unpaidSubscribers: unpaidSubscribers.length,
                settledPayments: settledPayments.length,
                unsettledPayments: unsettledPayments.length
            },
            payments,
            unpaidSubscribers,
            settledPayments,
            unsettledPayments
        };
    }

    /**
     * Get all agents with payment summaries
     */
    static async getAllAgentsPaymentSummary(query = {}) {
        const dateRange = DateRangeHelper.parseDateRange(query);
        const { page = 1, limit = 15 } = query;
        const skip = (page - 1) * limit;

        // Get active agents with pagination
        const agents = await Agent.find({ 
            role: 'agent', 
            status: 'active' 
        })
        .select('name phone commissionRate currentBalance totalCollected assignedAreas')
        .populate('assignedAreas', 'name day')
        .skip(skip)
        .limit(limit)
        .lean();

        // Get payment stats for each agent
        const agentsWithPayments = await Promise.all(
            agents.map(async (agent) => {
                const payments = await Payment.find({
                    agent: agent._id,
                    createdAt: { $gte: dateRange.start, $lte: dateRange.end }
                }).lean();

                const unpaidSubscribers = await this.getAgentUnpaidSubscribers(agent._id, query);

                const totalAmountUSD = payments.reduce((sum, p) => sum + p.amountUSD, 0);
                const commissionAmount = (totalAmountUSD * (agent.commissionRate || 10)) / 100;
                const netToCompany = totalAmountUSD - commissionAmount;

                return {
                    agent: {
                        _id: agent._id,
                        name: agent.name,
                        phone: agent.phone,
                        commissionRate: agent.commissionRate,
                        currentBalance: agent.currentBalance,
                        totalCollected: agent.totalCollected,
                        assignedAreas: agent.assignedAreas
                    },
                    summary: {
                        totalPayments: payments.length,
                        totalAmountUSD,
                        commissionAmount,
                        netToCompany,
                        unpaidSubscribers: unpaidSubscribers.length
                    },
                    payments: payments.slice(0, 5), // Just show last 5 payments
                    unpaidSubscribers: unpaidSubscribers.slice(0, 5) // Just show 5 unpaid
                };
            })
        );

        const totalAgents = await Agent.countDocuments({ role: 'agent', status: 'active' });

        return {
            agents: agentsWithPayments,
            dateRange: {
                start: dateRange.startISO,
                end: dateRange.endISO,
                readable: DateRangeHelper.getReadableRange(query)
            },
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: totalAgents,
                pages: Math.ceil(totalAgents / limit)
            }
        };
    }
}

module.exports = AgentStatisticsHelper;