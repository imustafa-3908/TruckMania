const router = require('express').Router();
const { authenticate } = require('../middleware/authMiddleware');
const { generateInvoice, getSummary } = require('../controllers/financeController');
router.get('/summary', authenticate, getSummary);
router.post('/invoices', authenticate, generateInvoice);
module.exports = router;
