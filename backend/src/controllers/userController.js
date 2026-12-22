const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { COLUMNS, toUser } = require('../utils/user');

async function getMe(req, res) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM users WHERE id = $1`, [req.user.id]);
  res.json({ user: toUser(rows[0]) });
}

async function updateMe(req, res) {
  const b = req.body;
  const fullName = String(b.full_name || '').trim();
  const username = String(b.username || '').trim().toLowerCase();
  const email = String(b.email || '').trim().toLowerCase();
  if (!fullName || !username || !email) return res.status(400).json({ error: 'Name, username and email are required' });
  if (b.password && b.password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' });
  try {
    const { rows } = await pool.query(
      `UPDATE users SET full_name=$1, username=$2, email=$3, phone=$4, avatar=$5,
         password_hash=COALESCE($6, password_hash), updated_at=NOW()
       WHERE id=$7 RETURNING ${COLUMNS}`,
      [fullName, username, email, b.phone || null, b.avatar || null,
        b.password ? await bcrypt.hash(b.password, 10) : null, req.user.id]
    );
    res.json({ user: toUser(rows[0]), message: 'Profile saved.' });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Username or email already exists' });
    throw err;
  }
}

async function getFleets(_req, res) {
  const { rows } = await pool.query("SELECT id, name FROM companies WHERE company_type='fleet' ORDER BY name");
  res.json({ fleets: rows });
}

async function getNotifications(req, res) {
  const { rows } = await pool.query(
    `SELECT * FROM notifications
     WHERE recipient_user_id=$1 OR ($2='admin' AND recipient_role='admin')
     ORDER BY created_at DESC LIMIT 100`,
    [req.user.id, req.user.role]
  );
  res.json({
    notifications: rows.map((n) => ({
      id: n.id, type: n.category, title: n.title, body: n.payload?.message || '',
      read: n.is_read, createdAt: n.created_at,
    })),
  });
}

async function markRead(req, res) {
  const { rowCount } = await pool.query(
    `UPDATE notifications SET is_read=TRUE
     WHERE id=$1 AND (recipient_user_id=$2 OR ($3='admin' AND recipient_role='admin'))`,
    [req.params.id, req.user.id, req.user.role]
  );
  if (!rowCount) return res.status(404).json({ error: 'Notification not found' });
  res.json({ ok: true });
}

module.exports = { getMe, updateMe, getFleets, getNotifications, markRead };
