const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ status: 'ok', time: result.rows[0].now });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/fleet', require('./routes/fleetRoutes'));
app.use('/api/loads', require('./routes/loadRoutes'));
app.use('/api/dispatches', require('./routes/dispatchRoutes'));
app.use('/api/finance', require('./routes/financeRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Truck Mania API running on port ${PORT}`));
