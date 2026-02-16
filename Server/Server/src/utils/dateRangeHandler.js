class DateRangeHandler {
    /**
     * Parse and validate date range from request
     * @param {Object} query - Request query object
     * @param {Object} options - Additional options
     * @returns {Object} - Formatted date range
     */
    static parseDateRange(query, options = {}) {
        const { 
            defaultDays = 30, 
            validate = true,
            startField = 'startDate',
            endField = 'endDate'
        } = options;

        let startDate, endDate;

        // Parse start date
        if (query[startField]) {
            startDate = new Date(query[startField]);
            if (isNaN(startDate.getTime())) {
                throw new Error(`Invalid ${startField} format. Use YYYY-MM-DD or ISO string`);
            }
        } else {
            // Default to X days ago
            startDate = new Date();
            startDate.setDate(startDate.getDate() - defaultDays);
        }

        // Parse end date
        if (query[endField]) {
            endDate = new Date(query[endField]);
            if (isNaN(endDate.getTime())) {
                throw new Error(`Invalid ${endField} format. Use YYYY-MM-DD or ISO string`);
            }
            // Set end of day
            endDate.setHours(23, 59, 59, 999);
        } else {
            // Default to now
            endDate = new Date();
            endDate.setHours(23, 59, 59, 999);
        }

        // Validate if requested
        if (validate && startDate > endDate) {
            throw new Error(`${startField} must be before ${endField}`);
        }

        return {
            start: startDate,
            end: endDate,
            startISO: startDate.toISOString(),
            endISO: endDate.toISOString(),
            daysDiff: Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24))
        };
    }

    /**
     * Get MongoDB date filter object
     */
    static getMongoFilter(query, field = 'createdAt') {
        const range = this.parseDateRange(query);
        return {
            [field]: {
                $gte: range.start,
                $lte: range.end
            }
        };
    }

    /**
     * Get readable date range string
     */
    static getReadableRange(query) {
        const range = this.parseDateRange(query);
        return {
            from: range.start.toLocaleDateString(),
            to: range.end.toLocaleDateString(),
            days: range.daysDiff
        };
    }
}

module.exports = DateRangeHandler;