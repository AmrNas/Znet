class FilterService {
    constructor(options = {}) {
        this.operatorPrefix = options.operatorPrefix || '__';
        this.caseInsensitiveRegex = options.caseInsensitiveRegex !== false;
        this.maxLimit = options.maxLimit || 1000;
    }
    
    filterQuery = (query, allowedKeys) => {
        const filter = {};
        
        for (const [field, config] of Object.entries(allowedKeys)) {
            const fieldConfig = this._normalizeConfig(config);
            
            for (const operator of fieldConfig.operators) {
                const queryKey = operator === 'eq' ? field : `${field}${this.operatorPrefix}${operator}`;
                
                if (this._hasValue(query[queryKey])) {
                    const value = this._parseValue(
                        query[queryKey], 
                        fieldConfig.type, 
                        operator,
                        fieldConfig.options
                    );
                    
                    if (value !== null && value !== undefined) {
                        this._addToFilter(filter, field, operator, value);
                    }
                }
            }
        }
        
        return filter;
    };
    
    /**
     * Clear filter from any '^' characters in regex patterns
     * @param {Object} filter - The filter object
     * @returns {Object} Cleaned filter object
     */
    _clearFilter = (filter) => {
        if (!filter || typeof filter !== 'object') {
            return filter;
        }
        
        const cleanedFilter = {};
        
        for (const [key, value] of Object.entries(filter)) {
            if (value && typeof value === 'object' && value.$regex) {
                // Handle regex patterns - remove '^' if present
                cleanedFilter[key] = { ...value };
                if (cleanedFilter[key].$regex) {
                    cleanedFilter[key].$regex = cleanedFilter[key].$regex.replace(/\^/g, '');
                }
            } else if (value && typeof value === 'object') {
                // Recursively clean nested objects
                cleanedFilter[key] = this._clearFilter(value);
            } else {
                // Keep other values as is
                cleanedFilter[key] = value;
            }
        }
        
        return cleanedFilter;
    };
    
    /**
     * Public method to clear filter from '^' characters
     */
    clearFilter = (filter) => {
        return this._clearFilter(filter);
    };
    
    /**
     * Alternative: Create filter and clear it in one step
     */
    filterAndClearQuery = (query, allowedKeys) => {
        const filter = this.filterQuery(query, allowedKeys);
        return this._clearFilter(filter);
    };
    
    _normalizeConfig = (config) => {
        if (typeof config === 'boolean') {
            return { operators: ['eq'], type: 'string' };
        }
        
        return {
            operators: config.operators || ['eq'],
            type: config.type || 'string',
            options: config.options || {}
        };
    };
    
    _hasValue = (value) => {
        return value !== undefined && value !== '' && value !== null;
    };
    
    _parseValue = (value, type, operator, options) => {
        // Handle regex with options
        if (operator === 'regex') {
            // Check if value is not empty and is a valid string
            if (value && typeof value === 'string' && value.trim()) {
                try {
                    return value.trim();
                } catch (error) {
                    console.warn(`Invalid regex pattern: ${value}`, error);
                    return null;
                }
            }
            return null;
        }
        
        // Handle array operators
        if (operator === 'in' || operator === 'nin' || operator === 'all') {
            const separator = options.separator || ',';
            return value.split(separator)
                .map(v => v.trim())
                .filter(v => v)
                .map(v => this._convertType(v, type));
        }
        
        // Handle range operators (between two values)
        if (operator === 'between') {
            const [min, max] = value.split(',').map(v => this._convertType(v.trim(), type));
            return { $gte: min, $lte: max };
        }
        
        return this._convertType(value, type);
    };
    
    _addToFilter = (filter, field, operator, value) => {
        if (operator === 'eq') {
            filter[field] = value;
        } else if (operator === 'between') {
            filter[field] = { ...filter[field], ...value };
        } else if (operator === 'regex') {
            // For regex, create MongoDB regex object
            if (!filter[field]) {
                filter[field] = {};
            }
            filter[field]['$regex'] = value;
            if (this.caseInsensitiveRegex) {
                filter[field]['$options'] = 'i';
            }
        } else {
            if (!filter[field]) {
                filter[field] = {};
            }
            filter[field][`$${operator}`] = value;
        }
    };
    
    /**
     * Convert string value to appropriate type
     * @private
     */
    _convertType = (value, type) => {
        if (type === 'number') {
            const num = Number(value);
            return isNaN(num) ? value : num;
        }
        
        if (type === 'boolean') {
            if (value.toLowerCase() === 'true' || value === '1') return true;
            if (value.toLowerCase() === 'false' || value === '0') return false;
            return Boolean(value);
        }
        
        if (type === 'date') {
            const date = new Date(value);
            return isNaN(date.getTime()) ? value : date;
        }
        
        // Default: return as string
        return value;
    };
    
    /**
     * Helper to get available operators for documentation/validation
     */
    getAvailableOperators = () => {
        return {
            comparison: ['gt', 'lt', 'gte', 'lte', 'ne'],
            logical: ['in', 'nin', 'and', 'or', 'not'],
            element: ['exists', 'type'],
            evaluation: ['regex', 'text', 'where'],
            array: ['all', 'elemMatch', 'size'],
            equality: ['eq']
        };
    };
}

module.exports = new FilterService();