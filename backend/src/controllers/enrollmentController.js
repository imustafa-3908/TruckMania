const pool = require('../config/db');

async function chooseEnrollment(req, res, next) {
  if (req.user.role !== 'driver' && !(req.user.role === 'dispatcher' && req.body.choice === 'fleet_company')) {
    return res.status(403).json({ error: 'Only drivers can submit enrollment choices' });
  }

  const { choice, target_company_id } = req.body;
  if (!['fleet_company', 'personal_truck'].includes(choice)) {
    return res.status(400).json({ error: 'choice must be fleet_company or personal_truck' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    if (choice === 'personal_truck') {
      await client.query(
        `UPDATE users SET driver_mode = 'independent', company_id = NULL, updated_at = NOW()
         WHERE id = $1`,
        [req.user.id]
      );
      const { rows } = await client.query(
        `INSERT INTO driver_enrollments (driver_id, choice, status, reviewed_at)
         VALUES ($1, 'personal_truck', 'enrolled', NOW()) RETURNING *`,
        [req.user.id]
      );
      await client.query(
        `INSERT INTO notifications (recipient_role, category, title, payload)
         VALUES ('admin', 'enrollment', 'Driver enrolled with personal truck', $1::jsonb)`,
        [JSON.stringify({ driver_id: req.user.id, username: req.user.username })]
      );
      await client.query('COMMIT');
      return res.status(201).json({ enrollment: rows[0], driver_mode: 'independent' });
    }

    if (!target_company_id) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'target_company_id is required for fleet_company choice' });
    }

    const { rows } = await client.query(
      `INSERT INTO driver_enrollments (driver_id, choice, target_company_id, status)
       VALUES ($1, 'fleet_company', $2, 'pending') RETURNING *`,
      [req.user.id, target_company_id]
    );

    const { rows: owners } = await client.query(
      `SELECT id FROM users WHERE company_id = $1 AND role = 'fleet_company'`,
      [target_company_id]
    );

    for (const owner of owners) {
      await client.query(
        `INSERT INTO notifications (recipient_user_id, category, title, payload)
         VALUES ($1, 'enrollment', 'Driver enrollment request', $2::jsonb)`,
        [owner.id, JSON.stringify({ enrollment_id: rows[0].id, driver_id: req.user.id })]
      );
    }

    await client.query(
      `INSERT INTO notifications (recipient_role, category, title, payload)
       VALUES ('admin', 'enrollment', 'Pending fleet enrollment request', $1::jsonb)`,
      [JSON.stringify({ enrollment_id: rows[0].id, driver_id: req.user.id, target_company_id })]
    );

    await client.query('COMMIT');
    res.status(201).json({ enrollment: rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
}

async function decideEnrollment(req, res, next) {
  const { decision } = req.body;
  if (!['accepted', 'declined'].includes(decision)) {
    return res.status(400).json({ error: 'decision must be accepted or declined' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `SELECT * FROM driver_enrollments WHERE id = $1 FOR UPDATE`,
      [req.params.id]
    );
    const enrollment = rows[0];
    if (!enrollment) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Enrollment not found' });
    }
    if (enrollment.target_company_id !== req.user.company_id) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'Not authorized for this fleet company' });
    }

    await client.query(
      `UPDATE driver_enrollments
       SET status = $1, reviewed_by = $2, reviewed_at = NOW()
       WHERE id = $3`,
      [decision, req.user.id, enrollment.id]
    );

    if (decision === 'accepted') {
      await client.query(
        `UPDATE users
         SET company_id = $1, driver_mode = CASE WHEN role = 'driver' THEN 'fleet' END, updated_at = NOW()
         WHERE id = $2`,
        [enrollment.target_company_id, enrollment.driver_id]
      );
    }

    if (decision === 'declined') {
      await client.query("UPDATE users SET driver_mode='independent' WHERE id=$1 AND role='driver' AND company_id IS NULL", [enrollment.driver_id]);
    }

    await client.query(
      `INSERT INTO notifications (recipient_user_id, category, title, payload)
       VALUES ($1, 'enrollment', $2, $3::jsonb)`,
      [
        enrollment.driver_id,
        `Fleet enrollment ${decision}`,
        JSON.stringify({ enrollment_id: enrollment.id, company_id: enrollment.target_company_id }),
      ]
    );

    await client.query('COMMIT');
    res.json({ status: decision });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
}

module.exports = { chooseEnrollment, decideEnrollment };
