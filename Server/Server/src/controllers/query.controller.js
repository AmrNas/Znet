const asyncHandler = require('../utils/asyncHandler');
const Subscriber = require('../models/Subscriber');
const FreeSubscriber = require('../models/FreeSubscriber');
const Section = require('../models/Section');
const Tower = require('../models/Tower');
const Area = require('../models/Area');
const User = require('../models/User');
const Agent = require('../models/Agent');
const AgentSettlement = require('../models/AgentSettlement');
const Payment = require('../models/Payment');
const Plan = require('../models/Plan');
const Setting = require('../models/System');
const responseService = require('../utils/responseService');

class QueryController {
    
    // Search API
    static search = asyncHandler(async (req, res, next) => {
        const { entity } = req.params;
        const { filters = {}, options = {} } = req.body;
        const page = parseInt(options.page) || 1;
        const limit = parseInt(options.limit) || 20;
        
        let result;
        
        switch(entity.toLowerCase()) {
            case 'subscribers':
                result = await this.searchSubscribers(filters, page, limit);
                break;
            case 'free-subscribers':
                result = await this.searchFreeSubscribers(filters, page, limit);
                break;
            case 'unpaid-subscribers':
                result = await this.searchUnpaidSubscribers(filters, page, limit);
                break;
            case 'sections':
                result = await this.searchSections(filters, page, limit);
                break;
            case 'towers':
                result = await this.searchTowers(filters, page, limit);
                break;
            case 'areas':
                result = await this.searchAreas(filters, page, limit);
                break;
            case 'users':
                result = await this.searchUsers(filters, page, limit);
                break;
            case 'agent-settlements':
                result = await this.searchAgentSettlements(filters, page, limit);
                break;
            case 'payments':
                result = await this.searchPayments(filters, page, limit);
                break;
            case 'agents':
                result = await this.searchAgents(filters, page, limit);
                break;
            default:
                return next(responseService.error(400, "Invalid entity type"))
        }
        
        res.status(200).json(responseService.collection(req, true, "Get Items Successfully", { entity, ...result }));
    });
    
    // Sort API
    static sort = asyncHandler(async (req, res, next) => {
        const { entity } = req.params;
        const { sortBy, order = 'asc', options = {} } = req.body;
        const page = parseInt(options.page) || 1;
        const limit = parseInt(options.limit) || 20;
        
        let result;
        
        switch(entity.toLowerCase()) {
            case 'subscribers':
                result = await this.sortSubscribers(sortBy, order, page, limit);
                break;
            case 'free-subscribers':
                result = await this.sortFreeSubscribers(sortBy, order, page, limit);
                break;
            case 'sections':
                result = await this.sortSections(sortBy, order, page, limit);
                break;
            case 'towers':
                result = await this.sortTowers(sortBy, order, page, limit);
                break;
            case 'users':
                result = await this.sortUsers(sortBy, order, page, limit);
                break;
            case 'areas':
                result = await this.sortAreas(sortBy, order, page, limit);
                break;
            case 'agent-settlements':
                result = await this.sortAgentSettlements(sortBy, order, page, limit);
                break;
            case 'agents':
                result = await this.sortAgents(sortBy, order, page, limit);
                break;
            case 'payments':
                result = await this.sortPayments(sortBy, order, page, limit);
                break;
            default:
                return next(responseService.error(400, "Invalid entity type"))
        }

        res.status(200).json(responseService.collection(req, true, "Get Items Successfully", { entity,
            sortBy,
            order,
            ...result }));
    });
    
    // Mixed search and sort API
    static query = asyncHandler(async (req, res, next) => {
        const { entity } = req.params;
        const { filters = {}, sort = {}, options = {} } = req.body;
        const page = parseInt(options.page) || 1;
        const limit = parseInt(options.limit) || 20;
        const { field: sortBy, order = 'asc' } = sort;
        
        let result;
        
        switch(entity.toLowerCase()) {
            case 'subscribers':
                result = await this.querySubscribers(filters, sortBy, order, page, limit);
                break;
            case 'free-subscribers':
                result = await this.queryFreeSubscribers(filters, sortBy, order, page, limit);
                break;
            case 'unpaid-subscribers':
                result = await this.queryUnpaidSubscribers(filters, sortBy, order, page, limit);
                break;
            case 'sections':
                result = await this.querySections(filters, sortBy, order, page, limit);
                break;
            case 'towers':
                result = await this.queryTowers(filters, sortBy, order, page, limit);
                break;
            case 'areas':
                result = await this.queryAreas(filters, sortBy, order, page, limit);
                break;
            case 'users':
                result = await this.queryUsers(filters, sortBy, order, page, limit);
                break;
            case 'agent-settlements':
                result = await this.queryAgentSettlements(filters, sortBy, order, page, limit);
                break;
            case 'payments':
                result = await this.queryPayments(filters, sortBy, order, page, limit);
                break;
            case 'agents':
                result = await this.queryAgents(filters, sortBy, order, page, limit);
                break;
            default:
                return next(responseService.error(400, "Invalid entity type"))
        }

        res.status(200).json(responseService.collection(req, true, "Get Items Successfully", { entity,
            sortBy: sortBy || 'none',
            order,
            ...result }));
    });
    
