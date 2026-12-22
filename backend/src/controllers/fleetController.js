const pool = require('../config/db');

const LEVELS = ['Newbie', 'Professional', 'Lead driver', 'Dispatcher'];
const STATUS = { available: 'Available', assigned: 'Assigned', in_transit: 'On route', maintenance: 'Maintenance' };
// $1 = company id, $2 = user id
const OWNED = '(t.company_id=$1 OR t.owner_user_id=$2)';

async function getSummary(req, res) {
  const ids = [req.user.company_id, req.user.id];
  const [company, trucks, drivers, logs] = await Promise.all([
    pool.query('SELECT id, name FROM companies WHERE id=$1', [req.user.company_id]),
    pool.query(`SELECT t.*, (SELECT url FROM truck_photos p WHERE p.truck_id=t.id ORDER BY p.id DESC LIMIT 1) AS image
                FROM trucks t WHERE ${OWNED} ORDER BY t.id DESC`, ids),
    pool.query(
      `SELECT id::text AS id, full_name, email, avatar, driver_level, 'active' AS status, NULL::bigint AS enrollment_id
         FROM users WHERE company_id=$1 AND id<>$2
       UNION ALL
       SELECT 'e'||e.id, u.full_name, u.email, u.avatar, u.driver_level, 'pending', e.id
         FROM driver_enrollments e JOIN users u ON u.id=e.driver_id
         WHERE e.target_company_id=$1 AND e.status='pending'`, ids),
    pool.query(`SELECT m.*, to_char(m.serviced_at,'Mon DD') AS day FROM truck_maintenance_logs m
                JOIN trucks t ON t.id=m.truck_id WHERE ${OWNED} ORDER BY m.serviced_at DESC`, ids),
  ]);
  res.json({
    fleet: company.rows[0] || null,
    trucks: trucks.rows.map((t) => ({
      id: t.id, unit: t.unit_number || `TRK-${t.id}`, name: t.make_model, plate: t.plate_number,
      mileage: `${t.mileage_km.toLocaleString('en-PK')} km`, status: STATUS[t.status], image: t.image,
    })),
    drivers: drivers.rows.map((d) => ({
      id: d.id, fullName: d.full_name, email: d.email, avatar: d.avatar, driverLevel: d.driver_level,
      status: d.status, enrollmentId: d.enrollment_id,
    })),
    maintenance: logs.rows.map((m) => ({
      id: m.id, truckId: m.truck_id, type: m.service_type, note: m.notes || 'No notes', date: m.day,
      cost: Number(m.cost), status: 'Complete',
    })),
  });
}

async function createTruck(req, res) {
  const b = req.body;
  const plate = String(b.plate || '').trim().toUpperCase();
  const name = String(b.name || '').trim();
  const km = Number(String(b.mileage || 0).replace(/[,\s]|km/gi, ''));
  if (!plate || !name) return res.status(400).json({ error: 'Plate and truck model are required' });
  if (!Number.isInteger(km) || km < 0 || km > 2e9) return res.status(400).json({ error: 'Mileage must be a whole number of km' });
  try {
    const { rows } = await pool.query(
      `INSERT INTO trucks (owner_user_id, company_id, plate_number, make_model, unit_number, mileage_km)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [req.user.id, req.user.company_id, plate, name, b.unit || null, km]
    );
    res.status(201).json({ truck: rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Plate number already exists' });
    throw err;
  }
}

async function ownsTruck(req) {
  const { rowCount } = await pool.query(`SELECT 1 FROM trucks t WHERE t.id=$3 AND ${OWNED}`,
    [req.user.company_id, req.user.id, req.params.id]);
  return rowCount > 0;
}

async function addTruckPhoto(req, res) {
  const url = String(req.body.url || '').trim();
  if (!/^https?:\/\//i.test(url)) return res.status(400).json({ error: 'Enter a link starting with http:// or https://' });
  if (!(await ownsTruck(req))) return res.status(404).json({ error: 'Truck not found' });
  await pool.query('INSERT INTO truck_photos (truck_id, url) VALUES ($1,$2)', [req.params.id, url]);
  res.status(201).json({ ok: true });
}

async function addMaintenanceLog(req, res) {
  const b = req.body;
  const type = String(b.service_type || '').trim();
  const cost = Number(b.cost || 0);
  if (!type || !(cost >= 0)) return res.status(400).json({ error: 'Service type and a valid cost are required' });
  if (!(await ownsTruck(req))) return res.status(404).json({ error: 'Truck not found' });
  await pool.query('INSERT INTO truck_maintenance_logs (truck_id, service_type, notes, cost) VALUES ($1,$2,$3,$4)',
    [req.params.id, type, b.notes || null, cost]);
  res.status(201).json({ ok: true });
}

async function updateDriver(req, res) {
  const level = req.body.driver_level;
  if (!LEVELS.includes(level)) return res.status(400).json({ error: 'Invalid driver level' });
  const { rowCount } = await pool.query(
    "UPDATE users SET driver_level=$1 WHERE id=$2 AND company_id=$3",
    [level, req.params.driverId, req.user.company_id]
  );
  if (!rowCount) return res.status(404).json({ error: 'Person not found in your fleet' });
  res.json({ ok: true });
}

module.exports = { getSummary, createTruck, addTruckPhoto, addMaintenanceLog, updateDriver };
