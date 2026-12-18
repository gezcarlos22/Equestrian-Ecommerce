import * as Campaign from '../models/campaignModel.js';
import { query } from '../config/db.js';

// ── Banners ───────────────────────────────────────────────────

export async function listBanners(req, res, next) {
  try {
    const activeOnly = req.query.active === 'true';
    res.json(await Campaign.listBanners({ activeOnly }));
  } catch (err) { next(err); }
}

export async function createBanner(req, res, next) {
  try {
    res.status(201).json(await Campaign.createBanner(req.body));
  } catch (err) { next(err); }
}

export async function updateBanner(req, res, next) {
  try {
    const banner = await Campaign.updateBanner(req.params.id, req.body);
    if (!banner) return res.status(404).json({ message: 'Banner not found.' });
    res.json(banner);
  } catch (err) { next(err); }
}

export async function deleteBanner(req, res, next) {
  try {
    await Campaign.deleteBanner(req.params.id);
    res.status(204).end();
  } catch (err) { next(err); }
}

// ── Coupons ───────────────────────────────────────────────────

export async function listCoupons(req, res, next) {
  try {
    res.json(await Campaign.listCoupons());
  } catch (err) { next(err); }
}

// Public: validate a coupon at checkout — strips internal counters
export async function validateCoupon(req, res, next) {
  try {
    const coupon = await Campaign.getCouponByCode(req.params.code);
    if (!coupon) return res.status(404).json({ message: 'Invalid or expired coupon.' });
    const { used_count, usage_limit, ...safe } = coupon;
    res.json(safe);
  } catch (err) { next(err); }
}

export async function createCoupon(req, res, next) {
  try {
    res.status(201).json(await Campaign.createCoupon(req.body));
  } catch (err) { next(err); }
}

export async function updateCoupon(req, res, next) {
  try {
    const coupon = await Campaign.updateCoupon(req.params.id, req.body);
    if (!coupon) return res.status(404).json({ message: 'Coupon not found.' });
    res.json(coupon);
  } catch (err) { next(err); }
}

export async function deleteCoupon(req, res, next) {
  try {
    await Campaign.deleteCoupon(req.params.id);
    res.status(204).end();
  } catch (err) { next(err); }
}

// ── Email Campaigns ───────────────────────────────────────────

export async function listCampaigns(req, res, next) {
  try {
    res.json(await Campaign.listCampaigns());
  } catch (err) { next(err); }
}

export async function createCampaign(req, res, next) {
  try {
    res.status(201).json(await Campaign.createCampaign(req.body));
  } catch (err) { next(err); }
}

// GET /api/campaigns/analytics — coupon usage + campaign stats
export async function getCampaignAnalytics(req, res, next) {
  try {
    const { rows: couponStats } = await query(
      `SELECT code, discount_type, value, used_count, usage_limit, active, expires_at
       FROM coupons
       ORDER BY used_count DESC`
    );

    const { rows: [emailStats] } = await query(
      `SELECT COUNT(*) AS total_campaigns,
              COALESCE(SUM(recipients_count), 0) AS total_recipients
       FROM email_campaigns`
    );

    const { rows: recentCampaigns } = await query(
      `SELECT id, segment, subject, recipients_count, sent_at
       FROM email_campaigns
       ORDER BY sent_at DESC
       LIMIT 5`
    );

    res.json({ couponStats, emailStats, recentCampaigns });
  } catch (err) { next(err); }
}
