const Agent = require("../models/Agent");
const Area = require("../models/Area");
const Plan = require("../models/Plan");
const Subscriber = require("../models/Subscriber");
const Tower = require("../models/Tower");
const asyncHanlder = require("../utils/asyncHandler");
const filterService = require("../utils/filterService");
const responseService = require("../utils/responseService");

class SearchController {
    subscribers = asyncHanlder(async (req, res, next) => {
        const filter = filterService.clearFilter(filterService.filterQuery(req.query, {
            name: {
                operators: ['eq', 'regex'],
                type: "string"
            }, 
            phone: {
                operators: ['eq', 'regex'],
                type: "string"
            },
            section: {
                operators: ['eq'],
                type: "string"
            },
            plan: {
                operators: ['eq'],
                type: "string"
            },
            status: {
                operators: ['eq'],
                type: "string"
            },
        }));

        if(Object.keys(filter).length === 0) return next(responseService.error(400, "Empty Query", "EMPTY_QUERY"));

        const subscribers = await Subscriber.find(filter).populate("plan section").select("-__v").sort({ createdAt: -1 });

        res.status(200).json(responseService.collection(req,true, "Get Filtered Data Successfully", subscribers));
    })

    agents = asyncHanlder(async (req, res, next) => {
        const filter = filterService.clearFilter(filterService.filterQuery(req.query, {
            name: {
                operators: ['eq', 'regex'],
                type: "string"
            }, 
            phone: {
                operators: ['eq'],
                type: "string"
            },
            status: {
                operators: ['eq'],
                type: "string"
            },
            commissionRate: {
                operators: ["lte","gte",'eq'],
                type: "number"
            }
        }));

        if(Object.keys(filter).length === 0) return next(responseService.error(400, "Empty Query", "EMPTY_QUERY"));

        const agents = await Agent.find(filter).populate("assignedAreas", "-__v").select("-__v -password").sort({ createdAt: -1 });

        res.status(200).json(responseService.collection(req,true, "Get Filtered Data Successfully", agents));
    })

    areas = asyncHanlder(async (req, res, next) => {
        const filter = filterService.clearFilter(filterService.filterQuery(req.query, {
            name: {
                operators: ['eq', 'regex'],
                type: "string"
            }, 
            assignedAgent: {
                operators: ['eq'],
                type: "string"
            }
        }));

        if(Object.keys(filter).length === 0) return next(responseService.error(400, "Empty Query", "EMPTY_QUERY"));

        const areas = await Area.find(filter).populate("assignedAgent", "-__v").select("-__v -password").sort({ createdAt: -1 });

        res.status(200).json(responseService.collection(req,true, "Get Filtered Data Successfully", areas));
    })

    towers = asyncHanlder(async (req, res, next) => {
        const filter = filterService.clearFilter(filterService.filterQuery(req.query, {
            name: {
                operators: ['eq', 'regex'],
                type: "string"
            }, 
            area: {
                operators: ['eq'],
                type: "string"
            },
            sections: {
                operators: ['in'],
                type: "string"
            }
        }));

        if(Object.keys(filter).length === 0) return next(responseService.error(400, "Empty Query", "EMPTY_QUERY"));

        const towers = await Tower.find(filter).populate("area sections", "-__v").select("-__v").sort({ createdAt: -1 });

        res.status(200).json(responseService.collection(req,true, "Get Filtered Data Successfully", towers));
    })

    plans = asyncHanlder(async (req, res, next) => {
        const filter = filterService.clearFilter(filterService.filterQuery(req.query, {
            name: {
                operators: ['eq', 'regex'],
                type: "string"
            }, 
            priceUSD: {
                operators: ['eq', "gte", "lte"],
                type: "number"
            },
            isActive: {
                operators: ['eq'],
                type: "boolean"
            }
        }));
        
        if(Object.keys(filter).length === 0) return next(responseService.error(400, "Empty Query", "EMPTY_QUERY"));

        const plans = await Plan.find(filter).select("-__v").sort({ createdAt: -1 });

        res.status(200).json(responseService.collection(req,true, "Get Filtered Data Successfully", plans));
    })
}

module.exports = new SearchController();