const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const c = require('../controllers/userController');

router.get('/fleets', c.getFleets); // public: used by the sign-up form
router.get('/notifications', requireAuth, c.getNotifications);
router.patch('/notifications/:id/read', requireAuth, c.markRead);
router.patch('/profile', requireAuth, c.updateMe);

module.exports = router;
