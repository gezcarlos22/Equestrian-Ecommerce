import { query } from '../config/db.js';

// ── Banners ───────────────────────────────────────────────────

export async function listBanners({ activeOnly = false } = {}) {
  const where = activeOnly ? 'WHERE active = TRUE' : '';
  const { rows } = await query(
    `SELECT * FROM banners ${where} ORDER BY sort_order ASC`
  );
  return rows;
}

export async function createBanner(data) {
  const { rows } = await query(
    `INSERT INTO banners (placement, subtitle, title, description, button_text, image, active, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [data.placement, data.subtitle, data.title, data.description,
     data.buttonText, data.image, data.active ?? true, data.sortOrder ?? 99]
  );
  return rows[0];
}

export async function updateBanner(id, data) {
  const allowed = {
    placement: data.placement, subtitle: data.subtitle, title: data.title,
    description: data.description, button_text: data.buttonText,
    image: data.image, active: data.active, sort_order: data.sortOrder,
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
    `UPDATE banners SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
  return rows[0] ?? null;
}

export async function deleteBanner(id) {
  await query('DELETE FROM banners WHERE id = $1', [id]);
}

// ── Coupons ───────────────────────────────────────────────────

export async function listCoupons() {
  const { rows } = await query('SELECT * FROM coupons ORDER BY created_at DESC');
  return rows;
}

export async function getCouponByCode(code) {
  const { rows } = await query(
    `SELECT * FROM coupons WHERE code = $1 AND active = TRUE AND expires_at >= CURRENT_DATE`,
    [code.toUpperCase().trim()]
  );
  return rows[0] ?? null;
}

export async function createCoupon(data) {
  const { rows } = await query(
    `INSERT INTO coupons (code, discount_type, value, min_subtotal, usage_limit, expires_at, active)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [data.code.toUpperCase().trim(), data.discountType, data.value,
     data.minSubtotal ?? 0, data.usageLimit ?? 0, data.expiresAt, data.active ?? true]
  );
  return rows[0];
}

export async function updateCoupon(id, data) {
  const allowed = {
    code: data.code?.toUpperCase().trim(), discount_type: data.discountType,
    value: data.value, min_subtotal: data.minSubtotal,
    usage_limit: data.usageLimit, expires_at: data.expiresAt, active: data.active,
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
    `UPDATE coupons SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
  return rows[0] ?? null;
}

export async function deleteCoupon(id) {
  await query('DELETE FROM coupons WHERE id = $1', [id]);
}

// ── Email Campaigns ───────────────────────────────────────────

export async function listCampaigns() {
  const { rows } = await query('SELECT * FROM email_campaigns ORDER BY sent_at DESC');
  return rows;
}

export async function createCampaign(data) {
  const { rows } = await query(
    `INSERT INTO email_campaigns (segment, subject, body, recipients_count)
     VALUES ($1,$2,$3,$4) RETURNING *`,
    [data.segment, data.subject, data.body, data.recipientsCount ?? 0]
  );
  return rows[0];
}
