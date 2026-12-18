import { query, getClient } from '../config/db.js';

// ── Site Config (JSONB key-value store) ───────────────────────

export async function getAllConfig() {
  const { rows } = await query('SELECT key, value, updated_at FROM site_config ORDER BY key');
  return Object.fromEntries(rows.map(r => [r.key, r.value]));
}

export async function getConfigByKey(key) {
  const { rows } = await query(
    'SELECT value FROM site_config WHERE key = $1',
    [key]
  );
  return rows[0]?.value ?? null;
}

// Upsert one or many keys atomically
export async function upsertConfig(updates) {
  // updates: { key: value, ... }
  const client = await getClient();
  try {
    await client.query('BEGIN');
    for (const [key, value] of Object.entries(updates)) {
      await client.query(
        `INSERT INTO site_config (key, value) VALUES ($1, $2)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
        [key, JSON.stringify(value)]
      );
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// ── Payment Methods ───────────────────────────────────────────

export async function listPaymentMethods() {
  const { rows } = await query('SELECT * FROM payment_methods ORDER BY id');
  return rows;
}

export async function togglePaymentMethod(id) {
  const { rows } = await query(
    `UPDATE payment_methods SET enabled = NOT enabled WHERE id = $1 RETURNING *`,
    [id]
  );
  return rows[0] ?? null;
}

export async function updatePaymentMethod(id, data) {
  const allowed = {
    name: data.name, description: data.description,
    enabled: data.enabled, processing_fee: data.processingFee,
  };
  const updates = [];
  const values = [];
  let idx = 1;
  for (const [col, val] of Object.entries(allowed)) {
    if (val !== undefined) { updates.push(`${col} = $${idx++}`); values.push(val); }
  }
  if (!updates.length) return null;
  values.push(id);
  const { rows } = await query(
    `UPDATE payment_methods SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
  return rows[0] ?? null;
}
