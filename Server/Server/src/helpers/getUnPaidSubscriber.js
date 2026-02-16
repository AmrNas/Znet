const Subscriber = require("../models/Subscriber");

const getSubscribersWithUnpaidStatus = async (filter) => {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    
    const subscribers = await Subscriber.find({
        status: 'active',
        ...filter
    })
    .populate('plan')
    .populate({
        path: "section",
        populate: {
            path: "tower",
            populate: {
                path: "area"
            }
        }
    });
    
    const unpaidSubscribers = subscribers.filter(subscriber => {
        const paymentDate = new Date(subscriber.paymentDate);
        const nextPaymentDate = new Date(subscriber.nextPaymentDate);
        
        if (nextPaymentDate <= currentDate) {
            return true;
        }
        
        const paymentDay = paymentDate.getDate();
        
        const expectedPaymentDateThisMonth = new Date(
            currentYear,
            currentMonth,
            paymentDay
        );
        
        const expectedPaymentDateLastMonth = new Date(
            currentYear,
            currentMonth - 1,
            paymentDay
        );
        
        if (currentDate > expectedPaymentDateThisMonth) {
            const isPaidThisMonth = 
                paymentDate.getMonth() === currentMonth &&
                paymentDate.getFullYear() === currentYear;
            
            const isPaidLastMonth = 
                paymentDate.getMonth() === currentMonth - 1 &&
                paymentDate.getFullYear() === currentYear;
            
            if (!isPaidThisMonth && !isPaidLastMonth) {
                if (subscriber.prepaidMonths === 0 && !subscriber.freeMonthUsed) {
                    return true;
                }
            }
        }
        
        return false;
    });
    
    return unpaidSubscribers;
};

module.exports = getSubscribersWithUnpaidStatus;