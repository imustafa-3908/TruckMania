const pool = require('../config/db');

async function getWorkspace(req, res, next) {
  try {
    const { rows: trucks } = await pool.query(
      `SELECT t.*,
              COALESCE(
                (SELECT json_agg(m ORDER BY m.serviced_at DESC)
                 FROM truck_maintenance_logs m WHERE m.truck_id = t.id),
                '[]'::json
              ) AS maintenance_logs
       FROM trucks t
       WHERE t.assigned_driver_id = $1 OR t.owner_user_id = $1`,
      [req.user.id]
    );

    const { rows: assignments } = await pool.query(
      `SELECT sa.*, s.origin, s.destination, s.cargo_type, s.status AS shipment_status
       FROM shipment_assignments sa
       JOIN shipments s ON s.id = sa.shipment_id
       WHERE sa.driver_id = $1 AND sa.decision = 'accepted'
       ORDER BY sa.decided_at DESC`,
      [req.user.id]
    );

    const { rows: enrollments } = await pool.query(
      `SELECT de.*, c.name AS target_company_name
       FROM driver_enrollments de
       LEFT JOIN companies c ON c.id = de.target_company_id
       WHERE de.driver_id = $1
       ORDER BY de.created_at DESC`,
      [req.user.id]
    );

    res.json({
      driver_mode: req.user.driver_mode,
      company_id: req.user.company_id,
      trucks,
      assignments,
      enrollments,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getWorkspace };