const router = require('express').Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const { chooseEnrollment, decideEnrollment } = require('../controllers/enrollmentController');

router.post('/choice', requireAuth, chooseEnrollment);
router.post('/:id/decision', requireAuth, requireRole('fleet_company'), decideEnrollment);

module.exports = router;