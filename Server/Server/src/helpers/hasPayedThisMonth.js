const Payment = require("../models/Payment");

const hasPaid = async (subscriberId) => {
    const unsettledPayments = await Payment.find({
        subscriber: subscriberId,
        settled: false
    });

    return unsettledPayments.length !== 0;
}

module.exports = hasPaid;