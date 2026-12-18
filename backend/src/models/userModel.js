import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';

const SALT_ROUNDS = 12;

export async function findByEmail(email) {
  const { rows } = await query(
    'SELECT * FROM users WHERE email = $1',
    [email.toLowerCase().trim()]
  );
  return rows[0] ?? null;
}

export async function findById(id) {
  const { rows } = await query(
    'SELECT id, role, first_name, last_name, email, phone, address, city, postal_code, country, created_at FROM users WHERE id = $1',
    [id]
  );
  return rows[0] ?? null;
}

export async function createUser({ role = 'client', firstName, lastName, email, password, phone = '', address = '', city = '', postalCode = '', country = '' }) {
  const hash = await bcrypt.hash(password, SALT_ROUNDS);
  const { rows } = await query(
    `INSERT INTO users (role, first_name, last_name, email, password_hash, phone, address, city, postal_code, country)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
     RETURNING id, role, first_name, last_name, email, phone, address, city, postal_code, country`,
    [role, firstName.trim(), lastName.trim(), email.toLowerCase().trim(), hash, phone, address, city, postalCode, country]
  );
  return rows[0];
}

export async function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

export async function updateUser(id, fields) {
  const allowed = ['first_name', 'last_name', 'phone', 'address', 'city', 'postal_code', 'country'];
  const updates = [];
  const values = [];
  let idx = 1;

  for (const key of allowed) {
    if (fields[key] !== undefined) {
      updates.push(`${key} = $${idx++}`);
      values.push(fields[key]);
    }
  }
  if (!updates.length) return findById(id);

  updates.push(`updated_at = NOW()`);
  values.push(id);

  const { rows } = await query(
    `UPDATE users SET ${updates.join(', ')} WHERE id = $${idx}
     RETURNING id, role, first_name, last_name, email, phone, address, city, postal_code, country`,
    values
  );
  return rows[0] ?? null;
}

export async function changePassword(id, newPassword) {
  const hash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [hash, id]);
}

export async function listClients() {
  const { rows } = await query(
    `SELECT id, first_name, last_name, email, phone, city, country, created_at
     FROM users WHERE role = 'client' ORDER BY created_at DESC`
  );
  return rows;
}
