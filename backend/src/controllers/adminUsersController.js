const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const ROLES = ['shipper', 'fleet_company', 'dispatcher', 'driver', 'trucks', 'admin'];
// Loads carried by a user (or their company) in the given statuses
const carried = (statuses) => `(SELECT COUNT(DISTINCT s.id)::int FROM shipments s JOIN shipment_assignments a ON a.shipment_id=s.id
  WHERE a.decision='accepted' AND s.status IN (${statuses}) AND (a.company_id=u.company_id OR a.driver_id=u.id OR a.decided_by=u.id))`;
const sent = (where) => `(SELECT COUNT(*)::int FROM shipments WHERE shipper_id=u.id ${where})`;

async function listUsers(req, res) {
  const { rows } = await pool.query(
    `SELECT u.id, u.full_name AS "fullName", u.username, u.email, u.role, c.name AS company,
       ${carried("'delivered'")} AS delivered, ${carried("'accepted','in_transit'")} AS "inLoad",
       (SELECT COUNT(*)::int FROM trucks t WHERE t.company_id=u.company_id OR t.owner_user_id=u.id OR t.assigned_driver_id=u.id) AS trucks,
       ${sent('')} AS "sentTotal", ${sent("AND status='open'")} AS "sentOpen",
       ${sent("AND status IN ('accepted','in_transit')")} AS "sentActive", ${sent("AND status='delivered'")} AS "sentDelivered"
     FROM users u LEFT JOIN companies c ON c.id=u.company_id WHERE u.id<>$1 ORDER BY u.role, u.full_name`,
    [req.user.id]
  );
  res.json({ users: rows });
}

async function addAdmin(req, res) {
  const b = req.body;
  const name = String(b.full_name || '').trim();
  const username = String(b.username || '').trim().toLowerCase();
  const email = String(b.email || '').trim().toLowerCase();
  if (!name || !username || !email || String(b.password || '').length < 8) {
    return res.status(400).json({ error: 'Fill every field; password needs 8+ characters' });
  }
  try {
    await pool.query("INSERT INTO users (username, full_name, email, password_hash, role) VALUES ($1,$2,$3,$4,'admin')",
      [username, name, email, await bcrypt.hash(b.password, 10)]);
    res.status(201).json({ ok: true });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Username or email already exists' });
    throw err;
  }
}

const reopen = "UPDATE shipments SET status='open', visibility='public', target_company_id=NULL WHERE ";

// Frees a person's work before they are removed or moved out of a fleet
async function release(db, user) {
  const last = user.company_id && !(await db.query('SELECT 1 FROM users WHERE company_id=$1 AND id<>$2 LIMIT 1', [user.company_id, user.id])).rowCount;
  await db.query(reopen + `status IN ('accepted','in_transit') AND id IN (SELECT shipment_id FROM shipment_assignments
      WHERE decision='accepted' AND (driver_id=$1 OR company_id=$2 OR (company_id IS NULL AND decided_by=$1)))`,
    [user.id, last ? user.company_id : null]);
  await db.query("UPDATE trucks SET assigned_driver_id=NULL, status='available' WHERE assigned_driver_id=$1", [user.id]);
  if (last) {
    await db.query(reopen + "target_company_id=$1 AND status='open'", [user.company_id]);
    await db.query('DELETE FROM companies WHERE id=$1', [user.company_id]);
  }
}

async function withUser(req, res, work) {
  if (String(req.params.id) === String(req.user.id)) return res.status(400).json({ error: 'You cannot change your own account here' });
  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    const { rows } = await db.query('SELECT * FROM users WHERE id=$1 FOR UPDATE', [req.params.id]);
    if (!rows[0]) {
      await db.query('ROLLBACK');
      return res.status(404).json({ error: 'User not found' });
    }
    await work(db, rows[0]);
    await db.query('COMMIT');
    res.json({ ok: true });
  } catch (err) {
    await db.query('ROLLBACK');
    throw err;
  } finally {
    db.release();
  }
}

async function changeRole(req, res) {
  const role = req.body.role;
  if (!ROLES.includes(role)) return res.status(400).json({ error: 'Invalid role' });
  await withUser(req, res, async (db, user) => {
    if (role === user.role) return;
    const staff = ['fleet_company', 'dispatcher'];
    let companyId = user.company_id;
    // Fleet owners and dispatchers keep their company when swapping between those two roles
    if (!(staff.includes(role) && staff.includes(user.role))) {
      await release(db, user);
      companyId = null;
    }
    if (role === 'fleet_company' && !companyId) {
      const c = await db.query("INSERT INTO companies (name, company_type) VALUES ($1,'fleet') RETURNING id", [`${user.full_name} Transport`]);
      companyId = c.rows[0].id;
    }
    if (role === 'fleet_company') await db.query('UPDATE trucks SET company_id=$1 WHERE owner_user_id=$2 AND company_id IS NULL', [companyId, user.id]);
    await db.query("UPDATE driver_enrollments SET status='declined' WHERE driver_id=$1 AND status='pending'", [user.id]);
    await db.query('UPDATE users SET role=$1, company_id=$2, driver_mode=$3, updated_at=NOW() WHERE id=$4',
      [role, companyId, role === 'driver' ? 'independent' : null, user.id]);
  });
}

async function removeUser(req, res) {
  await withUser(req, res, async (db, user) => {
    await release(db, user);
    await db.query('DELETE FROM trucks WHERE owner_user_id=$1 AND company_id IS NULL', [user.id]);
    await db.query('DELETE FROM users WHERE id=$1', [user.id]);
  });
}

module.exports = { listUsers, addAdmin, changeRole, removeUser };