    // System summary API
    static getSystemSummary = asyncHandler(async (req, res) => {
        const summary = await this.calculateSystemSummary();
        
        res.status(200).json(responseService.collection(req, true, "Get Items Successfully", summary));
    });
    
    // ============= SEARCH METHODS =============
    
    static async searchSubscribers(filters, page, limit) {
        let query = Subscriber.find();
        
        // Apply filters
        if (filters.name) {
            query = query.where('name').regex(new RegExp(filters.name, 'i'));
        }
        if (filters.phone) {
            query = query.where('phone').regex(new RegExp(filters.phone, 'i'));
        }
        if (filters.status) {
            query = query.where('status', filters.status);
        }
        if (filters.ipAddress) {
            query = query.where('ipAddress').regex(new RegExp(filters.ipAddress, 'i'));
        }
        if (filters.router) {
            query = query.where('router').regex(new RegExp(filters.router, 'i'));
        }
        if (filters.plan) {
            query = query.where('plan', filters.plan);
        }
        if (filters.section) {
            query = query.where('section', filters.section);
        }
        if (filters.area) {
            // Need to join with section and tower
            const sections = await Section.find()
                .populate({
                    path: 'tower',
                    match: { area: filters.area }
                });
            const sectionIds = sections.filter(s => s.tower).map(s => s._id);
            query = query.where('section').in(sectionIds);
        }
        
        const total = await Subscriber.countDocuments(query.getFilter());
        const data = await query
            .populate('section plan')
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async searchFreeSubscribers(filters, page, limit) {
        let query = FreeSubscriber.find();
        
        // Apply filters (similar to subscribers)
        if (filters.name) {
            query = query.where('name').regex(new RegExp(filters.name, 'i'));
        }
        if (filters.phone) {
            query = query.where('phone').regex(new RegExp(filters.phone, 'i'));
        }
        if (filters.status) {
            query = query.where('status', filters.status);
        }
        if (filters.ipAddress) {
            query = query.where('ipAddress').regex(new RegExp(filters.ipAddress, 'i'));
        }
        if (filters.router) {
            query = query.where('router').regex(new RegExp(filters.router, 'i'));
        }
        if (filters.plan) {
            query = query.where('plan', filters.plan);
        }
        if (filters.section) {
            query = query.where('section', filters.section);
        }
        if (filters.area) {
            const sections = await Section.find()
                .populate({
                    path: 'tower',
                    match: { area: filters.area }
                });
            const sectionIds = sections.filter(s => s.tower).map(s => s._id);
            query = query.where('section').in(sectionIds);
        }
        
        const total = await FreeSubscriber.countDocuments(query.getFilter());
        const data = await query
            .populate('section plan')
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async searchUnpaidSubscribers(filters, page, limit) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        // Start with all active subscribers whose next payment date has passed
        let query = Subscriber.find({
            status: 'active',
            nextPaymentDate: { $lt: today }
        });
        
        // Apply additional filters
        if (filters.area) {
            const sections = await Section.find()
                .populate({
                    path: 'tower',
                    match: { area: filters.area }
                });
            const sectionIds = sections.filter(s => s.tower).map(s => s._id);
            query = query.where('section').in(sectionIds);
        }
        if (filters.section) {
            query = query.where('section', filters.section);
        }
        if (filters.agent) {
            // Find areas assigned to this agent
            const areas = await Area.find({ assignedAgent: filters.agent });
            const areaIds = areas.map(a => a._id);
            
            // Find towers in these areas
            const towers = await Tower.find({ area: { $in: areaIds } });
            const towerIds = towers.map(t => t._id);
            
            // Find sections in these towers
            const sections = await Section.find({ tower: { $in: towerIds } });
            const sectionIds = sections.map(s => s._id);
            
            query = query.where('section').in(sectionIds);
        }
        if (filters.tower) {
            const sections = await Section.find({ tower: filters.tower });
            const sectionIds = sections.map(s => s._id);
            query = query.where('section').in(sectionIds);
        }
        
        const total = await Subscriber.countDocuments(query.getFilter());
        const data = await query
            .populate({
                path: 'section',
                populate: {
                    path: 'tower',
                    populate: {
                        path: 'area',
                        populate: {
                            path: 'assignedAgent'
                        }
                    }
                }
            })
            .populate('plan')
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async searchSections(filters, page, limit) {
        let query = Section.find();
        
        // Apply filters
        if (filters.area) {
            const towers = await Tower.find({ area: filters.area });
            const towerIds = towers.map(t => t._id);
            query = query.where('tower').in(towerIds);
        }
        if (filters.tower) {
            query = query.where('tower', filters.tower);
        }
        if (filters.agent) {
            // Find areas assigned to this agent
            const areas = await Area.find({ assignedAgent: filters.agent });
            const areaIds = areas.map(a => a._id);
            
            // Find towers in these areas
            const towers = await Tower.find({ area: { $in: areaIds } });
            const towerIds = towers.map(t => t._id);
            
            query = query.where('tower').in(towerIds);
        }
        
        const total = await Section.countDocuments(query.getFilter());
        const data = await query
            .populate({
                path: 'tower',
                populate: {
                    path: 'area',
                    populate: {
                        path: 'assignedAgent'
                    }
                }
            })
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        // Calculate current users for each section
        for (let section of data) {
            const currentUsers = await Subscriber.countDocuments({ 
                section: section._id,
                status: 'active'
            });
            section.currentUsers = currentUsers;
            section.availableCapacity = section.capacity - currentUsers;
        }
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async searchTowers(filters, page, limit) {
        let query = Tower.find();
        
        // Apply filters
        if (filters.area) {
            query = query.where('area', filters.area);
        }
        if (filters.agent) {
            // Find areas assigned to this agent
            const areas = await Area.find({ assignedAgent: filters.agent });
            const areaIds = areas.map(a => a._id);
            query = query.where('area').in(areaIds);
        }
        
        const total = await Tower.countDocuments(query.getFilter());
        const data = await query
            .populate('area')
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        // Calculate current users for each tower
        for (let tower of data) {
            const sections = await Section.find({ tower: tower._id });
            const sectionIds = sections.map(s => s._id);
            
            const currentUsers = await Subscriber.countDocuments({ 
                section: { $in: sectionIds },
                status: 'active'
            });
            tower.currentUsers = currentUsers;
            tower.availableCapacity = tower.capacity - currentUsers;
            tower.sectionsCount = sections.length;
        }
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async searchAreas(filters, page, limit) {
        let query = Area.find();
        
        // Apply filters
        if (filters.assignedAgent) {
            query = query.where('assignedAgent', filters.assignedAgent);
        }
        
        const total = await Area.countDocuments(query.getFilter());
        const data = await query
            .populate('assignedAgent')
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        // Calculate counts for each area
        for (let area of data) {
            const towers = await Tower.find({ area: area._id }).populate("sections");
            area.towersCount = towers.length;
            
            const subscribersCount = towers
                .map(t => t.sections ? t.sections.length : 0)
                .reduce((a, b) => a + b, 0);
            area.subscribersCount = subscribersCount;
        }
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async searchUsers(filters, page, limit) {
        let query = User.find();
        
        // Apply filters
        if (filters.name) {
            query = query.where('name').regex(new RegExp(filters.name, 'i'));
        }
        if (filters.phone) {
            query = query.where('phone').regex(new RegExp(filters.phone, 'i'));
        }
        if (filters.role) {
            query = query.where('role', filters.role);
        }
        
        const total = await User.countDocuments(query.getFilter());
        const data = await query
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async searchAgentSettlements(filters, page, limit) {
        let query = AgentSettlement.find();
        
        // Apply filters
        if (filters.agent) {
            query = query.where('agent', filters.agent);
        }
        if (filters.paymentReceived !== undefined) {
            query = query.where('paymentReceived', filters.paymentReceived);
        }
        
        const total = await AgentSettlement.countDocuments(query.getFilter());
        const data = await query
            .populate('agent payments')
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async searchPayments(filters, page, limit) {
        let query = Payment.find();
        
        // Apply filters
        if (filters.subscriber) {
            query = query.where('subscriber', filters.subscriber);
        }
        if (filters.agent) {
            query = query.where('agent', filters.agent);
        }
        if (filters.settled !== undefined) {
            query = query.where('settled', filters.settled);
        }
        if (filters.updatedPlan !== undefined) {
            query = query.where('updatedPlan', filters.updatedPlan);
        }
        
        const total = await Payment.countDocuments(query.getFilter());
        const data = await query
            .populate('subscriber agent')
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async searchAgents(filters, page, limit) {
        let query = Agent.find();
        
        // Apply filters (agents are a discriminator of User)
        if (filters.name) {
            query = query.where('name').regex(new RegExp(filters.name, 'i'));
        }
        if (filters.phone) {
            query = query.where('phone').regex(new RegExp(filters.phone, 'i'));
        }
        if (filters.status) {
            query = query.where('status', filters.status);
        }
        
        const total = await Agent.countDocuments(query.getFilter());
        const data = await query
            .populate('assignedAreas')
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    // ============= SORT METHODS =============
    
    static async sortSubscribers(sortBy, order, page, limit) {
        const sortOrder = order === 'desc' ? -1 : 1;
        let sortField = sortBy;
        
        // Validate sort field
        const allowedFields = ['name'];
        if (!allowedFields.includes(sortBy)) {
            sortField = 'name'; // default
        }
        
        const total = await Subscriber.countDocuments();
        const data = await Subscriber.find()
            .populate('section plan')
            .sort({ [sortField]: sortOrder })
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async sortFreeSubscribers(sortBy, order, page, limit) {
        const sortOrder = order === 'desc' ? -1 : 1;
        let sortField = sortBy;
        
        const allowedFields = ['name'];
        if (!allowedFields.includes(sortBy)) {
            sortField = 'name';
        }
        
        const total = await FreeSubscriber.countDocuments();
        const data = await FreeSubscriber.find()
            .populate('section plan')
            .sort({ [sortField]: sortOrder })
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async sortSections(sortBy, order, page, limit) {
        const sortOrder = order === 'desc' ? -1 : 1;
        let sortField = sortBy;
        
        const allowedFields = ['capacity', 'name'];
        if (!allowedFields.includes(sortBy)) {
            sortField = 'capacity';
        }
        
        const total = await Section.countDocuments();
        const data = await Section.find()
            .populate('tower')
            .sort({ [sortField]: sortOrder })
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        // Calculate current users for each section
        for (let section of data) {
            const currentUsers = await Subscriber.countDocuments({ 
                section: section._id,
                status: 'active'
            });
            section.currentUsers = currentUsers;
            section.availableCapacity = section.capacity - currentUsers;
        }
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async sortTowers(sortBy, order, page, limit) {
        const sortOrder = order === 'desc' ? -1 : 1;
        let sortField = sortBy;
        
        const allowedFields = ['capacity', 'name'];
        if (!allowedFields.includes(sortBy)) {
            sortField = 'capacity';
        }
        
        const total = await Tower.countDocuments();
        const data = await Tower.find()
            .populate('area')
            .sort({ [sortField]: sortOrder })
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        // Calculate current users for each tower
        for (let tower of data) {
            const sections = await Section.find({ tower: tower._id });
            const sectionIds = sections.map(s => s._id);
            
            const currentUsers = await Subscriber.countDocuments({ 
                section: { $in: sectionIds },
                status: 'active'
            });
            tower.currentUsers = currentUsers;
            tower.availableCapacity = tower.capacity - currentUsers;
            tower.sectionsCount = sections.length;
        }
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async sortUsers(sortBy, order, page, limit) {
        const sortOrder = order === 'desc' ? -1 : 1;
        let sortField = sortBy;
        
        const allowedFields = ['name', 'createdAt'];
        if (!allowedFields.includes(sortBy)) {
            sortField = 'name';
        }
        
        const total = await User.countDocuments();
        const data = await User.find()
            .sort({ [sortField]: sortOrder })
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async sortAreas(sortBy, order, page, limit) {
        const sortOrder = order === 'desc' ? -1 : 1;
        let sortField = sortBy;
        
        const allowedFields = ['day', 'name'];
        if (!allowedFields.includes(sortBy)) {
            sortField = 'day';
        }
        
        const total = await Area.countDocuments();
        const data = await Area.find()
            .populate('assignedAgent')
            .sort({ [sortField]: sortOrder })
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        // Calculate counts for each area
        for (let area of data) {
            const towers = await Tower.find({ area: area._id });
            area.towersCount = towers.length;
            
            const sections = await Section.find({ 
                tower: { $in: towers.map(t => t._id) } 
            });
            area.subscribersCount = sections.length; // Simplified
        }
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async sortAgentSettlements(sortBy, order, page, limit) {
        const sortOrder = order === 'desc' ? -1 : 1;
        let sortField = sortBy;
        
        const allowedFields = ['totalCollected', 'netToCompany', 'commissionAmount', 'createdAt'];
        if (!allowedFields.includes(sortBy)) {
            sortField = 'totalCollected';
        }
        
        const total = await AgentSettlement.countDocuments();
        const data = await AgentSettlement.find()
            .populate('agent')
            .sort({ [sortField]: sortOrder })
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async sortAgents(sortBy, order, page, limit) {
        const sortOrder = order === 'desc' ? -1 : 1;
        let sortField = sortBy;
        
        const allowedFields = ['currentBalance', 'commissionRate', 'totalCollected', 'name'];
        if (!allowedFields.includes(sortBy)) {
            sortField = 'currentBalance';
        }
        
        const total = await Agent.countDocuments();
        const data = await Agent.find()
            .populate('assignedAreas')
            .sort({ [sortField]: sortOrder })
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    static async sortPayments(sortBy, order, page, limit) {
        const sortOrder = order === 'desc' ? -1 : 1;
        let sortField = sortBy;
        
        const allowedFields = ['amountUSD', 'paidMonths', 'createdAt'];
        if (!allowedFields.includes(sortBy)) {
            sortField = 'amountUSD';
        }
        
        const total = await Payment.countDocuments();
        const data = await Payment.find()
            .populate('subscriber agent')
            .sort({ [sortField]: sortOrder })
            .skip((page - 1) * limit)
            .limit(limit)
            .exec()
        
        return {
            data,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        };
    }
    
    // ============= QUERY METHODS (Search + Sort) =============
    // These methods combine search and sort functionality
    
    static async querySubscribers(filters, sortBy, order, page, limit) {
        // Build query with filters
        const searchResult = await this.searchSubscribers(filters, page, limit);
        
        // If sort is specified, sort the data
        if (sortBy) {
            const sortOrder = order === 'desc' ? -1 : 1;
            searchResult.data.sort((a, b) => {
                if (a[sortBy] < b[sortBy]) return -1 * sortOrder;
                if (a[sortBy] > b[sortBy]) return 1 * sortOrder;
                return 0;
            });
        }
        
        return searchResult;
    }
    
    static async queryFreeSubscribers(filters, sortBy, order, page, limit) {
        const searchResult = await this.searchFreeSubscribers(filters, page, limit);
        
        if (sortBy) {
            const sortOrder = order === 'desc' ? -1 : 1;
            searchResult.data.sort((a, b) => {
                if (a[sortBy] < b[sortBy]) return -1 * sortOrder;
                if (a[sortBy] > b[sortBy]) return 1 * sortOrder;
                return 0;
            });
        }
        
        return searchResult;
    }
    
    static async queryUnpaidSubscribers(filters, sortBy, order, page, limit) {
        const searchResult = await this.searchUnpaidSubscribers(filters, page, limit);
        
        if (sortBy) {
            const sortOrder = order === 'desc' ? -1 : 1;
            searchResult.data.sort((a, b) => {
                if (a[sortBy] < b[sortBy]) return -1 * sortOrder;
                if (a[sortBy] > b[sortBy]) return 1 * sortOrder;
                return 0;
            });
        }
        
        return searchResult;
    }
    
    static async querySections(filters, sortBy, order, page, limit) {
        const searchResult = await this.searchSections(filters, page, limit);
        
        if (sortBy) {
            const sortOrder = order === 'desc' ? -1 : 1;
            searchResult.data.sort((a, b) => {
                if (a[sortBy] < b[sortBy]) return -1 * sortOrder;
                if (a[sortBy] > b[sortBy]) return 1 * sortOrder;
                return 0;
            });
        }
        
        return searchResult;
    }
    
    static async queryTowers(filters, sortBy, order, page, limit) {
        const searchResult = await this.searchTowers(filters, page, limit);
        
        if (sortBy) {
            const sortOrder = order === 'desc' ? -1 : 1;
            searchResult.data.sort((a, b) => {
                if (a[sortBy] < b[sortBy]) return -1 * sortOrder;
                if (a[sortBy] > b[sortBy]) return 1 * sortOrder;
                return 0;
            });
        }
        
        return searchResult;
    }
    
    static async queryAreas(filters, sortBy, order, page, limit) {
        const searchResult = await this.searchAreas(filters, page, limit);
        
        if (sortBy) {
            const sortOrder = order === 'desc' ? -1 : 1;
            searchResult.data.sort((a, b) => {
                if (a[sortBy] < b[sortBy]) return -1 * sortOrder;
                if (a[sortBy] > b[sortBy]) return 1 * sortOrder;
                return 0;
            });
        }
        
        return searchResult;
    }
    
    static async queryUsers(filters, sortBy, order, page, limit) {
        const searchResult = await this.searchUsers(filters, page, limit);
        
        if (sortBy) {
            const sortOrder = order === 'desc' ? -1 : 1;
            searchResult.data.sort((a, b) => {
                if (a[sortBy] < b[sortBy]) return -1 * sortOrder;
                if (a[sortBy] > b[sortBy]) return 1 * sortOrder;
                return 0;
            });
        }
        
        return searchResult;
    }
    
    static async queryAgentSettlements(filters, sortBy, order, page, limit) {
        const searchResult = await this.searchAgentSettlements(filters, page, limit);
        
        if (sortBy) {
            const sortOrder = order === 'desc' ? -1 : 1;
            searchResult.data.sort((a, b) => {
                if (a[sortBy] < b[sortBy]) return -1 * sortOrder;
                if (a[sortBy] > b[sortBy]) return 1 * sortOrder;
                return 0;
            });
        }
        
        return searchResult;
    }
    
    static async queryPayments(filters, sortBy, order, page, limit) {
        const searchResult = await this.searchPayments(filters, page, limit);
        
        if (sortBy) {
            const sortOrder = order === 'desc' ? -1 : 1;
            searchResult.data.sort((a, b) => {
                if (a[sortBy] < b[sortBy]) return -1 * sortOrder;
                if (a[sortBy] > b[sortBy]) return 1 * sortOrder;
                return 0;
            });
        }
        
        return searchResult;
    }
    
    static async queryAgents(filters, sortBy, order, page, limit) {
        const searchResult = await this.searchAgents(filters, page, limit);
        
        if (sortBy) {
            const sortOrder = order === 'desc' ? -1 : 1;
            searchResult.data.sort((a, b) => {
                if (a[sortBy] < b[sortBy]) return -1 * sortOrder;
                if (a[sortBy] > b[sortBy]) return 1 * sortOrder;
                return 0;
            });
        }
        
        return searchResult;
    }
    
    // ============= SYSTEM SUMMARY METHOD =============
    
    static async calculateSystemSummary() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const startOfYear = new Date(today.getFullYear(), 0, 1);
        
        // Get all counts in parallel for better performance
        const [
            areasTotal,
            towersTotal,
            agentsTotal,
            agentsActive,
            agentsInactive,
            subscribersTotal,
            subscribersActive,
            subscribersInactive,
            unpaidSubscribersCount,
            accountantsTotal,
            accountantsActive,
            accountantsInactive,
            plansTotal,
            plansActive,
            plansInactive,
            settings
        ] = await Promise.all([
            Area.countDocuments(),
            Tower.countDocuments(),
            Agent.countDocuments(),
            Agent.countDocuments({ status: 'active' }),
            Agent.countDocuments({ status: 'inactive' }),
            Subscriber.countDocuments(),
            Subscriber.countDocuments({ status: 'active' }),
            Subscriber.countDocuments({ status: 'inactive' }),
            Subscriber.countDocuments({ 
                status: 'active',
                nextPaymentDate: { $lt: today }
            }),
            User.countDocuments({ role: 'accountant' }),
            User.countDocuments({ role: 'accountant', status: 'active' }),
            User.countDocuments({ role: 'accountant', status: 'inactive' }),
            Plan.countDocuments(),
            Plan.countDocuments({ isActive: true }),
            Plan.countDocuments({ isActive: false }),
            Setting.getSettings()
        ]);
        
        // Get financial stats for different time periods
        const financialStats = await this.calculateFinancialStats(
            today, startOfWeek, startOfMonth, startOfYear
        );
        
        return {
            areas: { total: areasTotal },
            towers: { total: towersTotal },
            agents: { 
                total: agentsTotal, 
                active: agentsActive, 
                inactive: agentsInactive 
            },
            subscribers: { 
                total: subscribersTotal, 
                active: subscribersActive, 
                inactive: subscribersInactive,
                unpaid: unpaidSubscribersCount 
            },
            accountants: { 
                total: accountantsTotal, 
                active: accountantsActive, 
                inactive: accountantsInactive 
            },
            plans: { 
                total: plansTotal, 
                active: plansActive, 
                inactive: plansInactive 
            },
            exchangeRate: { 
                new: settings.exchangeRate, 
                old: settings.exchangeRate * 100 
            },
            financialStats
        };
    }
    
    static async calculateFinancialStats() {
        // Get current date and time
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        // Calculate start of week (Monday)
        const startOfWeek = new Date(today);
        const day = today.getDay();
        const diff = today.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
        startOfWeek.setDate(diff);
        startOfWeek.setHours(0, 0, 0, 0);
        
        // Calculate start of month
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        
        // Calculate start of year
        const startOfYear = new Date(today.getFullYear(), 0, 1);
        
        // Get ALL settlements first
        const allSettlements = await AgentSettlement.find().exec();
        
        // Helper function to filter settlements by date range
        const filterByDate = (settlements, startDate, endDate = now) => {
            return settlements.filter(s => {
                const createdAt = new Date(s.createdAt);
                return createdAt >= startDate && createdAt <= endDate;
            });
        };
        
        // Filter settlements for each time period
        const todaySettlements = filterByDate(allSettlements, today, now);
        const weekSettlements = filterByDate(allSettlements, startOfWeek, now);
        const monthSettlements = filterByDate(allSettlements, startOfMonth, now);
        const yearSettlements = filterByDate(allSettlements, startOfYear, now);
        
        // Function to calculate settlement stats
        const calculateSettlementStats = (settlements) => {
            const stats = {
                totalSettlements: settlements.length,
                totalCommission: 0,
                totalCollected: 0,
                netToCompany: 0
            };
            
            settlements.forEach(s => {
                stats.totalCommission += s.commissionAmount || 0;
                stats.totalCollected += s.totalCollected || 0;
                stats.netToCompany += s.netToCompany || 0;
            });
            
            return stats;
        };
        
        // Calculate payment statistics
        const paymentStats = await this.calculatePaymentStatistics();
        
        return {
            today: calculateSettlementStats(todaySettlements),
            thisWeek: calculateSettlementStats(weekSettlements),
            thisMonth: calculateSettlementStats(monthSettlements),
            thisYear: calculateSettlementStats(yearSettlements),
            all: calculateSettlementStats(allSettlements),
            paymentStats: paymentStats
        };
    }

    // New method to calculate payment statistics
    static async calculatePaymentStatistics() {
        try {
            // Get all payments
            const payments = await Payment.find().lean();
            
            // Initialize totals
            let totalUSD = 0;
            let totalLocal = 0;
            let settledUSD = 0;
            let settledLocal = 0;
            let unsettledUSD = 0;
            let unsettledLocal = 0;
            
            // Calculate totals
            payments.forEach(payment => {
                const amountUSD = payment.amountUSD || 0;
                const exchangeRate = payment.exchangeRate || 1;
                const amountLocal = amountUSD * exchangeRate;
                
                // Add to overall totals
                totalUSD += amountUSD;
                totalLocal += amountLocal;
                
                // Add to settled/unsettled totals
                if (payment.settled) {
                    settledUSD += amountUSD;
                    settledLocal += amountLocal;
                } else {
                    unsettledUSD += amountUSD;
                    unsettledLocal += amountLocal;
                }
            });
            
            return {
                all: {
                    amountUSD: totalUSD,
                    amountLocal: totalLocal
                },
                settled: {
                    amountUSD: settledUSD,
                    amountLocal: settledLocal
                },
                unsettled: {
                    amountUSD: unsettledUSD,
                    amountLocal: unsettledLocal
                }
            };
        } catch (error) {
            return {
                all: { amountUSD: 0, amountLocal: 0 },
                settled: { amountUSD: 0, amountLocal: 0 },
                unsettled: { amountUSD: 0, amountLocal: 0 }
            };
        }
    }
}

module.exports = QueryController;