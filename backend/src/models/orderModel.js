import { query, getClient } from '../config/db.js';

// ── Create order with pessimistic stock locking ───────────────
//
// For each item we:
//   1. Lock the variant row with SELECT ... FOR UPDATE (blocks concurrent buyers)
//   2. Verify stock is sufficient
//   3. Decrement stock atomically
//   4. Insert order + order_items inside the same transaction
//
export async function createOrder(input) {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    // Lock all relevant variant rows in a deterministic order to avoid deadlocks
    const variantIds = input.items.map(i => i.variantId);
    await client.query(
      `SELECT id, stock FROM product_variants
       WHERE id = ANY($1::uuid[])
       ORDER BY id
       FOR UPDATE`,
      [variantIds]
    );

    // Verify & decrement stock per item
    for (const item of input.items) {
      const { rows } = await client.query(
        'SELECT stock FROM product_variants WHERE id = $1',
        [item.variantId]
      );
      if (!rows[0] || rows[0].stock < item.quantity) {
        throw Object.assign(new Error(`Insufficient stock for variant ${item.variantId}.`), { status: 409 });
      }
      await client.query(
        'UPDATE product_variants SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.variantId]
      );
      // Update product-level sales_count
      await client.query(
        'UPDATE products SET sales_count = sales_count + $1, updated_at = NOW() WHERE id = $2',
        [item.quantity, item.productId]
      );
    }

    // Insert order
    const { rows: [order] } = await client.query(
      `INSERT INTO orders
         (user_id, customer_name, customer_email, customer_phone,
          shipping_address, shipping_method, payment_method, card_last4,
          subtotal, tax, discount, delivery_cost, total, coupon_code)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
       RETURNING *`,
      [
        input.userId ?? null,
        input.customerName, input.customerEmail, input.customerPhone ?? null,
        input.shippingAddress, input.shippingMethod, input.paymentMethod,
        input.cardLast4 ?? null,
        input.subtotal, input.tax ?? 0, input.discount ?? 0,
        input.deliveryCost ?? 0, input.total,
        input.couponCode ?? null,
      ]
    );

    // Insert order items
    for (const item of input.items) {
      await client.query(
        `INSERT INTO order_items
           (order_id, product_id, product_name, product_image, size, color, quantity, unit_price, line_total)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [order.id, item.productId, item.productName, item.productImage ?? null,
         item.size, item.color ?? null, item.quantity, item.unitPrice,
         item.quantity * item.unitPrice]
      );
    }

    // Increment coupon usage if applied
    if (input.couponCode) {
      await client.query(
        `UPDATE coupons SET used_count = used_count + 1
         WHERE code = $1 AND active = TRUE`,
        [input.couponCode.toUpperCase()]
      );
    }

    await client.query('COMMIT');
    return order;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// ── Queries ───────────────────────────────────────────────────

export async function listOrders({ status, userId, page = 1, limit = 20 } = {}) {
  const conditions = [];
  const values = [];
  let idx = 1;

  if (status) { conditions.push(`o.status = $${idx++}`); values.push(status); }
  if (userId) { conditions.push(`o.user_id = $${idx++}`); values.push(userId); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (page - 1) * limit;
  values.push(limit, offset);

  const { rows } = await query(
    `SELECT o.*,
            json_agg(jsonb_build_object(
              'id', oi.id, 'productId', oi.product_id, 'productName', oi.product_name,
              'productImage', oi.product_image, 'size', oi.size, 'color', oi.color,
              'quantity', oi.quantity, 'unitPrice', oi.unit_price, 'lineTotal', oi.line_total
            )) AS items
     FROM orders o
     LEFT JOIN order_items oi ON oi.order_id = o.id
     ${where}
     GROUP BY o.id
     ORDER BY o.created_at DESC
     LIMIT $${idx++} OFFSET $${idx}`,
    values
  );
  return rows;
}

export async function getOrderById(id) {
  const { rows } = await query(
    `SELECT o.*,
            json_agg(jsonb_build_object(
              'id', oi.id, 'productId', oi.product_id, 'productName', oi.product_name,
              'productImage', oi.product_image, 'size', oi.size, 'color', oi.color,
              'quantity', oi.quantity, 'unitPrice', oi.unit_price, 'lineTotal', oi.line_total
            )) AS items
     FROM orders o
     LEFT JOIN order_items oi ON oi.order_id = o.id
     WHERE o.id = $1
     GROUP BY o.id`,
    [id]
  );
  return rows[0] ?? null;
}

export async function updateOrderStatus(id, status) {
  const { rows } = await query(
    `UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
    [status, id]
  );
  return rows[0] ?? null;
}

export async function updateOrderNote(id, note) {
  const { rows } = await query(
    `UPDATE orders SET note = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
    [note, id]
  );
  return rows[0] ?? null;
}

export async function markAllRead() {
  await query(`UPDATE orders SET is_read = TRUE WHERE is_read = FALSE`);
}
