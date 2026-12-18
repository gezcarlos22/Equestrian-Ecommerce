import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;

const connectionConfig = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL }
  : {
      host:     process.env.DB_HOST     || 'localhost',
      port:     Number(process.env.DB_PORT) || 5432,
      database: process.env.DB_NAME     || 'equestrian_db',
      user:     process.env.DB_USER     || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
    };

const pool = new Pool({
  ...connectionConfig,
  ...(process.env.NODE_ENV === 'production' ? { ssl: true } : {}),
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

pool.on('error', (err) => {
  console.error('Unexpected pg pool error:', err.message);
});

// Convenience: run a query without manually acquiring a client
export const query = (text, params) => pool.query(text, params);

// Convenience: acquire a client for transactions
export const getClient = () => pool.connect();

export default pool;
