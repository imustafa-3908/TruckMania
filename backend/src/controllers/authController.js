const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const { toUser } = require('../utils/user');

const ALLOWED_SIGNUP_ROLES = ['shipper', 'fleet_company', 'dispatcher', 'driver', 'trucks'];

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, company_id: user.company_id },
    process.env.JWT_SECRET || 'dev-secret-change-me',
    { expiresIn: '7d' }
  );
}

async function register(req, res, next) {
  const body = req.body || {};
  const username = body.username;
  const full_name = body.full_name ?? body.fullName;
  const email = body.email;
  const password = body.password;
  const role = body.role || 'shipper';
  const phone = body.phone;
  const company_name = body.company_name ?? body.companyName;
  const company_type = body.company_type ?? body.companyType;

  if (!username || !full_name || !email || !password) {
    return res.status(400).json({ error: 'username, full_name, email, and password are required' });
  }
  if (!ALLOWED_SIGNUP_ROLES.includes(role)) {
    return res.status(400).json({ error: 'Invalid role' });
  }

  if (String(password).length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }
  const fleetId = ['driver', 'dispatcher'].includes(role) ? body.fleet_id : null;
  const personalTruck = role === 'driver' && body.personal_truck === true;
  if (role === 'driver' && !fleetId && !personalTruck) {
    return res.status(400).json({ error: 'Choose a fleet or Personal truck' });
  }

  if (role === 'dispatcher' && !fleetId) {
    return res.status(400).json({ error: 'Choose the fleet you dispatch for' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let companyId = null;
    const companyName = String(company_name || '').trim() || (role === 'fleet_company' ? `${full_name} Transport` : '');
    if (companyName && ['fleet_company', 'shipper'].includes(role)) {
      const resolvedType = company_type || (role === 'fleet_company' ? 'fleet' : 'shipper');
      const compRes = await client.query(
        `INSERT INTO companies (name, company_type, verified)
         VALUES ($1, $2, FALSE) RETURNING id`,
        [companyName, resolvedType]
      );
      companyId = compRes.rows[0].id;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userRes = await client.query(
      `INSERT INTO users (company_id, username, full_name, email, password_hash, phone, role)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, company_id, username, full_name, email, phone, avatar_url, role, driver_mode`,
      [
        companyId,
        String(username).trim().toLowerCase(),
        String(full_name).trim(),
        String(email).trim().toLowerCase(),
        passwordHash,
        phone || null,
        role,
      ]
    );

    const user = userRes.rows[0];
    if (personalTruck) {
      await client.query("UPDATE users SET driver_mode='independent' WHERE id=$1", [user.id]);
      user.driver_mode = 'independent';
      await client.query("INSERT INTO driver_enrollments (driver_id, choice, status) VALUES ($1,'personal_truck','enrolled')", [user.id]);
    } else if (fleetId) {
      await client.query("INSERT INTO driver_enrollments (driver_id, choice, target_company_id) VALUES ($1,'fleet_company',$2)", [user.id, fleetId]);
      await client.query(
        `INSERT INTO notifications (recipient_user_id, category, title, payload)
         SELECT id, 'enrollment', 'Team join request', $2::jsonb FROM users WHERE company_id=$1 AND role='fleet_company'`,
        [fleetId, JSON.stringify({ message: `${user.full_name} wants to join as ${role}. Review it under People.` })]
      );
    }
    if (role === 'driver') {
      await client.query(
        `INSERT INTO notifications (recipient_role, category, title, payload)
         VALUES ('admin', 'alert', 'New driver registered', $1::jsonb)`,
        [JSON.stringify({ driver_id: user.id, username: user.username })]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({
      token: signToken(user),
      user: toUser(user),
    });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Username or email already exists' });
    }
    next(err);
  } finally {
    client.release();
  }
}

async function login(req, res, next) {
  const body = req.body || {};
  const identifier = String(body.email || body.login || body.identifier || body.username || '').trim().toLowerCase();
  const password = body.password;

  if (!identifier || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }

  try {
    const { rows } = await pool.query(
      'SELECT * FROM users WHERE email = $1 OR username = $1',
      [identifier]
    );
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const safeUser = {
      id: user.id,
      company_id: user.company_id,
      username: user.username,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      avatar_url: user.avatar_url,
      role: user.role,
      driver_mode: user.driver_mode,
    };

    const requiresEnrollmentChoice = user.role === 'driver' && !user.driver_mode;
    res.json({ token: signToken(safeUser), user: toUser({ ...safeUser, avatar: user.avatar }), requiresEnrollmentChoice });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };
