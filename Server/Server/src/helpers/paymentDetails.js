const Subscriber = require('../models/Subscriber');
const Payment = require('../models/Payment');
const AgentSettlement = require('../models/AgentSettlement');
const Agent = require('../models/Agent');
const System = require('../models/System');

class SimpleStatisticsHelper {
    
    // Date helper methods
    static getStartOfWeek(date = new Date()) {
        // Option 1: Week starts on Sunday
        const d = new Date(date);
        d.setDate(d.getDate() - d.getDay());
        d.setHours(0, 0, 0, 0);
        return d;
        
        // Option 2: Week starts on Monday (if you prefer)
        // const d = new Date(date);
        // const day = d.getDay();
        // const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        // d.setDate(diff);
        // d.setHours(0, 0, 0, 0);
        // return d;
    }
    
    static getStartOfMonth(date = new Date()) {
        const d = new Date(date);
        d.setDate(1);
        d.setHours(0, 0, 0, 0);
        return d;
    }
    
    static getStartOfYear(date = new Date()) {
        const d = new Date(date);
        d.setMonth(0, 1);
        d.setHours(0, 0, 0, 0);
        return d;
    }

    // Simple payment statistics without aggregation
    static async getPaymentStatistics() {
        const now = new Date();
        const startOfWeek = this.getStartOfWeek(now);
        const startOfMonth = this.getStartOfMonth(now);
        const startOfYear = this.getStartOfYear(now);
        
        const { exchangeRate } = await System.getSettings();

        // Get all payments for different periods
        const [paymentsThisWeek, paymentsThisMonth, paymentsThisYear, allPayments] = await Promise.all([
            Payment.find({ createdAt: { $gte: startOfWeek } }).sort({ createdAt: -1 }),
            Payment.find({ createdAt: { $gte: startOfMonth } }).sort({ createdAt: -1 }),
            Payment.find({ createdAt: { $gte: startOfYear } }).sort({ createdAt: -1 }),
            Payment.find({}).sort({ createdAt: -1 }) // All payments
        ]);

        // Calculate statistics manually
        const calculateStats = (payments) => {
            return {
                count: payments.length,
                totalAmountUSD: payments.reduce((sum, p) => sum + p.amountUSD, 0),
                totalAmountLocal: 0 // Will be calculated after
            };
        };

        const weekStats = calculateStats(paymentsThisWeek);
        const monthStats = calculateStats(paymentsThisMonth);
        const yearStats = calculateStats(paymentsThisYear);
        const allStats = calculateStats(allPayments);

        // Apply exchange rate
        weekStats.totalAmountLocal = weekStats.totalAmountUSD * exchangeRate;
        monthStats.totalAmountLocal = monthStats.totalAmountUSD * exchangeRate;
        yearStats.totalAmountLocal = yearStats.totalAmountUSD * exchangeRate;
        allStats.totalAmountLocal = allStats.totalAmountUSD * exchangeRate;

        // Get overdue subscribers
        const overdueSubscribers = await this.getOverdueSubscribersCount();

        return {
            thisWeek: weekStats,
            thisMonth: monthStats,
            thisYear: yearStats,
            allTime: allStats,
            overdueSubscribers
        };
    }

    // Simple commission statistics
    static async getCommissionStatistics() {
        const now = new Date();
        const startOfMonth = this.getStartOfMonth(now);
        const startOfYear = this.getStartOfYear(now);
        
        const { exchangeRate } = await System.getSettings();

        // Get settlements for different periods
        const [settlementsThisMonth, settlementsThisYear, allSettlements] = await Promise.all([
            AgentSettlement.find({ createdAt: { $gte: startOfMonth } }).sort({ createdAt: -1 }),
            AgentSettlement.find({ createdAt: { $gte: startOfYear } }).sort({ createdAt: -1 }),
            AgentSettlement.find({}).sort({ createdAt: -1 })
        ]);

        const calculateSettlementStats = (settlements) => {
            return {
                count: settlements.length,
                totalCommission: settlements.reduce((sum, s) => sum + s.commissionAmount, 0),
                totalCollected: settlements.reduce((sum, s) => sum + s.totalCollected, 0),
                netToCompany: settlements.reduce((sum, s) => sum + s.netToCompany, 0),
                totalCommissionLocal: 0,
                totalCollectedLocal: 0,
                netToCompanyLocal: 0
            };
        };

        const monthSettlements = calculateSettlementStats(settlementsThisMonth);
        const yearSettlements = calculateSettlementStats(settlementsThisYear);
        const allSettlementsStats = calculateSettlementStats(allSettlements);

        // Apply exchange rate
        const applyExchangeRate = (stats) => {
            stats.totalCommissionLocal = stats.totalCommission * exchangeRate;
            stats.totalCollectedLocal = stats.totalCollected * exchangeRate;
            stats.netToCompanyLocal = stats.netToCompany * exchangeRate;
            return stats;
        };

        // Get agent balance stats
        const activeAgents = await Agent.find({ status: "active" }).sort({ createdAt: -1 });
        const agentBalanceStats = {
            totalCurrentBalance: activeAgents.reduce((sum, a) => sum + a.currentBalance, 0),
            totalCollected: activeAgents.reduce((sum, a) => sum + a.totalCollected, 0),
            averageCommissionRate: activeAgents.length > 0 
                ? activeAgents.reduce((sum, a) => sum + a.commissionRate, 0) / activeAgents.length 
                : 0,
            totalCurrentBalanceLocal: 0
        };
        agentBalanceStats.totalCurrentBalanceLocal = agentBalanceStats.totalCurrentBalance * exchangeRate;

        return {
            thisMonth: applyExchangeRate(monthSettlements),
            thisYear: applyExchangeRate(yearSettlements),
            allTime: applyExchangeRate(allSettlementsStats),
            agentBalances: agentBalanceStats
        };
    }

