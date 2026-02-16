class FieldSelector {
    selectFields = (data, fieldsString) => {
        if (!data || !fieldsString) return data;
        
        const fields = fieldsString.split(',').map(f => f.trim());
        
        if (Array.isArray(data)) {
            return data.map(item => this._filter(item, fields));
        }
        
        return this._filter(data, fields);
    };

    /**
     * Main filter function that handles ANY structure
     */
    _filter = (obj, fields) => {
        if (!obj || typeof obj !== 'object') return obj;
        
        const plain = obj.toObject ? obj.toObject() : obj;
        const result = {};
        
        // Group fields by root path
        const fieldTree = this._buildFieldTree(fields);
        
        // Process each root field
        Object.keys(fieldTree).forEach(rootField => {
            if (plain[rootField] !== undefined) {
                const subtree = fieldTree[rootField];
                const sourceValue = plain[rootField];
                
                // Handle arrays
                if (Array.isArray(sourceValue)) {
                    result[rootField] = this._processArray(sourceValue, subtree);
                }
                // Handle objects
                else if (sourceValue && typeof sourceValue === 'object') {
                    result[rootField] = this._processObject(sourceValue, subtree);
                }
                // Handle primitives
                else {
                    result[rootField] = sourceValue;
                }
            }
        });
        
        return result;
    };

    /**
     * Build a tree structure from field paths
     */
    _buildFieldTree = (fields) => {
        const tree = {};
        
        fields.forEach(field => {
            // Skip empty fields
            if (!field) return;
            
            // Handle fields with dots (nested)
            if (field.includes('.')) {
                const parts = field.split('.');
                let current = tree;
                
                for (let i = 0; i < parts.length; i++) {
                    const part = parts[i];
                    if (!current[part]) {
                        // Last part? mark as leaf, otherwise create branch
                        current[part] = (i === parts.length - 1) ? true : {};
                    }
                    // If it's already a leaf (true) but we have more parts, convert to branch
                    else if (current[part] === true && i < parts.length - 1) {
                        current[part] = {};
                    }
                    
                    current = current[part];
                }
            }
            // Top-level fields without dots
            else {
                if (!tree[field]) {
                    tree[field] = true;
                }
            }
        });
        
        return tree;
    };

    /**
     * Process array with nested field selection
     */
    _processArray = (array, tree) => {
        if (tree === true) {
            // If tree is true, return entire array with all items filtered
            return array.map(item => {
                if (item && typeof item === 'object') {
                    // Convert to plain object if needed
                    return item.toObject ? item.toObject() : item;
                }
                return item;
            });
        }
        
        // If tree is an object, apply it to each array item
        if (typeof tree === 'object') {
            return array.map(item => {
                if (!item || typeof item !== 'object') return item;
                
                const plainItem = item.toObject ? item.toObject() : item;
                const itemResult = {};
                
                // Apply tree to each key
                Object.keys(tree).forEach(key => {
                    if (plainItem[key] !== undefined) {
                        const subTree = tree[key];
                        
                        // Handle nested arrays in array items
                        if (Array.isArray(plainItem[key])) {
                            itemResult[key] = this._processArray(plainItem[key], subTree);
                        }
                        // Handle nested objects in array items
                        else if (plainItem[key] && typeof plainItem[key] === 'object') {
                            itemResult[key] = this._processObject(plainItem[key], subTree);
                        }
                        // Handle primitives in array items
                        else {
                            itemResult[key] = plainItem[key];
                        }
                    }
                });
                
                return itemResult;
            });
        }
        
        return array;
    };

    /**
     * Process object with nested field selection
     */
    _processObject = (obj, tree) => {
        if (tree === true) {
            // If tree is true, return entire object
            return obj;
        }
        
        if (typeof tree === 'object') {
            const result = {};
            
            Object.keys(tree).forEach(key => {
                if (obj[key] !== undefined) {
                    const subTree = tree[key];
                    
                    // Handle arrays in object
                    if (Array.isArray(obj[key])) {
                        result[key] = this._processArray(obj[key], subTree);
                    }
                    // Handle nested objects
                    else if (obj[key] && typeof obj[key] === 'object') {
                        result[key] = this._processObject(obj[key], subTree);
                    }
                    // Handle primitives
                    else {
                        result[key] = obj[key];
                    }
                }
            });
            
            return result;
        }
        
        return obj;
    };

    fieldSelectionMiddleware = (req, res, next) => {
        req.selectedFields = req.headers['x-fields'] || req.query.fields;
        next();
    };
}

module.exports = new FieldSelector();