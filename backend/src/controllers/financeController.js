const pool = require('../config/db');
const { logAudit } = require('../utils/audit');

const generateInvoice = async (req, res) => {
  const { dispatch_id, accessorial_charges = 0, penalty_amount = 0 } = req.body;
  try {
    const dispRes = await pool.query('SELECT * FROM dispatches WHERE id = $1', [dispatch_id]);
    if (!dispRes.rows[0]) return res.status(404).json({ error: 'Dispatch not found' });

    const freight = Number(dispRes.rows[0].agreed_rate);
    const total = freight + Number(accessorial_charges) - Number(penalty_amount);

    const { rows } = await pool.query(
      `INSERT INTO invoices (dispatch_id, freight_amount, accessorial_charges, penalty_amount, total_amount)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (dispatch_id) DO UPDATE
       SET accessorial_charges = EXCLUDED.accessorial_charges,
           penalty_amount = EXCLUDED.penalty_amount,
           total_amount = EXCLUDED.total_amount
       RETURNING *`,
      [dispatch_id, freight, accessorial_charges, penalty_amount, total]
    );
    await logAudit(req.user.id, 'invoice', rows[0].id, 'GENERATE_INVOICE', { total });
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getSummary = async (req, res) => {
  try {
    const invoices = await pool.query('SELECT * FROM invoices ORDER BY issued_at DESC');
    const expenses = await pool.query(
      `SELECT d.id AS dispatch_id, d.agreed_rate, COALESCE(SUM(e.amount), 0) AS total_expenses
       FROM dispatches d
       LEFT JOIN trip_expenses e ON e.dispatch_id = d.id
       GROUP BY d.id, d.agreed_rate`
    );
    const audit = await pool.query('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 50');

    res.json({
      invoices: invoices.rows,
      profitability: expenses.rows.map((r) => ({
        ...r,
        net_margin: Number(r.agreed_rate) - Number(r.total_expenses),
      })),
      auditLogs: audit.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { generateInvoice, getSummary };