    // Simple summary statistics
    static async getSummaryStatistics() {
        const [activeSubscribers, paymentStats, commissionStats] = await Promise.all([
            Subscriber.countDocuments({ status: 'active' }),
            this.getPaymentStatistics(),
            this.getCommissionStatistics()
        ]);

        const { exchangeRate } = await System.getSettings();
        const monthlyRevenueUSD = paymentStats.thisMonth.totalAmountUSD;
        const agentCommissionDue = commissionStats.agentBalances.totalCurrentBalance;

        return {
            overdueSubscribers: paymentStats.overdueSubscribers,
            overduePercentage: activeSubscribers > 0 
                ? ((paymentStats.overdueSubscribers / activeSubscribers) * 100).toFixed(2) + '%'
                : '0%',
            monthlyRevenueUSD,
            monthlyRevenueLocal: monthlyRevenueUSD * exchangeRate,
            agentCommissionDue,
            agentCommissionDueLocal: agentCommissionDue * exchangeRate,
            companyNetRevenue: monthlyRevenueUSD - agentCommissionDue,
            companyNetRevenueLocal: (monthlyRevenueUSD - agentCommissionDue) * exchangeRate
        };
    }

    // Overdue subscribers count
    static async getOverdueSubscribersCount() {
        const currentDate = new Date();
        
        const overdueSubscribers = await Subscriber.find({
            status: 'active',
            $and: [
                { nextPaymentDate: { $lt: currentDate } },
            ]
        }).sort({ createdAt: -1 });
        
        return overdueSubscribers.length;
    }

    // Simple payment trends (without aggregation)
    static async getPaymentTrends(months = 6) {
        const startDate = new Date();
        startDate.setMonth(startDate.getMonth() - months);
        
        const payments = await Payment.find({
            createdAt: { $gte: startDate }
        }).sort({ createdAt: -1 });

        // Group payments by month manually
        const trends = {};
        payments.forEach(payment => {
            const date = new Date(payment.createdAt);
            const year = date.getFullYear();
            const month = date.getMonth() + 1;
            const key = `${year}-${month.toString().padStart(2, '0')}`;
            
            if (!trends[key]) {
                trends[key] = {
                    period: key,
                    count: 0,
                    totalAmountUSD: 0,
                    totalPaidMonths: 0
                };
            }
            
            trends[key].count += 1;
            trends[key].totalAmountUSD += payment.amountUSD;
            trends[key].totalPaidMonths += payment.paidMonths;
        });

        // Convert to array and sort
        return Object.values(trends).sort((a, b) => a.period.localeCompare(b.period));
    }

    // Simple top agents (without aggregation)
    static async getTopAgents(limit = 5) {
        const startOfYear = this.getStartOfYear();
        
        const payments = await Payment.find({
            createdAt: { $gte: startOfYear }
        }).populate('agent', 'name');

        // Group by agent manually
        const agentTotals = {};
        payments.forEach(payment => {
            if (!payment.agent) return;
            
            const agentId = payment.agent._id.toString();
            if (!agentTotals[agentId]) {
                agentTotals[agentId] = {
                    agentId: payment.agent._id,
                    agentName: payment.agent.name,
                    totalAmountUSD: 0,
                    paymentCount: 0
                };
            }
            
            agentTotals[agentId].totalAmountUSD += payment.amountUSD;
            agentTotals[agentId].paymentCount += 1;
        });

        // Convert to array, sort, and limit
        return Object.values(agentTotals)
            .sort((a, b) => b.totalAmountUSD - a.totalAmountUSD)
            .slice(0, limit);
    }

    // All-in-one statistics
    static async getCompleteStatistics() {
        const [paymentStats, commissionStats, summaryStats] = await Promise.all([
            this.getPaymentStatistics(),
            this.getCommissionStatistics(),
            this.getSummaryStatistics()
        ]);

        return {
            paymentStatistics: paymentStats,
            commissionStatistics: commissionStats,
            summary: summaryStats
        };
    }
}

module.exports = SimpleStatisticsHelper;