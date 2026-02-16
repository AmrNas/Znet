const { default: mongoose } = require("mongoose");

// utils/transaction.js
class Transaction {
    /**
     * Execute operations in a transaction
     * @param {Function} operation - Async function that receives session
     */
    static async execute(operation) {
        const session = await mongoose.startSession();
        
        try {
            session.startTransaction();
            const result = await operation(session);
            await session.commitTransaction();
            return result;
            
        } catch (error) {
            await session.abortTransaction();
            throw error;
        } finally {
            session.endSession();
        }
    }
    
    /**
     * Retry transaction on transient errors
     */
    static async executeWithRetry(operation, maxRetries = 3) {
        let lastError;
        
        for (let i = 0; i < maxRetries; i++) {
            try {
                return await this.execute(operation);
            } catch (error) {
                lastError = error;
                
                // Retry on transient errors
                if (error.errorLabels && error.errorLabels.includes('TransientTransactionError')) {
                    await new Promise(resolve => setTimeout(resolve, 100 * i));
                    continue;
                }
                
                // Don't retry on application errors
                throw error;
            }
        }
        
        throw lastError;
    }
}

module.exports = Transaction;