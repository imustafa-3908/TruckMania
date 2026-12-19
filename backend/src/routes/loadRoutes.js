const router = require('express').Router();
const { authenticate } = require('../middleware/authMiddleware');
const { listLoads, createLoad, submitBid, awardBid } = require('../controllers/loadController');
router.get('/', authenticate, listLoads);
router.post('/', authenticate, createLoad);
router.post('/:loadId/bids', authenticate, submitBid);
router.post('/:loadId/bids/:bidId/award', authenticate, awardBid);
module.exports = router;
