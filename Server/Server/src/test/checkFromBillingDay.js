function check(billingDay = 0) {
    let calculatedReminderDay = (billingDay - 3);

    if(billingDay <= 3 || billingDay > 31) {
        calculatedReminderDay = 28;
    }
    
    const reminderDay = calculatedReminderDay;

    return reminderDay;
}

