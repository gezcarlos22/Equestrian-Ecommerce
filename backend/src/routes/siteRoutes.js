import { Router } from 'express';
import { authenticate, authenticateOptional, authorizeRoles, validate } from '../middleware/auth.js';
import * as ctrl from '../controllers/siteController.js';

const router = Router();

// ── Reviews ───────────────────────────────────────────────────

// Public — attaches req.user if token present so admin sees all statuses
router.get('/reviews', authenticateOptional, ctrl.listReviews);

router.post('/reviews',
  authenticate,
  validate({
    comment: { type: 'string', required: true, minLength: 5 },
    rating:  { type: 'number', required: true, min: 1, max: 5 },
  }),
  ctrl.createReview
);

router.patch('/reviews/:id/status',
  authenticate, authorizeRoles('admin'),
  validate({ status: { type: 'string', required: true, enum: ['approved', 'pending', 'hidden'] } }),
  ctrl.updateReviewStatus
);

router.patch('/reviews/:id/reply',
  authenticate, authorizeRoles('admin'),
  validate({ reply: { type: 'string', required: true } }),
  ctrl.replyToReview
);

router.delete('/reviews/:id',
  authenticate, authorizeRoles('admin'),
  ctrl.deleteReview
);

// ── Site Config ───────────────────────────────────────────────

router.get('/config',      ctrl.getAllConfig);       // public
router.get('/config/:key', ctrl.getConfigByKey);     // public

router.put('/config',
  authenticate, authorizeRoles('admin'),
  ctrl.upsertConfig
);

// ── Payment Methods ───────────────────────────────────────────

router.get('/payment-methods', ctrl.listPaymentMethods);  // public

router.patch('/payment-methods/:id/toggle',
  authenticate, authorizeRoles('admin'),
  ctrl.togglePaymentMethod
);

router.patch('/payment-methods/:id',
  authenticate, authorizeRoles('admin'),
  ctrl.updatePaymentMethod
);

export default router;
