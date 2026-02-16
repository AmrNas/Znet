const responseService = require("../utils/responseService")

const notFound = (req, res) => res.status(404).json(
    responseService.collection({},
        false,
        "Route Not Found",
        null,
        "NOT_FOUND"
    )
)

module.exports = notFound
