require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const shipmentRoutes = require('./routes/shipmentRoutes');
const fleetRoutes = require('./routes/fleetRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');
const driverRoutes = require('./routes/driverRoutes');
const adminRoutes = require('./routes/adminRoutes');

const { initDb } = require('./db/init');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

function toSnakeCase(key) {
  return key.replace(/([A-Z])/g, '_$1').toLowerCase();
}

function normalizeBodyKeys(req, _res, next) {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    const normalized = { ...req.body };
    for (const [key, value] of Object.entries(req.body)) {
      const snake = toSnakeCase(key);
      if (!(snake in normalized)) {
        normalized[snake] = value;
      }
    }
    req.body = normalized;
  } else {
    req.body = {};
  }
  next();
}

app.use('/api', normalizeBodyKeys);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/fleet', fleetRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/driver', driverRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', require('./routes/appRoutes'));

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

initDb()
  .then(() => app.listen(PORT, () => console.log(`TruckMania API running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Database setup failed. Check backend/.env and that PostgreSQL is running:', err.message);
    process.exit(1);
  });
