import express from 'express';
import pkg from 'pg';

const { Pool } = pkg;

const app = express();
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST || 'car-db',
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || 'admin',
  password: process.env.DB_PASS || 'secret',
  database: process.env.DB_NAME || 'carmarket',
  max: 10,
  idleTimeoutMillis: 30000
});

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'up' });
  } catch (e) {
    res.status(503).json({ status: 'degraded', db: 'down', error: String(e.message || e) });
  }
});

app.get('/api/cars', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM cars ORDER BY id');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: 'DB_ERROR', details: String(e.message || e) });
  }
});

app.get('/api/cars/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM cars WHERE id = $1', [Number(req.params.id)]);
    if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: 'DB_ERROR', details: String(e.message || e) });
  }
});

app.post('/api/cars', async (req, res) => {
  try {
    const { make, model, year, price, seller, phone } = req.body || {};
    if (!make || !model || !year || !price) {
      return res.status(400).json({ error: 'Missing required fields: make, model, year, price' });
    }
    const { rows } = await pool.query(
      'INSERT INTO cars (make, model, year, price, seller, phone) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [make, model, Number(year), Number(price), seller || null, phone || null]
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: 'DB_ERROR', details: String(e.message || e) });
  }
});

const PORT = Number(process.env.PORT) || 8081;
app.listen(PORT, () => console.log(`API listening on ${PORT}`));
