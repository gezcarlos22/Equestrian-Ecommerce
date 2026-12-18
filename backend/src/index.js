import 'dotenv/config';
import app from './server.js';
import pool from './config/db.js';

const PORT = Number(process.env.PORT) || 3001;

async function start() {
  // Verify DB connectivity before accepting traffic
  try {
    await pool.query('SELECT 1');
    console.log('✔ PostgreSQL connected');
  } catch (err) {
    console.error('✖ Cannot connect to PostgreSQL:', err.message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`✔ Server running on http://localhost:${PORT}`);
  });
}

start();
