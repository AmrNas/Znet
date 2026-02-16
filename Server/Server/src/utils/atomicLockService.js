const mongoose = require('mongoose');

/**
 * Atomic lock for critical operations
 * Uses optimistic locking pattern to prevent race conditions
 * 
 * Usage: await withAtomicLock(resourceId, resourceType, async () => { your code });
 */
class AtomicLock {
    /**
     * Create or get a lock for a resource
     */
    static async acquireLock(resourceId, resourceType = 'default', ttl = 30000) {
        const Lock = this.getLockModel();
        const now = new Date();
        
        // Try to create a lock - atomic operation
        try {
            const lock = await Lock.create({
                resourceId: String(resourceId),
                resourceType,
                expiresAt: new Date(now.getTime() + ttl)
            });
            return lock._id;
        } catch (error) {
            // Lock already exists
            const existingLock = await Lock.findOne({
                resourceId: String(resourceId),
                resourceType
            });
            
            // Check if lock is expired
            if (existingLock && existingLock.expiresAt < now) {
                // Remove expired lock and try again
                await Lock.deleteOne({ _id: existingLock._id });
                return this.acquireLock(resourceId, resourceType, ttl);
            }
            
            throw new Error(`Resource ${resourceType}:${resourceId} is locked`);
        }
    }
    
    /**
     * Release a lock
     */
    static async releaseLock(lockId) {
        const Lock = this.getLockModel();
        await Lock.deleteOne({ _id: lockId });
    }
    
    /**
     * Execute a function with atomic lock protection
     */
    static async withLock(resourceId, resourceType, operation, options = {}) {
        const { ttl = 30000, maxRetries = 0, retryDelay = 100 } = options;
        let retries = 0;
        
        while (retries <= maxRetries) {
            try {
                // Try to acquire lock
                const lockId = await this.acquireLock(resourceId, resourceType, ttl);
                
                try {
                    // Execute the operation
                    const result = await operation();
                    
                    // Release lock and return result
                    await this.releaseLock(lockId);
                    return result;
                } catch (error) {
                    // If operation fails, release lock and rethrow
                    await this.releaseLock(lockId);
                    throw error;
                }
            } catch (error) {
                if (retries >= maxRetries) {
                    throw new Error(`Failed to acquire lock after ${maxRetries} retries: ${error.message}`);
                }
                
                retries++;
                if (retryDelay > 0) {
                    await new Promise(resolve => setTimeout(resolve, retryDelay));
                }
            }
        }
    }
    
    /**
     * Lazy load lock model
     */
    static getLockModel() {
        if (!this.lockModel) {
            const lockSchema = new mongoose.Schema({
                resourceId: { type: String, required: true },
                resourceType: { type: String, required: true, default: 'default' },
                expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
                createdAt: { type: Date, default: Date.now }
            }, { collection: 'atomic_locks' });
            
            // Compound index for fast lookups
            lockSchema.index({ resourceId: 1, resourceType: 1 }, { unique: true });
            
            this.lockModel = mongoose.models.AtomicLock || mongoose.model('AtomicLock', lockSchema);
        }
        return this.lockModel;
    }
}

module.exports = AtomicLock;