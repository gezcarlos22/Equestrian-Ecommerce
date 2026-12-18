import { query } from '../config/db.js';

export async function listReviews({ status, productId } = {}) {
  const conditions = [];
  const values = [];
  let idx = 1;

  if (status)    { conditions.push(`status = $${idx++}`);     values.push(status); }
  if (productId) { conditions.push(`product_id = $${idx++}`); values.push(productId); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await query(
    `SELECT * FROM reviews ${where} ORDER BY created_at DESC`,
    values
  );
  return rows;
}

export async function createReview(data) {
  const { rows } = await query(
    `INSERT INTO reviews
       (user_id, product_id, product_name, product_image, user_name, user_avatar, title, comment, rating)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [data.userId ?? null, data.productId ?? null, data.productName ?? null,
     data.productImage ?? null, data.userName, data.userAvatar ?? null,
     data.title ?? null, data.comment, data.rating]
  );
  return rows[0];
}

export async function updateReviewStatus(id, status) {
  const { rows } = await query(
    `UPDATE reviews SET status = $1 WHERE id = $2 RETURNING *`,
    [status, id]
  );
  return rows[0] ?? null;
}

export async function replyToReview(id, adminReply) {
  const { rows } = await query(
    `UPDATE reviews SET admin_reply = $1 WHERE id = $2 RETURNING *`,
    [adminReply.trim(), id]
  );
  return rows[0] ?? null;
}

export async function deleteReview(id) {
  await query('DELETE FROM reviews WHERE id = $1', [id]);
}
