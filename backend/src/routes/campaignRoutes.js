import { Router } from 'express';
import { authenticate, authorizeRoles, validate } from '../middleware/auth.js';
import * as ctrl from '../controllers/campaignController.js';

const router = Router();

const PLACEMENTS     = ['shop-banner', 'home-sale', 'home-trending', 'promo-strip'];
const DISCOUNT_TYPES = ['percentage', 'fixed'];

// ── Analytics (admin) ─────────────────────────────────────────
router.get('/analytics',
  authenticate, authorizeRoles('admin'),
  ctrl.getCampaignAnalytics
);

// ── Banners ───────────────────────────────────────────────────
router.get('/banners',     ctrl.listBanners);   // public — ?active=true for frontend

router.post('/banners',
  authenticate, authorizeRoles('admin'),
  validate({
    placement: { type: 'string', required: true, enum: PLACEMENTS },
    title:     { type: 'string', required: true, minLength: 1 },
    image:     { type: 'string', required: true },
  }),
  ctrl.createBanner
);

router.patch('/banners/:id',
  authenticate, authorizeRoles('admin'),
  ctrl.updateBanner
);

router.delete('/banners/:id',
  authenticate, authorizeRoles('admin'),
  ctrl.deleteBanner
);

// ── Coupons ───────────────────────────────────────────────────

// Public: validate at checkout (must be before /coupons/:id)
router.get('/coupons/validate/:code', ctrl.validateCoupon);

router.get('/coupons',
  authenticate, authorizeRoles('admin'),
  ctrl.listCoupons
);

router.post('/coupons',
  authenticate, authorizeRoles('admin'),
  validate({
    code:         { type: 'string', required: true, minLength: 2, maxLength: 30 },
    discountType: { type: 'string', required: true, enum: DISCOUNT_TYPES },
    value:        { type: 'number', required: true, min: 0.01 },
    expiresAt:    { type: 'string', required: true },
  }),
  ctrl.createCoupon
);

router.patch('/coupons/:id',
  authenticate, authorizeRoles('admin'),
  ctrl.updateCoupon
);

router.delete('/coupons/:id',
  authenticate, authorizeRoles('admin'),
  ctrl.deleteCoupon
);

// ── Email Campaigns ───────────────────────────────────────────
router.get('/email',
  authenticate, authorizeRoles('admin'),
  ctrl.listCampaigns
);

router.post('/email',
  authenticate, authorizeRoles('admin'),
  validate({
    segment: { type: 'string', required: true },
    subject: { type: 'string', required: true },
    body:    { type: 'string', required: true },
  }),
  ctrl.createCampaign
);

export default router;
