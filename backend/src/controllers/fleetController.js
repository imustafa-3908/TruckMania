const pool = require('../config/db');

const getComplianceAlerts = (row) => {
  const today = new Date();
  const soon = new Date();
  soon.setDate(today.getDate() + 30);

  const checks = [
    ['insurance', row.insurance_expiry],
    ['fitness', row.fitness_expiry],
    ['permit', row.permit_expiry],
  ];

  const expired = [];
  const expiringSoon = [];
  for (const [label, dateVal] of checks) {
    const d = new Date(dateVal);
    if (d < today) expired.push(label);
    else if (d <= soon) expiringSoon.push(label);
  }

  const maintenanceDue =
    row.next_service_km && Number(row.odometer_km) >= Number(row.next_service_km) - 500;

  return { expired, expiringSoon, maintenanceDue, dispatchBlocked: expired.length > 0 };
};

const listTrucks = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT t.*, c.name AS company_name
       FROM trucks t
       LEFT JOIN companies c ON c.id = t.company_id
       ORDER BY t.created_at DESC`
    );
    res.json(rows.map((t) => ({ ...t, compliance: getComplianceAlerts(t) })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createTruck = async (req, res) => {
  const {
    registration_no, truck_type, capacity_tons, odometer_km,
    insurance_expiry, fitness_expiry, permit_expiry, next_service_km, company_id
  } = req.body;

  try {
    const { rows } = await pool.query(
      `INSERT INTO trucks
       (company_id, registration_no, truck_type, capacity_tons, odometer_km,
        insurance_expiry, fitness_expiry, permit_expiry, next_service_km)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [
        company_id || req.user.company_id,
        registration_no, truck_type, capacity_tons, odometer_km || 0,
        insurance_expiry, fitness_expiry, permit_expiry, next_service_km || null
      ]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const listDrivers = async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const { rows } = await pool.query(
      `SELECT d.*, (d.license_expiry < $1) AS license_expired
       FROM drivers d ORDER BY d.created_at DESC`,
      [today]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createDriver = async (req, res) => {
  const { full_name, license_no, license_class, license_expiry, experience_years, company_id } = req.body;
  try {
    const { rows } = await pool.query(
      `INSERT INTO drivers
       (company_id, full_name, license_no, license_class, license_expiry, experience_years)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [company_id || req.user.company_id, full_name, license_no, license_class, license_expiry, experience_years || 0]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { listTrucks, createTruck, listDrivers, createDriver };
