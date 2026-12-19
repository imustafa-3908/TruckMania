const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { logAudit } = require('../utils/audit');

const register = async (req, res) => {
  const { full_name, email, password, role, phone, company_name, company_type } = req.body;
  if (!full_name || !email || !password) {
    return res.status(400).json({ error: 'full_name, email, and password are required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let companyId = null;
    if (company_name) {
      const compRes = await client.query(
        `INSERT INTO companies (name, company_type, verified)
         VALUES ($1, $2, FALSE) RETURNING id`,
        [company_name, company_type || (role === 'fleet_company' ? 'fleet' : 'shipper')]
      );
      companyId = compRes.rows[0].id;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userRes = await client.query(
      `INSERT INTO users (company_id, full_name, email, password_hash, role, phone)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, company_id, full_name, email, role, phone`,
      [companyId, full_name, email.toLowerCase(), passwordHash, role || 'shipper', phone || null]
    );

    await client.query('COMMIT');
    const user = userRes.rows[0];
    await logAudit(user.id, 'user', user.id, 'REGISTER', { role: user.role });

    const token = jwt.sign(
      { id: user.id, role: user.role, company_id: user.company_id, full_name: user.full_name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({ token, user });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') return res.status(409).json({ error: 'Email already exists' });
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, company_id: user.company_id, full_name: user.full_name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        company_id: user.company_id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { register, login };
