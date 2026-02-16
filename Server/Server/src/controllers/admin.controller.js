const asyncHanlder = require("../utils/asyncHandler");
const Agent = require("../models/Agent");
const responseService = require("../utils/responseService");
const Tower = require("../models/Tower");
const Accountant = require("../models/Accountant");
const Plan = require("../models/Plan");
const Subscriber = require("../models/Subscriber");
const Message = require("../models/Message");
const Area = require("../models/Area");
const Section = require("../models/Section");
const System = require("../models/System");
const SimpleStatisticsHelper = require("../helpers/paymentDetails");
const User = require("../models/User");
const checkFromTowerCapacity = require("../helpers/checkFromTowerCapacity");
const { isPositive } = require("../helpers/checkFromNumber");
const AgentSettlement = require("../models/AgentSettlement");
const Payment = require("../models/Payment");
const killDublicate = require("../helpers/handleDublicatMongoId");
const cacheService = require("../utils/cacheService");
const whatsappService = require("../utils/whatsappService");
const sendMessagesInBatches = require("../helpers/sendMessagesInBatches");
const { default: mongoose } = require("mongoose");
const ReminderSchedule = require("../models/ReminderSchedule");
const Transaction = require("../utils/trasnactionService");
const FreeSubscriber = require("../models/FreeSubscriber");

class AdminController {
    createAgent = asyncHanlder(async (req, res) => {
        const { name, phone, password, commissionRate } = req.body;

        const insertedData = {
            name, 
            phone, 
            password, 
            commissionRate,
            role: "agent",
        }

        const agent = await Agent.create(insertedData);

        const agentObj = agent.toObject();
        delete agentObj.password;

        res.status(201).json(responseService.collection(req,
            true, 
            "Created Agent Successfully",
            agentObj
        ))
    })
    
    updateAgent = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const agent = await Agent.findById(id);

        if(!agent) return next(responseService.error(404, "Agent Does Not Found", "NOT_FOUND"));
        const { name, phone, password, commissionRate } = req.body;

        agent.name = name || agent.name;
        agent.phone = phone || agent.phone;
        agent.password = password || agent.password;
        agent.commissionRate = commissionRate || agent.commissionRate;

        await agent.save();

        const agentObj = agent.toObject();
        delete agentObj.password;

