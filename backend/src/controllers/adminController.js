const pool = require('../config/db');

async function getFeed(req, res, next) {
  try {
    const { rows: notifications } = await pool.query(
      `SELECT * FROM notifications
       WHERE recipient_role = 'admin' OR recipient_user_id = $1
       ORDER BY created_at DESC
       LIMIT 100`,
      [req.user.id]
    );

    const { rows: enrollments } = await pool.query(
      `SELECT de.*, u.username AS driver_username, c.name AS target_company_name
       FROM driver_enrollments de
       JOIN users u ON u.id = de.driver_id
       LEFT JOIN companies c ON c.id = de.target_company_id
       ORDER BY de.created_at DESC
       LIMIT 50`
    );

    res.json({ notifications, enrollments });
  } catch (err) {
    next(err);
  }
}

module.exports = { getFeed };