const getNextPaymentDate = require("../helpers/getNextPaymentDate");

console.log(
    getNextPaymentDate(14, new Date(), true)
)