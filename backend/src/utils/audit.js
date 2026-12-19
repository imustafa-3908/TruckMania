const pool = require('../config/db');

async function logAudit(actorId, entityType, entityId, action, details = {}) {
  try {
    await pool.query(
      `INSERT INTO audit_logs (actor_id, entity_type, entity_id, action, details)
       VALUES ($1, $2, $3, $4, $5)`,
      [actorId || null, entityType, entityId || null, action, JSON.stringify(details)]
    );
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
}

module.exports = { logAudit };
