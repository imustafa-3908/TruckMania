const router = require('express').Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const { getFeed } = require('../controllers/adminController');

router.get('/feed', requireAuth, requireRole('admin'), getFeed);

const users = require('../controllers/adminUsersController');
const admin = [requireAuth, requireRole('admin')];
router.get('/users', admin, users.listUsers);
router.post('/users', admin, users.addAdmin);
router.patch('/users/:id/role', admin, users.changeRole);
router.delete('/users/:id', admin, users.removeUser);

module.exports = router;