const express = require('express');
const router = express.Router();
const QueryController = require('../controllers/query.controller');
const { auth, role } = require('../middlewares/auth');
const { validateSearch, validateSort, validateQuery } = require('../validation/query');

router.use(auth, role('admin', 'accountant'))

// Search API for all entities
router.post('/search/:entity', 
    [validateSearch], 
    QueryController.search
);

// Sort API for all entities
router.post('/sort/:entity', 
    [validateSort], 
    QueryController.sort
);

// Mixed search and sort API
router.post('/query/:entity', 
    [validateQuery], 
    QueryController.query
);

// System summary API
router.get('/summary', 
    QueryController.getSystemSummary
);

module.exports = router;