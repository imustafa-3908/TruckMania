const fs = require('fs');
const path = require('path');
const pool = require('../config/db');
const { seedAdmin } = require('./seedAdmin');

async function initDb() {
  const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
  const { rows } = await pool.query("SELECT to_regclass('public.users') AS t");
  // schema.sql drops tables, so it only runs on an empty database
  if (!rows[0].t) await pool.query(read('../../schema.sql'));
  await pool.query(read('migrate.sql'));
  await seedAdmin();
}

module.exports = { initDb };
