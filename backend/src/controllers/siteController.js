import * as Review from '../models/reviewModel.js';
import * as Config from '../models/configModel.js';

// ── Reviews ───────────────────────────────────────────────────

export async function listReviews(req, res, next) {
  try {
    // Public callers always get approved only; admin can filter by any status
    const isAdmin = req.user?.role === 'admin';
    const status = isAdmin ? req.query.status : 'approved';
    res.json(await Review.listReviews({ status, productId: req.query.productId }));
  } catch (err) { next(err); }
}

export async function createReview(req, res, next) {
  try {
    const review = await Review.createReview({ ...req.body, userId: req.user.id });
    res.status(201).json(review);
  } catch (err) { next(err); }
}

export async function updateReviewStatus(req, res, next) {
  try {
    const review = await Review.updateReviewStatus(req.params.id, req.body.status);
    if (!review) return res.status(404).json({ message: 'Review not found.' });
    res.json(review);
  } catch (err) { next(err); }
}

export async function replyToReview(req, res, next) {
  try {
    const review = await Review.replyToReview(req.params.id, req.body.reply);
    if (!review) return res.status(404).json({ message: 'Review not found.' });
    res.json(review);
  } catch (err) { next(err); }
}

export async function deleteReview(req, res, next) {
  try {
    await Review.deleteReview(req.params.id);
    res.status(204).end();
  } catch (err) { next(err); }
}

// ── Site Config ───────────────────────────────────────────────

export async function getAllConfig(req, res, next) {
  try {
    res.json(await Config.getAllConfig());
  } catch (err) { next(err); }
}

export async function getConfigByKey(req, res, next) {
  try {
    const value = await Config.getConfigByKey(req.params.key);
    if (value === null) return res.status(404).json({ message: 'Config key not found.' });
    res.json({ key: req.params.key, value });
  } catch (err) { next(err); }
}

export async function upsertConfig(req, res, next) {
  try {
    if (typeof req.body !== 'object' || Array.isArray(req.body) || !Object.keys(req.body).length) {
      return res.status(422).json({ message: 'Body must be a non-empty key-value object.' });
    }
    await Config.upsertConfig(req.body);
    res.json({ message: 'Config updated.' });
  } catch (err) { next(err); }
}

// ── Payment Methods ───────────────────────────────────────────

export async function listPaymentMethods(req, res, next) {
  try {
    res.json(await Config.listPaymentMethods());
  } catch (err) { next(err); }
}

export async function togglePaymentMethod(req, res, next) {
  try {
    const method = await Config.togglePaymentMethod(req.params.id);
    if (!method) return res.status(404).json({ message: 'Payment method not found.' });
    res.json(method);
  } catch (err) { next(err); }
}

export async function updatePaymentMethod(req, res, next) {
  try {
    const method = await Config.updatePaymentMethod(req.params.id, req.body);
    if (!method) return res.status(404).json({ message: 'Payment method not found.' });
    res.json(method);
  } catch (err) { next(err); }
}
