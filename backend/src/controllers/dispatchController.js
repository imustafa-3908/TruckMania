const pool = require('../config/db');
const { logAudit } = require('../utils/audit');

const listDispatches = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT d.*, l.origin, l.destination, l.cargo_type, l.weight_tons, l.status AS load_status,
              t.registration_no, t.truck_type, dr.full_name AS driver_name
       FROM dispatches d
       JOIN loads l ON l.id = d.load_id
       LEFT JOIN trucks t ON t.id = d.truck_id
       LEFT JOIN drivers dr ON dr.id = d.driver_id
       ORDER BY d.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const assignDispatch = async (req, res) => {
  const { load_id, truck_id, driver_id, agreed_rate } = req.body;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const loadRes = await client.query('SELECT * FROM loads WHERE id = $1', [load_id]);
    const truckRes = await client.query('SELECT * FROM trucks WHERE id = $1', [truck_id]);
    const driverRes = await client.query('SELECT * FROM drivers WHERE id = $1', [driver_id]);

    const load = loadRes.rows[0];
    const truck = truckRes.rows[0];
    const driver = driverRes.rows[0];
    if (!load || !truck || !driver) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Load, truck, or driver not found' });
    }

    const today = new Date().toISOString().slice(0, 10);
    const blocks = [];
    if (truck.insurance_expiry < today) blocks.push('Truck insurance expired');
    if (truck.fitness_expiry < today) blocks.push('Truck fitness certificate expired');
    if (truck.permit_expiry < today) blocks.push('Truck permit expired');
    if (driver.license_expiry < today) blocks.push('Driver license expired');
    if (truck.status !== 'Available') blocks.push(`Truck is currently ${truck.status}`);
    if (driver.shift_status !== 'Available') blocks.push(`Driver is currently ${driver.shift_status}`);
    if (Number(truck.capacity_tons) < Number(load.weight_tons)) {
      blocks.push(`Truck capacity (${truck.capacity_tons}t) < load weight (${load.weight_tons}t)`);
    }

    if (blocks.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Dispatch blocked', reasons: blocks });
    }

    const dispRes = await client.query(
      `INSERT INTO dispatches (load_id, truck_id, driver_id, dispatcher_id, agreed_rate)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [load_id, truck_id, driver_id, req.user.id, agreed_rate || load.suggested_rate]
    );

    await client.query(`UPDATE loads SET status = 'Assigned' WHERE id = $1`, [load_id]);
    await client.query(`UPDATE trucks SET status = 'Booked' WHERE id = $1`, [truck_id]);
    await client.query(`UPDATE drivers SET shift_status = 'On Trip' WHERE id = $1`, [driver_id]);

    await client.query('COMMIT');
    await logAudit(req.user.id, 'dispatch', dispRes.rows[0].id, 'ASSIGN_DISPATCH', { load_id, truck_id, driver_id });
    res.status(201).json(dispRes.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
};

const updateTripStatus = async (req, res) => {
  const { id } = req.params;
  const { status, pickup_proof_url, delivery_proof_url, delivery_recipient } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const dispRes = await client.query('SELECT * FROM dispatches WHERE id = $1', [id]);
    const disp = dispRes.rows[0];
    if (!disp) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Dispatch not found' });
    }

    await client.query(
      `UPDATE dispatches
       SET pickup_proof_url = COALESCE($1, pickup_proof_url),
           delivery_proof_url = COALESCE($2, delivery_proof_url),
           delivery_recipient = COALESCE($3, delivery_recipient),
           delivered_at = CASE WHEN $4 = 'Delivered' THEN NOW() ELSE delivered_at END
       WHERE id = $5`,
      [pickup_proof_url, delivery_proof_url, delivery_recipient, status, id]
    );

    await client.query('UPDATE loads SET status = $1 WHERE id = $2', [status, disp.load_id]);

    if (status === 'Delivered' || status === 'Closed') {
      await client.query(`UPDATE trucks SET status = 'Available' WHERE id = $1`, [disp.truck_id]);
      await client.query(`UPDATE drivers SET shift_status = 'Available' WHERE id = $1`, [disp.driver_id]);
    } else if (status === 'In Transit') {
      await client.query(`UPDATE trucks SET status = 'In Transit' WHERE id = $1`, [disp.truck_id]);
    }

    await client.query('COMMIT');
    await logAudit(req.user.id, 'dispatch', id, 'STATUS_UPDATE', { status });
    res.json({ message: `Trip updated to ${status}` });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
};

const addExpense = async (req, res) => {
  const { id } = req.params;
  const { expense_type, amount, fuel_liters, odometer_km, description } = req.body;
  try {
    const { rows } = await pool.query(
      `INSERT INTO trip_expenses (dispatch_id, expense_type, amount, fuel_liters, odometer_km, description)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [id, expense_type, amount, fuel_liters || null, odometer_km || null, description || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { listDispatches, assignDispatch, updateTripStatus, addExpense };
