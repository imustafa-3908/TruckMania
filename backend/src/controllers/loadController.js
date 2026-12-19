const pool = require('../config/db');
const { logAudit } = require('../utils/audit');

const RATE_PER_KM = {
  'Flatbed': 240,
  'Box Truck': 190,
  'Refrigerated': 290,
  'Trailer 40ft': 340,
  'Dumper': 260,
};

const listLoads = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT l.*, c.name AS shipper_name,
        COALESCE(
          json_agg(
            json_build_object(
              'id', b.id, 'fleet_company_id', b.fleet_company_id,
              'fleet_name', fc.name, 'rating', fc.rating,
              'offered_rate', b.offered_rate, 'est_pickup_at', b.est_pickup_at,
              'status', b.status
            )
          ) FILTER (WHERE b.id IS NOT NULL), '[]'
        ) AS bids
       FROM loads l
       LEFT JOIN companies c ON c.id = l.shipper_id
       LEFT JOIN bids b ON b.load_id = l.id
       LEFT JOIN companies fc ON fc.id = b.fleet_company_id
       GROUP BY l.id, c.name
       ORDER BY l.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createLoad = async (req, res) => {
  const {
    origin, destination, cargo_type, weight_tons, dimensions,
    required_truck_type, distance_km, pickup_window_start, delivery_window_end
  } = req.body;

  const km = Number(distance_km || 100);
  const perKm = RATE_PER_KM[required_truck_type] || 220;
  const suggestedRate = Math.round(km * perKm + Number(weight_tons || 1) * 850);

  try {
    const { rows } = await pool.query(
      `INSERT INTO loads
       (shipper_id, created_by, origin, destination, cargo_type, weight_tons,
        dimensions, required_truck_type, distance_km, suggested_rate,
        pickup_window_start, delivery_window_end, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'Posted') RETURNING *`,
      [
        req.user.company_id, req.user.id, origin, destination, cargo_type,
        weight_tons, dimensions || null, required_truck_type, km, suggestedRate,
        pickup_window_start || null, delivery_window_end || null
      ]
    );
    await logAudit(req.user.id, 'load', rows[0].id, 'CREATE_LOAD', { origin, destination });
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const submitBid = async (req, res) => {
  const { loadId } = req.params;
  const { offered_rate, est_pickup_at, notes } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const bidRes = await client.query(
      `INSERT INTO bids (load_id, fleet_company_id, offered_rate, est_pickup_at, notes)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [loadId, req.user.company_id, offered_rate, est_pickup_at || null, notes || null]
    );
    await client.query(
      `UPDATE loads SET status = 'Bidding' WHERE id = $1 AND status = 'Posted'`,
      [loadId]
    );
    await client.query('COMMIT');
    await logAudit(req.user.id, 'bid', bidRes.rows[0].id, 'SUBMIT_BID', { loadId, offered_rate });
    res.status(201).json(bidRes.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
};

const awardBid = async (req, res) => {
  const { loadId, bidId } = req.params;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const bidRes = await client.query(`SELECT * FROM bids WHERE id = $1 AND load_id = $2`, [bidId, loadId]);
    if (!bidRes.rows[0]) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Bid not found' });
    }

    await client.query(`UPDATE bids SET status = 'Accepted' WHERE id = $1`, [bidId]);
    await client.query(`UPDATE bids SET status = 'Rejected' WHERE load_id = $1 AND id <> $2`, [loadId, bidId]);
    await client.query(`UPDATE loads SET status = 'Awarded' WHERE id = $1`, [loadId]);

    await client.query('COMMIT');
    await logAudit(req.user.id, 'load', loadId, 'AWARD_BID', { bidId });
    res.json({ message: 'Bid awarded', bid: bidRes.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
};

module.exports = { listLoads, createLoad, submitBid, awardBid };
