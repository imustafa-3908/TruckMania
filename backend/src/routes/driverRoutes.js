const router = require('express').Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const { getWorkspace } = require('../controllers/driverController');

router.get('/workspace', requireAuth, requireRole('driver', 'trucks', 'admin'), getWorkspace);

module.exports = router;