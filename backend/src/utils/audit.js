const pool = require('../config/db');

async function logAudit(actorId, entityType, entityId, action, metadata = {}) {
  try {
    await pool.query(
      `INSERT INTO audit_logs (actor_id, entity_type, entity_id, action, metadata)
       VALUES ($1, $2, $3, $4, $5::jsonb)`,
      [actorId || null, entityType, entityId || null, action, JSON.stringify(metadata || {})]
    );
  } catch (err) {
    // Keep auth/registration non-blocking if audit_logs table isn't created yet
    console.warn('Audit log skipped:', err.message);
  }
}

module.exports = { logAudit };
