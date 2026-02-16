// services/CacheService.js
class CacheService {
    constructor() {
        this.cache = new Map();
        this.stats = {
            hits: 0,
            misses: 0,
            sets: 0,
            deletes: 0
        };
    }

    /**
     * Set a value in cache with optional TTL (Time To Live in seconds)
     * @param {string} key - Cache key
     * @param {any} value - Value to cache
     * @param {number} ttl - Time to live in seconds (0 = forever)
     */
    set(key, value, ttl = 0) {
        try {
            const expiresAt = ttl > 0 ? Date.now() + (ttl * 1000) : 0;
            
            this.cache.set(key, {
                value,
                expiresAt,
                createdAt: Date.now()
            });
            
            this.stats.sets++;
            
            // Auto-cleanup for TTL entries
            if (ttl > 0) {
                setTimeout(() => {
                    if (this.has(key) && this.get(key) === null) {
                        this.del(key);
                    }
                }, ttl * 1000);
            }
            
            return true;
        } catch (error) {
            console.error('Cache set error:', error);
            return false;
        }
    }

    /**
     * Get a value from cache
     * @param {string} key - Cache key
     * @returns {any|null} - Cached value or null if not found/expired
     */
    get(key) {
        try {
            if (!this.cache.has(key)) {
                this.stats.misses++;
                return null;
            }

            const entry = this.cache.get(key);
            
            // Check if expired
            if (entry.expiresAt > 0 && Date.now() > entry.expiresAt) {
                this.del(key);
                this.stats.misses++;
                return null;
            }

            this.stats.hits++;
            return entry.value;
        } catch (error) {
            console.error('Cache get error:', error);
            return null;
        }
    }

    /**
     * Check if key exists (and is not expired)
     * @param {string} key - Cache key
     * @returns {boolean}
     */
    has(key) {
        const entry = this.cache.get(key);
        if (!entry) return false;
        
        if (entry.expiresAt > 0 && Date.now() > entry.expiresAt) {
            this.del(key);
            return false;
        }
        
        return true;
    }

    /**
     * Delete a key from cache
     * @param {string} key - Cache key
     */
    del(key) {
        this.cache.delete(key);
        this.stats.deletes++;
        return true;
    }

    /**
     * Clear entire cache
     */
    flush() {
        this.cache.clear();
        this.stats = { hits: 0, misses: 0, sets: 0, deletes: 0 };
        return true;
    }

    /**
     * Get multiple keys at once
     * @param {string[]} keys - Array of cache keys
     * @returns {Object} - Object with key-value pairs
     */
    mget(keys) {
        const result = {};
        keys.forEach(key => {
            result[key] = this.get(key);
        });
        return result;
    }

    /**
     * Set multiple keys at once
     * @param {Object} data - Object with key-value pairs
     * @param {number} ttl - TTL for all keys
     */
    mset(data, ttl = 0) {
        Object.entries(data).forEach(([key, value]) => {
            this.set(key, value, ttl);
        });
        return true;
    }

    /**
     * Get cache statistics
     * @returns {Object} - Cache statistics
     */
    getStats() {
        return {
            ...this.stats,
            size: this.cache.size,
            hitRate: this.stats.hits / (this.stats.hits + this.stats.misses) || 0,
            memoryUsage: this.getMemoryUsage()
        };
    }

    /**
     * Estimate memory usage (approximate)
     * @returns {string} - Formatted memory usage
     */
    getMemoryUsage() {
        let size = 0;
        this.cache.forEach((value, key) => {
            size += key.length * 2; // UTF-16 string
            size += JSON.stringify(value).length * 2;
        });
        
        const units = ['B', 'KB', 'MB', 'GB'];
        let unitIndex = 0;
        while (size >= 1024 && unitIndex < units.length - 1) {
            size /= 1024;
            unitIndex++;
        }
        
        return `${size.toFixed(2)} ${units[unitIndex]}`;
    }

    /**
     * Clean expired entries
     * @returns {number} - Number of cleaned entries
     */
    cleanup() {
        let cleaned = 0;
        const now = Date.now();
        
        this.cache.forEach((entry, key) => {
            if (entry.expiresAt > 0 && now > entry.expiresAt) {
                this.del(key);
                cleaned++;
            }
        });
        
        return cleaned;
    }

    /**
     * Get all cache keys
     * @returns {string[]} - Array of cache keys
     */
    keys() {
        return Array.from(this.cache.keys());
    }

    /**
     * Get cache size
     * @returns {number} - Number of entries in cache
     */
    size() {
        return this.cache.size;
    }
}

// Create singleton instance
const cacheService = new CacheService();

// Export the instance
module.exports = cacheService;