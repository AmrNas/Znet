const Message = require('../models/Message');
const whatsappService = require('../utils/whatsappService');
const { logger } = require('../utils/logger');

// Background message sending function
const sendMessagesInBatches = async (messageId, users, messageText, options) => {
    const {
        batchSize = 10,
        delayBetweenBatches = 30000,
        totalTime = 5 * 60 * 1000
    } = options;
    
    const batches = [];

    for (let i = 0; i < users.length; i += batchSize) {
        batches.push(users.slice(i, i + batchSize));
    }
    
    const totalBatches = batches.length;
    const calculatedDelay = Math.max(delayBetweenBatches, totalTime / totalBatches);
    
    logger.info(`Starting to send message ${messageId} in ${totalBatches} batches, delay: ${calculatedDelay}ms`);
    
    let sentCount = 0;
    let failedCount = 0;
    
    // Process batches sequentially with delays
    for (let i = 0; i < batches.length; i++) {
        const batch = batches[i];
        
        try {
            // Wait before processing this batch (except first batch)
            if (i > 0) {
                await new Promise(resolve => setTimeout(resolve, calculatedDelay));
            }
            
            logger.info(`Processing batch ${i + 1}/${totalBatches} for message ${messageId}`);
            
            // Send messages in this batch
            const results = await Promise.allSettled(
                batch.map(async (user) => {
                    try {
                        const sent = await whatsappService.sendMessage(user.phone, messageText);

                        return {
                            userId: user._id,
                            phone: user.phone,
                            success: sent,
                            error: sent ? null : 'Failed to send'
                        };
                    } catch (error) {
                        return {
                            userId: user._id,
                            phone: user.phone,
                            success: false,
                            error: error.message
                        };
                    }
                })
            );
            
            // Update counts
            const batchSuccess = results.filter(r => r.value?.success).length;
            const batchFail = results.filter(r => !r.value?.success).length;
            
            sentCount += batchSuccess;
            failedCount += batchFail;
            
            // Update message in database
            await Message.findByIdAndUpdate(messageId, {
                $inc: {
                    sentCount: batchSuccess,
                    failedCount: batchFail
                }
            }); 
            
            logger.info(`Batch ${i + 1}/${totalBatches} completed: ${batchSuccess} sent, ${batchFail} failed`);
        } catch (error) {
            logger.error(`Error processing batch ${i + 1} for message ${messageId}:`, error);
            
            // Mark entire batch as failed
            failedCount += batch.length;
            await Message.findByIdAndUpdate(messageId, {
                $inc: { failedCount: batch.length }
            }); 
        }
    }
    
    // Update final status
    await Message.findByIdAndUpdate(messageId, {
        status: 'completed',
        completedAt: new Date()
    }); 
    
    logger.info(`Message ${messageId} sending completed: ${sentCount} sent, ${failedCount} failed`);
};

module.exports = sendMessagesInBatches;