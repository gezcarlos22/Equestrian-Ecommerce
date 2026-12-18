import * as Order from '../models/orderModel.js';
import * as User from '../models/userModel.js';
import { query } from '../config/db.js';

// ── Client + Admin ────────────────────────────────────────────

export async function createOrder(req, res, next) {
  try {
    // items[] must include variantId for the pessimistic lock
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(422).json({ message: 'items must be a non-empty array.' });
    }
    for (const item of items) {
      if (!item.variantId || !item.productId || !item.quantity || !item.unitPrice) {
        return res.status(422).json({ message: 'Each item needs variantId, productId, quantity and unitPrice.' });
      }
    }
    const order = await Order.createOrder({ ...req.body, userId: req.user.id });
    res.status(201).json(order);
  } catch (err) { next(err); }
}

export async function listOrders(req, res, next) {
  try {
    const { status, page, limit } = req.query;
    const userId = req.user.role === 'admin' ? undefined : req.user.id;
    const orders = await Order.listOrders({
      status, userId,
      page: Number(page) || 1,
      limit: Math.min(Number(limit) || 20, 100),
    });
    res.json(orders);
  } catch (err) { next(err); }
}

export async function getOrder(req, res, next) {
  try {
    const order = await Order.getOrderById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied.' });
    }
    res.json(order);
  } catch (err) { next(err); }
}

// ── Admin only ────────────────────────────────────────────────

export async function updateOrderStatus(req, res, next) {
  try {
    const order = await Order.updateOrderStatus(req.params.id, req.body.status);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    res.json(order);
  } catch (err) { next(err); }
}

export async function updateOrderNote(req, res, next) {
  try {
    const order = await Order.updateOrderNote(req.params.id, req.body.note ?? '');
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    res.json(order);
  } catch (err) { next(err); }
}

export async function markAllRead(req, res, next) {
  try {
    await Order.markAllRead();
    res.json({ message: 'All notifications marked as read.' });
  } catch (err) { next(err); }
}

// GET /api/orders/admin/analytics — revenue + order counts summary
export async function getAnalytics(req, res, next) {
  try {
    const { rows: [summary] } = await query(
      `SELECT
         COUNT(*)                                          AS total_orders,
         COUNT(*) FILTER (WHERE status = 'Pending')       AS pending,
         COUNT(*) FILTER (WHERE status = 'Delivered')     AS delivered,
         COUNT(*) FILTER (WHERE status = 'Canceled')      AS canceled,
         COALESCE(SUM(total) FILTER (WHERE status != 'Canceled'), 0) AS total_revenue,
         COALESCE(SUM(total) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days'
                                      AND status != 'Canceled'), 0) AS revenue_last_30d
       FROM orders`
    );

    const { rows: topProducts } = await query(
      `SELECT oi.product_name, SUM(oi.quantity) AS units_sold, SUM(oi.line_total) AS revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE o.status != 'Canceled'
       GROUP BY oi.product_name
       ORDER BY units_sold DESC
       LIMIT 5`
    );

    res.json({ summary, topProducts });
  } catch (err) { next(err); }
}

// GET /api/orders/admin/customers
export async function listCustomers(req, res, next) {
  try {
    const customers = await User.listClients();
    res.json(customers);
  } catch (err) { next(err); }
}
