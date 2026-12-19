const router = require('express').Router();
const { authenticate } = require('../middleware/authMiddleware');
const { listDispatches, assignDispatch, updateTripStatus, addExpense } = require('../controllers/dispatchController');
router.get('/', authenticate, listDispatches);
router.post('/', authenticate, assignDispatch);
router.patch('/:id/status', authenticate, updateTripStatus);
router.post('/:id/expenses', authenticate, addExpense);
module.exports = router;
