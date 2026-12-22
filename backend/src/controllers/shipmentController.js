const pool = require('../config/db');

const LABELS = { accepted: 'Accepted by fleet', declined: 'Declined', in_transit: 'In transit', delivered: 'Delivered', cancelled: 'Cancelled' };
const SELECT = `SELECT s.*, to_char(s.pickup_date,'YYYY-MM-DD') AS pickup,
  EXISTS(SELECT 1 FROM shipment_assignments a WHERE a.shipment_id=s.id AND a.decision='accepted'
    AND (a.company_id=$1 OR a.decided_by=$2)) AS mine
  FROM shipments s`;

const canCarry = (u) =>
  (['fleet_company', 'dispatcher'].includes(u.role) && u.company_id) ||
  (u.role === 'driver' && u.driver_mode === 'independent');

async function getShipments(req, res) {
  const u = req.user;
  let where = '';
  if (u.role === 'shipper') where = 'WHERE s.shipper_id=$2';
  else if (u.role !== 'admin') {
    where = `WHERE (s.status='open' AND (s.visibility='public' OR s.target_company_id=$1)
        AND NOT EXISTS(SELECT 1 FROM shipment_assignments d WHERE d.shipment_id=s.id AND d.decision='declined'
          AND (d.company_id=$1 OR d.decided_by=$2)))
      OR EXISTS(SELECT 1 FROM shipment_assignments a WHERE a.shipment_id=s.id AND a.decision='accepted'
          AND (a.company_id=$1 OR a.decided_by=$2 OR a.driver_id=$2))`;
  }
  const { rows } = await pool.query(`${SELECT} ${where} ORDER BY s.created_at DESC`, [u.company_id, u.id]);
  res.json({
    shipments: rows.map((s) => ({
      id: s.id,
      cargo: s.cargo_type,
      origin: s.origin,
      destination: s.destination,
      status: s.status === 'open' ? (s.visibility === 'direct' ? 'Awaiting fleet' : 'Open marketplace') : LABELS[s.status],
      pickupDate: s.pickup,
      value: s.declared_value === null ? null : Number(s.declared_value),
      weightKg: s.weight_kg === null ? null : Number(s.weight_kg),
      notes: s.notes,
      canDecide: s.status === 'open' && !!canCarry(u),
      nextStatus: s.mine ? { accepted: 'in_transit', in_transit: 'delivered' }[s.status] || null : null,
    })),
  });
}

async function createShipment(req, res) {
  const b = req.body;
  const origin = String(b.origin || '').trim();
  const destination = String(b.destination || '').trim();
  const cargo = String(b.cargo_type || '').trim();
  if (!origin || !destination || !cargo) return res.status(400).json({ error: 'Origin, destination and cargo are required' });
  if (Number(b.weight_kg) < 0 || Number(b.declared_value) < 0) return res.status(400).json({ error: 'Weight and value cannot be negative' });
  const fleetId = b.fleet_id || null;
  const { rows } = await pool.query(
    `INSERT INTO shipments (shipper_id, target_company_id, visibility, origin, destination, cargo_type, pickup_date, weight_kg, declared_value, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
    [req.user.id, fleetId, fleetId ? 'direct' : 'public', origin, destination, cargo,
      b.pickup_date || null, b.weight_kg || null, b.declared_value || null, b.notes || null]
  );
  if (fleetId) {
    await pool.query(
      `INSERT INTO notifications (recipient_user_id, category, title, payload)
       SELECT id, 'shipment', 'New direct load request', $2::jsonb FROM users WHERE company_id=$1 AND role IN ('fleet_company','dispatcher')`,
      [fleetId, JSON.stringify({ message: `${cargo}: ${origin} to ${destination}` })]
    );
  }
  res.status(201).json({ shipment: rows[0] });
}

async function decideShipment(req, res) {
  const u = req.user;
  const map = { accept: 'accepted', accepted: 'accepted', decline: 'declined', declined: 'declined' };
  const decision = map[req.body.decision];
  if (!decision) return res.status(400).json({ error: 'Decision must be accept or decline' });
  if (!canCarry(u)) return res.status(403).json({ error: 'Join a fleet (or enroll your own truck) before taking loads' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query('SELECT * FROM shipments WHERE id=$1 FOR UPDATE', [req.params.id]);
    const s = rows[0];
    let fail = null;
    if (!s) fail = [404, 'Shipment not found'];
    else if (s.status !== 'open') fail = [409, 'This load has already been taken or closed'];
    else if (s.visibility === 'direct' && s.target_company_id !== u.company_id) fail = [403, 'This load was sent to another fleet'];
    if (fail) {
      await client.query('ROLLBACK');
      return res.status(fail[0]).json({ error: fail[1] });
    }
    // Declining a public load only hides it for you
    if (decision === 'accepted' || s.visibility === 'direct') {
      await client.query('UPDATE shipments SET status=$1 WHERE id=$2', [decision, s.id]);
    }
    await client.query(
      'INSERT INTO shipment_assignments (shipment_id, company_id, driver_id, decided_by, decision) VALUES ($1,$2,$3,$4,$5)',
      [s.id, u.company_id, u.role === 'driver' ? u.id : null, u.id, decision]
    );
    // A declined public load stays open, so the shipper is not alerted
    if (decision === 'accepted' || s.visibility === 'direct') await client.query(
      "INSERT INTO notifications (recipient_user_id, category, title, payload) VALUES ($1,'shipment',$2,$3::jsonb)",
      [s.shipper_id, `Load ${decision}`, JSON.stringify({ message: `${s.cargo_type}: ${s.origin} to ${s.destination}` })]
    );
    await client.query('COMMIT');
    res.json({ ok: true });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function updateStatus(req, res) {
  const u = req.user;
  const from = { in_transit: 'accepted', delivered: 'in_transit' }[req.body.status];
  if (!from) return res.status(400).json({ error: 'Invalid status' });
  const { rowCount } = await pool.query(
    `UPDATE shipments s SET status=$1 WHERE id=$2 AND status=$3 AND EXISTS(
       SELECT 1 FROM shipment_assignments a WHERE a.shipment_id=s.id AND a.decision='accepted'
       AND (a.company_id=$4 OR a.decided_by=$5))`,
    [req.body.status, req.params.id, from, u.company_id, u.id]
  );
  if (!rowCount) return res.status(409).json({ error: 'You cannot update this load' });
  res.json({ ok: true });
}

module.exports = { getShipments, createShipment, decideShipment, updateStatus };
