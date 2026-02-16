const { body, param, validationResult } = require('express-validator');
const handleValidationErrors = require('../middlewares/validate');

// List of valid entities
const validEntities = [
    'subscribers',
    'free-subscribers',
    'unpaid-subscribers',
    'sections',
    'towers',
    'areas',
    'users',
    'agent-settlements',
    'payments',
    'agents'
];

const validSortEntities = [
    'subscribers',
    'free-subscribers',
    'sections',
    'towers',
    'users',
    'areas',
    'agent-settlements',
    'agents',
    'payments'
];

const validateEntity = [
    param('entity')
        .isString()
        .custom((value) => {
            if (!validEntities.includes(value.toLowerCase())) {
                throw new Error(`Invalid entity. Must be one of: ${validEntities.join(', ')}`);
            }
            return true;
        }),
    handleValidationErrors
];

const validateSortEntity = [
    param('entity')
        .isString()
        .custom((value) => {
            if (!validSortEntities.includes(value.toLowerCase())) {
                throw new Error(`Invalid entity for sorting. Must be one of: ${validSortEntities.join(', ')}`);
            }
            return true;
        }),
    handleValidationErrors
];

const validateSearch = [
    validateEntity[0],
    body('filters')
        .optional()
        .isObject()
        .withMessage('Filters must be an object'),
    body('options.page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page must be a positive integer'),
    body('options.limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100'),
    handleValidationErrors
];

const validateSort = [
    validateSortEntity[0],
    body('sortBy')
        .optional()
        .isString()
        .withMessage('sortBy must be a string'),
    body('order')
        .optional()
        .isIn(['asc', 'desc'])
        .withMessage('Order must be either "asc" or "desc"'),
    body('options.page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page must be a positive integer'),
    body('options.limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100'),
    handleValidationErrors
];

const validateQuery = [
    validateEntity[0],
    body('filters')
        .optional()
        .isObject()
        .withMessage('Filters must be an object'),
    body('sort.field')
        .optional()
        .isString()
        .withMessage('Sort field must be a string'),
    body('sort.order')
        .optional()
        .isIn(['asc', 'desc'])
        .withMessage('Sort order must be either "asc" or "desc"'),
    body('options.page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page must be a positive integer'),
    body('options.limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100'),
    handleValidationErrors
];

const validateSummary = [
    // Currently no body validation needed for GET request
    handleValidationErrors
];

module.exports = {
    validateSearch,
    validateSort,
    validateQuery,
    validateSummary
};