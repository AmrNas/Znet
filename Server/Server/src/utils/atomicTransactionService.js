// utils/atomicTransaction.js
class AtomicTransaction {
    /**
     * Execute operations with rollback capability
     */
    static async execute(operations, rollbacks) {
        const executed = [];
        
        try {
            // Execute all operations
            for (let i = 0; i < operations.length; i++) {
                const result = await operations[i]();
                executed.push({ index: i, result });
            }
            return executed.map(e => e.result);
        } catch (error) {
            // Rollback in reverse order
            for (let i = executed.length - 1; i >= 0; i--) {
                try {
                    await rollbacks[i](executed[i].result);
                } catch (rollbackError) {
                    console.error(`Rollback failed for operation ${i}:`, rollbackError);
                    // Continue rolling back others
                }
            }
            throw error;
        }
    }
}

module.exports = AtomicTransaction;