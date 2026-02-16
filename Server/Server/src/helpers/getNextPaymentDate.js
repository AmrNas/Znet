// Helper function to calculate the next payment date
function getNextPaymentDate(billingDay, referenceDate = new Date(), freeMonthUsed = false) {
    // Create a new Date object to avoid mutating the reference
    const date = new Date(referenceDate);

    // Calculate the month offset based on freeMonthUsed
    const monthOffset = freeMonthUsed === true ? 2 : 0;

    // Set the initial target month (adding the offset)
    date.setMonth(date.getMonth() + monthOffset);

    // Determine the target day: use the billing day, but cap it at the last day of the target month
    const lastDayOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    const targetDay = Math.min(billingDay, lastDayOfMonth);

    // Set the day of the month
    date.setDate(targetDay);

    // If the resulting date is in the past (relative to the reference date),
    // move to the next month
    if (date < referenceDate) {
        date.setMonth(date.getMonth() + 1);
        // Re-calculate the last day for the new month
        const newLastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
        date.setDate(Math.min(billingDay, newLastDay));
    }

    return date;
}

module.exports = getNextPaymentDate