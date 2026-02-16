// utils/logCleanup.js
const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');

class LogCleanup {
    constructor(logDir, options = {}) {
        this.logDir = logDir;
        this.maxSizeMB = options.maxSizeMB || 100; // Max 100MB total
        this.maxFiles = options.maxFiles || 50; // Max 50 files
        this.retentionDays = options.retentionDays || 30; // Keep 30 days
    }

    async cleanup() {
        try {
            // Check if directory exists
            if (!fsSync.existsSync(this.logDir)) {
                console.log(`Log directory ${this.logDir} does not exist. Nothing to clean up.`);
                return {
                    totalFiles: 0,
                    totalSizeMB: 0,
                    deleted: 0,
                    remaining: 0,
                    message: 'Log directory does not exist'
                };
            }

            const files = await fs.readdir(this.logDir);
            
            // Filter log files and JSON files (for winston JSON logs)
            const logFiles = files.filter(file => 
                file.endsWith('.log') || 
                file.endsWith('.json') ||
                file.includes('-DATE]') // For daily rotate pattern
            );
            
            if (logFiles.length === 0) {
                console.log('No log files found to clean up.');
                return {
                    totalFiles: 0,
                    totalSizeMB: 0,
                    deleted: 0,
                    remaining: 0,
                    message: 'No log files found'
                };
            }

            // Get file stats with error handling
            const filesWithStats = [];
            for (const file of logFiles) {
                try {
                    const filePath = path.join(this.logDir, file);
                    const stats = await fs.stat(filePath);
                    
                    // Check if it's a file (not directory)
                    if (stats.isFile()) {
                        filesWithStats.push({
                            name: file,
                            path: filePath,
                            size: stats.size,
                            mtime: stats.mtime,
                            age: Date.now() - stats.mtime.getTime()
                        });
                    }
                } catch (err) {
                    console.warn(`Could not read stats for file ${file}:`, err.message);
                    // Continue with other files
                }
            }

            if (filesWithStats.length === 0) {
                console.log('No valid log files to process.');
                return {
                    totalFiles: 0,
                    totalSizeMB: 0,
                    deleted: 0,
                    remaining: 0,
                    message: 'No valid log files to process'
                };
            }

            // Sort by modification time (oldest first)
            filesWithStats.sort((a, b) => a.mtime - b.mtime);

            // Calculate total size
            const totalSize = filesWithStats.reduce((sum, file) => sum + file.size, 0);
            const totalSizeMB = totalSize / (1024 * 1024);

            console.log(`Found ${filesWithStats.length} log files, total size: ${totalSizeMB.toFixed(2)} MB`);

            // Determine which files to delete
            const filesToDelete = [];
            const currentTime = Date.now();
            const retentionMs = this.retentionDays * 24 * 60 * 60 * 1000;

            // First pass: Delete by age (retention days)
            for (const file of filesWithStats) {
                if (file.age > retentionMs) {
                    filesToDelete.push(file);
                    console.log(`Marked for deletion (age ${Math.floor(file.age / (24 * 60 * 60 * 1000))} days): ${file.name}`);
                }
            }

            // Second pass: If still over maxFiles, delete oldest remaining files
            const remainingAfterAge = filesWithStats.filter(f => !filesToDelete.includes(f));
            
            if (remainingAfterAge.length > this.maxFiles) {
                const filesToDeleteForCount = remainingAfterAge
                    .slice(0, remainingAfterAge.length - this.maxFiles);
                
                filesToDelete.push(...filesToDeleteForCount);
                
                filesToDeleteForCount.forEach(file => {
                    console.log(`Marked for deletion (exceeds maxFiles): ${file.name}`);
                });
            }

            // Third pass: If still over size limit, delete more
            const remainingAfterCount = filesWithStats.filter(f => !filesToDelete.includes(f));
            let remainingSize = remainingAfterCount.reduce((sum, file) => sum + file.size, 0);
            let remainingSizeMB = remainingSize / (1024 * 1024);

            if (remainingSizeMB > this.maxSizeMB) {
                // Sort remaining by age (oldest first) for deletion
                const sortedRemaining = [...remainingAfterCount].sort((a, b) => a.mtime - b.mtime);
                
                for (const file of sortedRemaining) {
                    if (remainingSizeMB <= this.maxSizeMB) break;
                    
                    filesToDelete.push(file);
                    remainingSize -= file.size;
                    remainingSizeMB = remainingSize / (1024 * 1024);
                    
                    console.log(`Marked for deletion (exceeds size limit): ${file.name}`);
                }
            }

            // Remove duplicates
            const uniqueFilesToDelete = [];
            const seenPaths = new Set();
            
            for (const file of filesToDelete) {
                if (!seenPaths.has(file.path)) {
                    seenPaths.add(file.path);
                    uniqueFilesToDelete.push(file);
                }
            }

            // Delete files
            let deletedCount = 0;
            let deletionErrors = [];

            for (const file of uniqueFilesToDelete) {
                try {
                    await fs.unlink(file.path);
                    console.log(`✓ Deleted: ${file.name} (${(file.size / (1024 * 1024)).toFixed(2)} MB)`);
                    deletedCount++;
                } catch (err) {
                    deletionErrors.push({ file: file.name, error: err.message });
                    console.error(`✗ Failed to delete ${file.name}:`, err.message);
                }
            }

            // Calculate final stats
            const remainingFiles = filesWithStats.length - deletedCount;
            const finalSizeMB = (totalSize - uniqueFilesToDelete
                .filter(f => !deletionErrors.some(e => e.file === f.name))
                .reduce((sum, f) => sum + f.size, 0)) / (1024 * 1024);

            const result = {
                totalFiles: filesWithStats.length,
                totalSizeMB: totalSizeMB.toFixed(2),
                deleted: deletedCount,
                remaining: remainingFiles,
                finalSizeMB: finalSizeMB.toFixed(2),
                errors: deletionErrors.length > 0 ? deletionErrors : undefined
            };

            console.log(`Cleanup completed:`);
            console.log(`  - Total files: ${result.totalFiles}`);
            console.log(`  - Deleted: ${result.deleted}`);
            console.log(`  - Remaining: ${result.remaining}`);
            console.log(`  - Final size: ${result.finalSizeMB} MB`);
            
            if (deletionErrors.length > 0) {
                console.log(`  - Errors: ${deletionErrors.length}`);
            }

            return result;

        } catch (error) {
            console.error('Log cleanup error:', error);
            throw error;
        }
    }