        res.status(200).json(responseService.collection(req,
            true, 
            "Updated Agent Successfully",
            agentObj
        ))
    })

    getAllAgents = asyncHanlder(async (req, res) => {
        const page = req._page;

        const agents = await Agent.paginate({ page }).select("-password -__v").populate("assignedAreas").execPaginate();

        res.status(200).json(responseService.collection(req,
            true,
            "Get All Agents Successfully",
            agents
        ))
    })

    deleteAgent = asyncHanlder(async (req, res, next) => {
        /*  const id = req.params.id;

        const agent = await Agent.findById(id);

        if(agent) return next(responseService.error(404, "This Agent Does Not Found","NOTFOUND"));

        await Area.findOneAndDelete({ assignedAgent: id })
        await Agent.findByIdAndDelete(id)

        res.status(200).json(responseService.collection(req,
            true,
            "Deleted Agent Successfully",
            null
        )) */
    })

    getAllPoorAgents = asyncHanlder(async (req, res) => {
        const page = req._page;

        const agents = await Agent.paginate({ page }).find({ assignedAreas: [] }).select("-password -__v").populate("assignedAreas").sort({ createdAt: -1 }).execPaginate();

        res.status(200).json(responseService.collection(req,
            true,
            "Get All Poor Agents Successfully",
            agents
        ))
    })

    createTower = asyncHanlder(async (req, res) => {
        const { name, area, capacity } = req.body;

        const insertedData = {
            name, 
            area, 
            capacity
        }

        const tower = await Tower.create(insertedData);

        res.status(201).json(responseService.collection(req,
            true, 
            "Created Tower Successfully",
            tower
        ))
    })

    updateUser = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        let user = await User.findById(id).select("-__v");

        if(!user) return next(responseService.error(404, "This User Does not Exist", "NOT_FOUND"));

        const { name, phone, password } = req.body;

        user.password = password || user.password;
        user.phone = phone || user.phone;
        user.name = name || user.name;

        await user.save();

        user = user.toObject();
        delete user.password;
        
        res.status(200).json(responseService.collection(req,
            true, 
            "Updated User Successfully",
            user
        ))
    })

    updateUserStatus = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const user = await User.findById(id).select("-password -__v");

        if(!user) return next(responseService.error(404, "This User Does not Exist", "NOT_FOUND"));

        user.status = user.status !== "active" ? "active" : "inactive";
        await user.save();

        res.status(200).json(responseService.collection(req,
            true, 
            "Updated User Status Successfully",
            user
        ))
    })

    deleteTower = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        // ... all deletion operations (must pass `{ session }` to each query)
        const tower = await Tower.findById(id)

        // 2. Handle the case where the tower doesn't exist.
        if (!tower) return next(responseService.error(400, "Tower not found", "NOT_FOUND")); 

        // 3. Efficiently get all related section IDs in one query.
        const sectionIds = tower.sections; // Your tower schema already has this array!

        // 4. Perform all deletions. Order matters: delete subscribers first, then sections, then the tower.
        // Using Promise.all for parallel operations where there's no dependency.
        await Promise.all([
            Subscriber.deleteMany({ section: { $in: sectionIds } }),
            Section.deleteMany({ tower: id })
        ]);

        // 5. Finally, delete the tower itself.
        await Tower.findByIdAndDelete(id);

        const cacheKey = "get-all-sections";
        cacheService.del(cacheKey)
        
        res.status(200).json(responseService.collection(req,true, "Deleted Tower Successfully", null))
    })

    createAccountant = asyncHanlder(async (req, res) => {
        const { name, phone, password } = req.body;

        const insertedData = {
            name, 
            phone, 
            password, 
            role: "accountant",
        }

        const accountant = await Accountant.create(insertedData);

        const accountantObj = accountant.toObject();
        delete accountantObj.password;

        res.status(201).json(responseService.collection(req,
            true, 
            "Created Accountant Successfully",
            accountantObj
        ))
    })

    getAccountants = asyncHanlder(async (req, res) => {
        const accountants = await Accountant.find().select("-role -password -__v").sort({ createdAt: -1 });

        res.status(200).json(responseService.collection(req, true, "Get all Accountants Successfully", accountants))
    })

    addSectionToTower = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const { name, capacity } = req.body;

        const insertedData = {
            name, 
            capacity, 
            tower: id
        }

        if(!await checkFromTowerCapacity(id, capacity)) return next(responseService.error(400, "لا يمكنك إضافة سعة قسم لا يمكن ان يتحملها البرج", "FAILED"));
        
        const section = await Section.create(insertedData)

        const tower = await Tower.findById(id).populate({
            path: "sections",
            select: "name capacity"
        }).select("-__v");

        tower.sections = [...tower.sections, section];

        await tower.save();

        const cacheKey = "get-all-sections";
        cacheService.del(cacheKey)

        res.status(201).json(responseService.collection(req,
            true, 
            "Added Section to Tower Successfully",
            tower
        ))
    })

    updateSection = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const section = await Section.findById(id).populate({
            path: "tower",
            select: "name capacity"
        });

        if(!section) return next(responseService.error(404, "This Section Does Not Found", "NOT_FOUND"));

        const { name, capacity } = req.body;
        
        if(capacity) {
            if(capacity > section.capacity) {
                if(!await checkFromTowerCapacity(section.tower._id, capacity, section.capacity)) return next(responseService.error(400, "لا يمكنك إضافة سعة قسم لا يمكن ان يتحملها البرج", "FAILED"));
            }
        }

        section.name = name || section.name;
        section.capacity = capacity || section.capacity;

        await section.save();

        const cacheKey = "get-all-sections";
        cacheService.del(cacheKey)

        res.status(200).json(responseService.collection(req,
            true, 
            "Updated Section Successfully",
            section
        ))
    })

    createPlan = asyncHanlder(async (req, res, next) => {
        const { name, price, description } = req.body;
        
        if(!isPositive(price)) return next(responseService.error(400, "السعر يجب أن يكون أكبر من الصفر","FAILED"));
        
        const insertedData = {
            name, 
            priceUSD: price, 
            description
        }
        
        const plan = await Plan.create(insertedData);
        
        const cacheKey = "get-all-plans";
        cacheService.del(cacheKey);

        res.status(201).json(responseService.collection(req,
            true,
            "Created Plan Successfully",
            plan
        ))
    })

    deletePlan = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        await Plan.findByIdAndDelete(id);

        await Subscriber.deleteMany({ plan: id });

        const cacheKey = "get-all-plans";
        cacheService.del(cacheKey);

        res.status(200).json(responseService.collection(req,
            true,
            "Deleted Plan Successfully",
            null
        ))
    })

    getPlanDetails = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        let plan = await Plan.findById(id);

        if(!plan) return next(responseService.error(404, "This Plan Does not Exist", "NOT_FOUND"));

        const subscribers = await Subscriber.find({ plan: id }).select("-__v").populate("section", "-__v").sort({ createdAt: -1 })

        const data = { plan, subscribers };

        res.status(200).json(responseService.collection(req,
            true,
            "Get Plan Successfully",
            data
        ))
    })

    updatePlan = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const plan = await Plan.findById(id);

        if(!plan) return next(responseService.error(404, "This Plan Does not Exist", "NOT_FOUND"))

        const { name, price, description } = req.body;

        if(price) {
            if(!isPositive(price)) return next(responseService.error(400, "السعر يجب أن يكون أكبر من الصفر","FAILED"));
        } 

        plan.name = name || plan.name;
        plan.priceUSD = price || plan.priceUSD;
        plan.description = description || plan.description;

        await plan.save();

        const cacheKey = "get-all-plans";
        cacheService.del(cacheKey);

        res.status(200).json(responseService.collection(req,
            true,
            "Updated Plan Successfully",
            plan
        ))
    })

    unactivePlan = asyncHanlder(async (req, res) => {
        const { id } = req.params;

        const plan = await Plan.findByIdAndUpdate(id, { isActive: false }, { new: true });

        const cacheKey = "get-all-plans";
        cacheService.del(cacheKey);

        res.status(201).json(responseService.collection(req,
            true,
            "Unactivate Plan Successfully",
            plan
        ))
    })

    activePlan = asyncHanlder(async (req, res) => {
        const { id } = req.params;

        const plan = await Plan.findByIdAndUpdate(id, { isActive: true }, { new: true });

        const cacheKey = "get-all-plans";
        cacheService.del(cacheKey);

        res.status(201).json(responseService.collection(req,
            true,
            "Activate Plan Successfully",
            plan
        ))
    })

    getAllTowers = asyncHanlder(async (req, res) => {
        const page = req._page;

        const towers = await Tower.paginate({ page }).select("-__v").populate("area sections").execPaginate();

        res.status(200).json(responseService.collection(req,
            true,
            "Get All Towers Successfully",
            towers
        ))
    })

    getAllPlans = asyncHanlder(async (req, res) => {
        const cacheKey = "get-all-plans";

        let plans; 

        if(cacheService.has(cacheKey)) {
            plans = cacheService.get(cacheKey)
        } else {
            plans = await Plan.find().select("-__v").sort({ createdAt: -1 });
            cacheService.set(cacheKey, plans);
        }

        res.status(200).json(responseService.collection(req,
            true,
            "Get All Plans Successfully",
            plans
        ))
    })

    createMessage = asyncHanlder(async (req, res, next) => {
        const { message, type, towers: towersIds } = req.body;
        const { area: areaId } = req.body;

        let users = [];

        if(type === "agents") {
            users = await Agent.find().select("_id phone");
        } else if (type === "subscribers") {
            users = await Subscriber.find().select("_id phone");
        } else if (type === "all") {
            const agents = await Agent.find().select("_id phone");
            const subscribers = await Subscriber.find().select("_id phone");
            
            users = [...subscribers, ...agents];
        } else if (type === "area") {
            const area = await Area.findById(areaId);

            const agent = await Agent.find({ _id: area.assignedAgent });
            const towers = await Tower.find({ area });
            const targetSections = towers.flatMap(tower => tower.sections);
            const subscribers = await Subscriber.find({ section: { $in: targetSections } });

            users = [agent, ...subscribers].filter(user => user !== null);
        } else if (type === "towers") {    
            const towers = await Tower.find({ _id: { $in: towersIds } });
            
            const targetSections = towers.flatMap(tower => tower.sections);
            const subscribers = await Subscriber.find({ section: { $in: targetSections } });

            users = subscribers.filter(user => user !== null);
        } 

        const messageObj = await Message.create({
            message, 
            recipients: users.map(e => e._id)
        });

        res.status(202).json(responseService.collection(req,
            true,
            "Created And Sent Message Successfully",
            messageObj
        ))

        setTimeout(() => {
            sendMessagesInBatches(
                messageObj._id, 
                users.map(e => ({ _id: e._id, phone: e.phone })),
                message,
                {
                    batchSize: 10,
                    delayBetweenBatches: 30000, // 30 seconds
                    totalTime: 15 * 60 * 1000 // 15 minutes
                }
            );
        }, 1000)
    })

    getAllMessages = asyncHanlder(async (req, res) => {
        const page = req._page;

        const messages = await Message.paginate({ page })
                .populate({
                    path: 'recipients',
                    options: { strictPopulate: true } // If you have mixed models
                }).select("-__v").execPaginate();

        res.status(200).json(responseService.collection(req,
            true,
            "Get All Messages Successfully",
            messages
        ))
    })

    getAllAreas = asyncHanlder(async (req, res) => {
        const page = req._page;

        const areas = await Area.paginate({ page })
                .populate('assignedAgent', "-password -__v -assignedAreas").select("-__v").execPaginate();

        res.status(200).json(responseService.collection(req,
            true,
            "Get All Areas Successfully",
            areas
        ))
    })

    getAreaById = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const area = await Area.findById(id);

        if(!area) return next(responseService.error(404, "This Area Not Found", "NOTFOUND"))

        const [
            towers,
            agent,
            payments,
            settlements
        ] = await Promise.all([
            Tower.find({ area: id }).select("-__v"),
            area.assignedAgent ? Agent.findById(area.assignedAgent) : null.select("-__v"),
            Payment.find({ settled: false, ...(area.assignedAgent && { agent: area.assignedAgent }) }).select("-__v"),
            AgentSettlement.find({
                paymentReceived: false, 
                ...(area.assignedAgent && { agent: area.assignedAgent }) 
            }).select("-__v") 
        ]);

        // Extract tower IDs and section IDs
        const towerIds = towers.map(tower => tower._id);
        const sectionIds = towers.flatMap(tower => tower.sections || []);

        // Fetch sections, subscribers, and free subscribers in parallel
        const [
            sections,
            subscribers,
            freeSubscribers
        ] = await Promise.all([
            Section.find({ tower: { $in: towerIds } }).select("-__v"),
            Subscriber.find({ section: { $in: sectionIds } }).select("-__v"),
            FreeSubscriber.find({ section: { $in: sectionIds } }).select("-__v")
        ]);

        const data = {
            area: {
                _id: area._id,
                name: area.name,
                // Add other area fields you want to expose
                assignedAgent: agent ? {
                    _id: agent._id,
                    name: agent.name,
                    // Add other agent fields you want to expose
                } : null
            },
            towers,
            sections,
            subscribers,
            freeSubscribers,
            statistics: {
                towers: towers.length,
                sections: sections.length,
                subscribers: subscribers.length,
                freeSubscribers: freeSubscribers.length,
                activePayments: payments.length,
                pendingSettlements: settlements.length
            },
            financials: {
                pendingPayments: payments,
                pendingSettlements: settlements
            }
        };

        res.status(200).json(responseService.collection(req,
            true,
            "Get Area Successfully",
            data
        ))
    })

    createArea = asyncHanlder(async (req, res, next) => {
        const { name, assignedAgent, day } = req.body;

        const insertedData = {
            name,
            assignedAgent,
            day
        }

        const area = await Area.create(insertedData);

        const agent = await Agent.findById(assignedAgent);
        if(agent.assignedAreas.length > 0) {
            return next(responseService.error(400, "لا يمكن اسناد الوكيل لاكثر من منطقة واحدة"))
        }

        agent.assignedAreas = killDublicate([...agent.assignedAreas, area._id]);
        await agent.save();

        res.status(200).json(responseService.collection(req,
            true,
            "Added an Area Successfully",
            area
        ))
    })

    updateArea = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const area = await Area.findById(id);

        if(!area) return next(responseService.error(404, "This Area Does Not Found","NOT_FOUND"))

        const { name, assignedAgent, day } = req.body;

        area.name = name || area.name;
        area.assignedAgent = assignedAgent || area.assignedAgent;
        area.day = day || area.day;

        await area.save()

        if(assignedAgent) {
            const agent = await Agent.findById(assignedAgent);
    
            if(agent) {
                if(agent.assignedAreas.length > 0) {
                    return next(responseService.error(400, "لا يمكن اسناد الوكيل لاكثر من منطقة واحدة"))
                } else {
                    agent.assignedAreas = killDublicate([...agent.assignedAreas, area._id]);
                    await agent.save();
                }
            }
        }

        res.status(200).json(responseService.collection(req,
            true,
            "Updated an Area Successfully",
            area
        ))
    })

    getAllSections = asyncHanlder(async (req, res) => {
        const cacheKey = "get-all-sections";

        let sections;
        
        if(cacheService.has(cacheKey)) {
            sections = cacheService.get(cacheKey);
        } else {
            sections = await Section.find()
                    .populate({
                        path: 'tower',
                        select: "name capacity",
                        populate: {
                            path: 'area',
                            select: "name day",
                        }
                    }).select("-__v").sort({ createdAt: -1 });

            cacheService.set(cacheKey, sections)
        }

        res.status(200).json(responseService.collection(req,
            true,
            "Get All Sections Successfully",
            sections
        ))
    })

    toggleViewTowersToAgent = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        let agent = await Agent.findById(id);

        if(!agent) return next(responseService.error(404, "Agent Not Found", "NOT_FOUND"))

        agent.canViewTowers = !agent.canViewTowers;
        await agent.save();

        agent = agent.toObject();
        delete agent.password;

        res.status(200).json(responseService.collection(req,true, "Updated Agent Successfully", agent))
    })

    getAllStatistics = asyncHanlder(async (req, res, next) => {
        const [
            areas, towers, 
            agents, notActiveAgents, 
            subscribers, suspendedSubscribers, 
            accountants, notActiveAccountants,
            plans,notActiveplans, 
            financialStats, 
            system
        ] = await Promise.all([
            Area.countDocuments(),
            Tower.countDocuments(),
            Agent.countDocuments({ status: "active" }),
            Agent.countDocuments({ status: "inactive" }),
            Subscriber.countDocuments({ status: "active" }),
            Subscriber.countDocuments({ status: "suspended" }),
            Accountant.countDocuments({ status: "active" }),
            Accountant.countDocuments({ status: "inactive" }),
            Plan.countDocuments({ isActive: true }),
            Plan.countDocuments({ isActive: false }),
            SimpleStatisticsHelper.getCompleteStatistics(),
            System.getSettings()
        ]);

        const statistics = {
            basic: {
                areas,
                towers,
                agents: {
                    all: agents + notActiveAgents,
                    activeAgents: agents,
                    notActiveAgents
                },
                subscribers: {
                    all: subscribers + suspendedSubscribers,
                    activeSubscribers: subscribers,
                    suspendedSubscribers
                },
                accountants: {
                    all: accountants + notActiveAccountants,
                    activeAccountants: accountants,
                    notActiveAccountants
                },
                plans: {
                    all: plans + notActiveplans,
                    activePlans: plans,
                    notActiveplans
                }
            },
            financialStats,
            exchangeRate: system?.exchangeRate
        }

        res.status(200).json(responseService.collection(req,true, "Get All Statistics Successfully", statistics));
    })

    getUserById = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const user = await User.findById(id).where("role").ne("admin").populate("assignedAreas").select("-password");

        if(!user) return next(responseService.error(404, "This User Not Found", "NOT_FOUND"));

        res.status(200).json(responseService.collection(req,true, "Got User by ID Successfully", user))
    })

    getTowerById = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;
        
        const tower = await Tower.findById(id).populate("sections");

        if(!tower) return next(responseService.error(404, "This Tower Does not Exist", "NOT_FOUND"));

        res.status(200).json(responseService.collection(req, true, "Get Tower By ID Successfully", tower))
    })

    updateTower = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;
        
        const tower = await Tower.findById(id);

        if(!tower) return next(responseService.error(404, "This Tower Does not Exist", "NOT_FOUND"));

        const { name, capacity } = req.body;

        if(capacity) {
            if(capacity <= tower.capacity) return next(responseService.error(400, "لا يمكنك تقليل سعة البرج - يمكنك رفعها فقط", "FAILED"));
        }

        tower.name = name || tower.name;
        tower.capacity = capacity || tower.capacity;

        await tower.save();

        res.status(200).json(responseService.collection(req, true, "Updated Tower Successfully", tower))
    })

    getAllSettlements = asyncHanlder(async (req, res, next) => {
        const page = req._page;
        const state = req.query?.filter || "all";
        const paymentReceived = req.query?.paymentReceived;

        if(!["all", "marked", "notMarked"].includes(state)) return next(responseService.error(400, "Invalid State", "FAILED"))
        if(!["all", "received", "notReceived"].includes(paymentReceived)) return next(responseService.error(400, "Invalid paymentReceived", "FAILED"))

        let filter = {};

        if(state === "marked") filter = { marked: true }
        else if(state === "notMarked") filter = { marked: false }
        else filter = {}

        if(paymentReceived === "received") filter = { ...filter, paymentReceived: true }
        else if(paymentReceived === "notReceived") filter = { ...filter, paymentReceived: false }
        else filter = { ...filter }

        const settlements = await AgentSettlement.paginate({ page })
                .find(filter)
                .populate({
                    path: "agent",
                    select: "name phone currentBalance commissionRate totalCollected",
                    populate: {
                        path: "assignedAreas",
                        select: "name"
                    }
                })
                .populate({
                    path: "payments",
                    select: "amountUSD exchangeRate paidMonths",
                    populate: {
                        path: "subscriber",
                        select: "name phone"
                    }
                })
                .select("-__v")
                .sort({ createdAt: -1 })
            .execPaginate()

        res.status(200).json(responseService.collection(req, true, "Get All Settlements Successfully", settlements))
    })

    receivedPaymentFromAgent = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const agent = await Agent.findById(id);

        if(!agent) return next(responseService.error(404, "This Agent Does Not Found", "NOT_FOUND"));

        const settlement = await AgentSettlement.findOne({ agent: agent._id, paymentReceived: false }).populate({
                    path: "agent",
                    select: "name phone currentBalance commissionRate totalCollected",
                    populate: {
                        path: "assignedAreas",
                        select: "name"
                    }
                })
                .populate({
                    path: "payments",
                    select: "amountUSD exchangeRate paidMonths settled",
                    populate: {
                        path: "subscriber",
                        select: "name phone"
                    }
                })
                .select("-__v");

        if(!settlement) return next(responseService.error(404, "This Agent Does not have payments yet", "NOT_FOUND"));

        settlement.paymentReceived = true;
        await settlement.save();

        await Payment.updateMany({ agent: id, settled: false }, { settled: true });

        await agent.resetBalance();

        res.status(200).json(responseService.collection(req, true, "Updated Agent Payments Successfully", settlement));
    })

    toggleMakeReset = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        let accountant = await Accountant.findById(id);

        if(!accountant) return next(responseService.error(404, "This Accountant Not Found","NOT_FOUND"));

        if(accountant.status === "inactive") return next(responseService.error(400, "This Accountant is Inactive"));

        accountant.canMakeReset = !accountant.canMakeReset;
        await accountant.save();

        accountant = accountant.toObject();
        delete accountant.password;

        res.status(200).json(responseService.collection(req, true, "Updated Accountant Successfully", accountant))
    })

    togglehandleExchangeRate = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        let accountant = await Accountant.findById(id);

        if(!accountant) return next(responseService.error(404, "This Accountant Not Found","NOT_FOUND"));

        if(accountant.status === "inactive") return next(responseService.error(400, "This Accountant is Inactive"));

        accountant.canHandleExchangeRate = !accountant.canHandleExchangeRate;
        await accountant.save();

        accountant = accountant.toObject();
        delete accountant.password;

        res.status(200).json(responseService.collection(req, true, "Updated Accountant Successfully", accountant))
    })

    getAllSettlementsByArea = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        const area = await Area.findById(id);

        if(!area) return next(responseService.error(404, "This Area Does Not Found", "NOT_FOUND"));

        let filter = { agent: area.assignedAgent, paymentReceived: false };

        const settlement = await AgentSettlement.findOne(filter)
                .populate({
                    path: "agent",
                    select: "name phone currentBalance commissionRate totalCollected"
                })
                .populate({
                    path: "payments",
                    select: "-__v",
                    populate: {
                        path: "subscriber",
                        select: "name phone"
                    }
                })
                .select("-__v")

        res.status(200).json(responseService.collection(req, true, "Get Settlement By Area Successfully", settlement))
    })

    getAllPayments = asyncHanlder(async (req, res) => {
        const page = req._page;

        const updatedPlan = req?.query?.updatedPlan;
        const settled = req?.query?.settled;
        const area = req?.query?.area;

        let filter = {};

        if(updatedPlan) {
            filter = { ...filter, updatedPlan: updatedPlan === "1"? true: false }
        }

        if(settled) {
            filter = { ...filter, settled: settled === "1"? true: false }
        }

        if(area) {
            if(mongoose.Types.ObjectId.isValid(area)) {
                const targetArea = await Area.findById(area);
                filter = { ...filter, agent: targetArea.assignedAgent }
            }
        }
        
        const payments = await Payment.paginate({ page })
            .find(filter)
            .populate({
                path: "subscriber"
            })
            .populate({
                path: "agent",
                select: "-password"
            })
            .execPaginate();

        res.status(200).json(responseService.collection(req, true, "Get All Payments Successfully", payments))
    })

    deletePayment = asyncHanlder(async (req, res, next) => {
        const id = req.params.id;

        // Use transaction to ensure consistency
        await Transaction.execute(async (session) => {
            const payment = await Payment.findById(id).session(session);

            if (!payment) return next(responseService.error(404, "Payment Not Found", "NOT_FOUND"));

            if (payment.settled) return next(responseService.error(400, "Cannot delete a settled payment", "FAILED"));

            const amount = payment.amountUSD;
            const agentId = payment.agent;

             // 1. Update Agent Balance
            const agent = await Agent.findById(agentId).session(session);
            if (agent) {
                agent.currentBalance -= amount;
                agent.totalCollected -= amount;

                 // Prevent negative values
                if(agent.currentBalance < 0) agent.currentBalance = 0;
                if(agent.totalCollected < 0) agent.totalCollected = 0;
                
                await agent.save({ session });
            }

             // 2. Update Agent Settlement
            const settlement = await AgentSettlement.findOne({
                    agent: agentId,
                    paymentReceived: false,
                    payments: id
            }).session(session);

            if (settlement) {
                 // Remove payment from array
                settlement.payments = settlement.payments.filter(p => p.toString() !== id);
                
                 // Update totals
                settlement.totalCollected -= amount;
                if (settlement.totalCollected < 0) settlement.totalCollected = 0;
                
                 // Recalculate commission
                const commissionRate = agent ? agent.commissionRate : 10; 
                const commission = commissionRate * Math.pow(10, -2);
                
                const total = settlement.totalCollected;
                const commissionAmount = total * commission;
                
                settlement.commissionAmount = commissionAmount;
                settlement.netToCompany = total - commissionAmount;

                await settlement.save({ session });
            }

             // 3. Delete Payment
            await Payment.findByIdAndDelete(id).session(session);

            res.status(200).json(responseService.collection(req, true, "Deleted Payment Successfully", null));
        });
    })
}

module.exports = new AdminController();