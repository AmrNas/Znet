const asyncHanlder = require("../utils/asyncHandler");
const Setting = require("../models/System");
const responseService = require("../utils/responseService");
const cacheService = require("../utils/cacheService");

class SettingController {
    getSettings = asyncHanlder(async (req, res) => {
        const cacheKey = "get-system-details";

        let settings;

        if(cacheService.has(cacheKey)) {
            settings = cacheService.get(cacheKey);
        } else {
            settings = await Setting.getSettings();
            cacheService.set(cacheKey, settings);
        }

        res.status(200).json(responseService.collection(req,
            true,
            "Get System Settings Successfully",
            settings
        ))
    })

    updateExchangeRate = asyncHanlder(async (req, res, next) => {
        const { price } = req.body;

        const settings = await Setting.getSettings();

        settings.exchangeRate = price;
        await settings.save();

        const cacheKey = "get-system-details";
        cacheService.del(cacheKey)

        res.status(200).json(responseService.collection(req,
            true,
            "Updated System Settings Successfully",
            settings
        ))
    })

    updateMessage = asyncHanlder(async (req, res) => {
        const { message } = req.body;

        const settings = await Setting.getSettings();

        settings.message = message;
        await settings.save();

        const cacheKey = "get-system-details";
        cacheService.del(cacheKey)

        res.status(200).json(responseService.collection(req,
            true,
            "Updated System Settings Successfully",
            settings
        ))
    })
}

module.exports = new SettingController();