    // Additional helper method to get current stats without deleting
    async getStats() {
        try {
            if (!fsSync.existsSync(this.logDir)) {
                return { exists: false, message: 'Directory does not exist' };
            }

            const files = await fs.readdir(this.logDir);
            const logFiles = files.filter(file => file.endsWith('.log') || file.endsWith('.json'));
            
            const filesWithStats = [];
            for (const file of logFiles) {
                try {
                    const filePath = path.join(this.logDir, file);
                    const stats = await fs.stat(filePath);
                    
                    if (stats.isFile()) {
                        filesWithStats.push({
                            name: file,
                            size: stats.size,
                            mtime: stats.mtime,
                            age: Date.now() - stats.mtime.getTime()
                        });
                    }
                } catch (err) {
                    // Skip files we can't read
                }
            }

            const totalSize = filesWithStats.reduce((sum, file) => sum + file.size, 0);
            const totalSizeMB = totalSize / (1024 * 1024);

            const oldFiles = filesWithStats.filter(f => 
                f.age > this.retentionDays * 24 * 60 * 60 * 1000
            );

            return {
                totalFiles: filesWithStats.length,
                totalSizeMB: totalSizeMB.toFixed(2),
                oldFilesCount: oldFiles.length,
                overMaxFiles: filesWithStats.length > this.maxFiles,
                overMaxSize: totalSizeMB > this.maxSizeMB,
                files: filesWithStats.map(f => ({
                    name: f.name,
                    sizeMB: (f.size / (1024 * 1024)).toFixed(3),
                    ageDays: Math.floor(f.age / (24 * 60 * 60 * 1000))
                }))
            };
        } catch (error) {
            console.error('Error getting log stats:', error);
            throw error;
        }
    }
}

module.exports = LogCleanup;