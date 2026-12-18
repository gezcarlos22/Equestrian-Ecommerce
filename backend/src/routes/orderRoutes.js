import { Router } from 'express';
import { authenticate, authorizeRoles, validate } from '../middleware/auth.js';
import * as ctrl from '../controllers/orderController.js';

const router = Router();

// ── Admin-only sub-routes (must be declared before /:id) ──────
router.get('/admin/analytics',
  authenticate, authorizeRoles('admin'),
  ctrl.getAnalytics
);

router.get('/admin/customers',
  authenticate, authorizeRoles('admin'),
  ctrl.listCustomers
);

router.post('/notifications/read-all',
  authenticate, authorizeRoles('admin'),
  ctrl.markAllRead
);

// ── Client + Admin ────────────────────────────────────────────
router.post('/',
  authenticate,
  validate({
    customerName:    { type: 'string', required: true },
    customerEmail:   { type: 'string', required: true },
    shippingAddress: { type: 'string', required: true },
    paymentMethod:   { type: 'string', required: true },
    subtotal:        { type: 'number', required: true, min: 0 },
    total:           { type: 'number', required: true, min: 0 },
  }),
  ctrl.createOrder
);

router.get('/',    authenticate, ctrl.listOrders);
router.get('/:id', authenticate, ctrl.getOrder);

// ── Admin only ────────────────────────────────────────────────
router.patch('/:id/status',
  authenticate, authorizeRoles('admin'),
  validate({ status: { type: 'string', required: true, enum: ['Pending', 'Delivered', 'Canceled'] } }),
  ctrl.updateOrderStatus
);

router.patch('/:id/note',
  authenticate, authorizeRoles('admin'),
  ctrl.updateOrderNote
);

export default router;
