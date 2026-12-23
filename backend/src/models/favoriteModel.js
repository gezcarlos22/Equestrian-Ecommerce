import pool from '../config/db.js';

export async function getFavoritesByUser(userId) {
  const { rows } = await pool.query(
    `SELECT
       f.producto_id,
       f.created_at AS favorited_at,
       p.id,
       p.slug,
       p.name,
       p.short_description,
       p.price,
       p.regular_price,
       p.rating,
       p.badge,
       p.category,
       p.product_type,
       p.gender,
       p.image,
       p.images,
       p.sku,
       p.brand,
       p.active
     FROM favoritos f
     JOIN products p ON p.id = f.producto_id
     WHERE f.usuario_id = $1 AND p.active = TRUE
     ORDER BY f.created_at DESC`,
    [userId]
  );
  return rows;
}

export async function addFavorite(userId, productId) {
  const { rows } = await pool.query(
    `INSERT INTO favoritos (usuario_id, producto_id)
     VALUES ($1, $2)
     ON CONFLICT (usuario_id, producto_id) DO NOTHING
     RETURNING id, usuario_id, producto_id, created_at`,
    [userId, productId]
  );
  return rows[0] ?? null;
}

export async function removeFavorite(userId, productId) {
  const { rowCount } = await pool.query(
    `DELETE FROM favoritos
     WHERE usuario_id = $1 AND producto_id = $2`,
    [userId, productId]
  );
  return rowCount > 0;
}
