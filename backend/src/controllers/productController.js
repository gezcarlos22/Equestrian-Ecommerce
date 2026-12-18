import { query } from '../config/db.js';
import * as Product from '../models/productModel.js';

// ── Public ────────────────────────────────────────────────────

export async function listProducts(req, res, next) {
  try {
    const { category, badge, gender, search, page, limit } = req.query;
    const products = await Product.listProducts({
      category, badge, gender, search,
      page: Number(page) || 1,
      limit: Math.min(Number(limit) || 20, 100),
    });
    res.json(products);
  } catch (err) { next(err); }
}

export async function getProduct(req, res, next) {
  try {
    const product = await Product.getProductBySlugOrId(req.params.identifier);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json(product);
  } catch (err) { next(err); }
}

// ── Admin ─────────────────────────────────────────────────────

export async function createProduct(req, res, next) {
  try {
    // Auto-generate slug from name if not provided
    if (!req.body.slug) {
      req.body.slug = req.body.name
        .toLowerCase().trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }
    const product = await Product.createProduct(req.body);
    res.status(201).json(product);
  } catch (err) { next(err); }
}

export async function updateProduct(req, res, next) {
  try {
    const product = await Product.updateProduct(req.params.id, req.body);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json(product);
  } catch (err) { next(err); }
}

export async function deleteProduct(req, res, next) {
  try {
    await Product.deleteProduct(req.params.id);
    res.status(204).end();
  } catch (err) { next(err); }
}

// PATCH /api/products/:id/stock — update variant stock directly
export async function updateStock(req, res, next) {
  try {
    const { variantId, stock } = req.body;
    if (variantId === undefined || stock === undefined) {
      return res.status(422).json({ message: 'variantId and stock are required.' });
    }
    if (Number(stock) < 0) {
      return res.status(422).json({ message: 'stock must be >= 0.' });
    }
    const { rows } = await query(
      `UPDATE product_variants SET stock = $1
       WHERE id = $2 AND product_id = $3
       RETURNING *`,
      [Number(stock), variantId, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Variant not found for this product.' });
    res.json(rows[0]);
  } catch (err) { next(err); }
}

// GET /api/products/:id/variants — list all variants with stock
export async function getVariants(req, res, next) {
  try {
    const { rows } = await query(
      `SELECT pv.id, pv.size, pv.stock, pv.is_default,
              pc.color_key, pc.name AS color_name, pc.hex
       FROM product_variants pv
       JOIN product_colors pc ON pc.id = pv.color_id
       WHERE pv.product_id = $1
       ORDER BY pc.color_key, pv.size`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) { next(err); }
}
