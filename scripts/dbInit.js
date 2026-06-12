const { promises: fs } = require('fs');
const path = require('path');
const { Pool } = require('pg');

require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  database: process.env.DB_NAME || 'expense_tracker',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function run() {
  try {
    const schema = await fs.readFile(path.resolve(__dirname, '..', 'src', 'db', 'schema.sql'), 'utf8');
    await pool.query(schema);
    console.log('Schema created.');

    const seed = await fs.readFile(path.resolve(__dirname, '..', 'src', 'db', 'seed.sql'), 'utf8');
    await pool.query(seed);
    console.log('Seed data inserted.');

    console.log('Database initialized successfully.');
  } catch (err) {
    console.error('db:init failed:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

run();
