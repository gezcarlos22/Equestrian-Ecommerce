import { query, getClient } from '../config/db.js';

// ── Queries ───────────────────────────────────────────────────

export async function listProducts({ category, badge, gender, search, page = 1, limit = 20 } = {}) {
  const conditions = ['p.active = TRUE'];
  const values = [];
  let idx = 1;

  if (category) { conditions.push(`p.category = $${idx++}`); values.push(category); }
  if (badge)    { conditions.push(`p.badge = $${idx++}`);    values.push(badge); }
  if (gender)   { conditions.push(`p.gender = $${idx++}`);   values.push(gender); }
  if (search)   { conditions.push(`p.name ILIKE $${idx++}`); values.push(`%${search}%`); }

  const offset = (page - 1) * limit;
  values.push(limit, offset);

  const { rows } = await query(
    `SELECT p.*,
            COALESCE(SUM(pv.stock), 0) AS total_stock,
            json_agg(DISTINCT jsonb_build_object('colorKey', pc.color_key, 'name', pc.name, 'hex', pc.hex, 'isDefault', pc.is_default)) AS colors
     FROM products p
     LEFT JOIN product_colors pc ON pc.product_id = p.id
     LEFT JOIN product_variants pv ON pv.product_id = p.id
     WHERE ${conditions.join(' AND ')}
     GROUP BY p.id
     ORDER BY p.created_at DESC
     LIMIT $${idx++} OFFSET $${idx}`,
    values
  );
  return rows;
}

export async function getProductBySlugOrId(identifier) {
  const { rows } = await query(
    `SELECT p.*,
            json_agg(DISTINCT jsonb_build_object('colorKey', pc.color_key, 'name', pc.name, 'hex', pc.hex, 'isDefault', pc.is_default)) AS colors,
            json_agg(DISTINCT jsonb_build_object('size', pv.size, 'stock', pv.stock, 'isDefault', pv.is_default)) AS variants
     FROM products p
     LEFT JOIN product_colors pc ON pc.product_id = p.id
     LEFT JOIN product_variants pv ON pv.product_id = p.id
     WHERE (p.slug = $1 OR p.id::text = $1) AND p.active = TRUE
     GROUP BY p.id`,
    [identifier]
  );
  return rows[0] ?? null;
}

export async function createProduct(data) {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const { rows: [prod] } = await client.query(
      `INSERT INTO products
         (slug, name, short_description, description, price, regular_price,
          badge, category, product_type, gender, image, images, sku, brand, tags)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
       RETURNING *`,
      [data.slug, data.name, data.shortDescription, data.description,
       data.price, data.regularPrice, data.badge, data.category,
       data.productType, data.gender, data.image, data.images,
       data.sku, data.brand, data.tags]
    );

    if (data.colors?.length) {
      for (const c of data.colors) {
        await client.query(
          `INSERT INTO product_colors (product_id, color_key, name, hex, is_default)
           VALUES ($1,$2,$3,$4,$5)`,
          [prod.id, c.colorKey, c.name, c.hex, c.isDefault ?? false]
        );
      }
    }

    await client.query('COMMIT');
    return prod;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function updateProduct(id, data) {
  const allowed = {
    name: data.name, short_description: data.shortDescription,
    description: data.description, price: data.price,
    regular_price: data.regularPrice, badge: data.badge,
    category: data.category, product_type: data.productType,
    gender: data.gender, image: data.image, images: data.images,
    sku: data.sku, brand: data.brand, tags: data.tags, active: data.active,
  };

  const updates = [];
  const values = [];
  let idx = 1;

  for (const [col, val] of Object.entries(allowed)) {
    if (val !== undefined) { updates.push(`${col} = $${idx++}`); values.push(val); }
  }
  if (!updates.length) return null;

  updates.push('updated_at = NOW()');
  values.push(id);

  const { rows } = await query(
    `UPDATE products SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
  return rows[0] ?? null;
}

export async function deleteProduct(id) {
  await query('UPDATE products SET active = FALSE, updated_at = NOW() WHERE id = $1', [id]);
}
