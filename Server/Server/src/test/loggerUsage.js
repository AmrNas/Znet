// In any file
const { logger } = require('../utils/logger');

// Different log levels
logger.error('Error message with context', { userId: 123, action: 'login' });
logger.warn('Warning message');
logger.info('Info message');
logger.debug('Debug message');
logger.http('HTTP request log');
