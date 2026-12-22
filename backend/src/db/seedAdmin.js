const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!email || !password) {
    console.warn('Admin seed skipped: SEED_ADMIN_EMAIL or SEED_ADMIN_PASSWORD is missing in .env');
    return;
  }

  const username = (process.env.SEED_ADMIN_USERNAME || 'admin').trim();
  const fullName = (process.env.SEED_ADMIN_NAME || 'TruckMania Admin').trim();
  const passwordHash = await bcrypt.hash(password, 10);

  await pool.query(
    `INSERT INTO users (username, full_name, email, password_hash, role)
     VALUES ($1, $2, $3, $4, 'admin')
     ON CONFLICT DO NOTHING`,
    [username, fullName, email, passwordHash]
  );
}

module.exports = { seedAdmin };

if (require.main === module) {
  seedAdmin()
    .then(async () => {
      console.log('Admin seed check complete');
      await pool.end();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error(err);
      await pool.end().catch(() => {});
      process.exit(1);
    });
}
