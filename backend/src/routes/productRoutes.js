import { Router } from 'express';
import { authenticate, authorizeRoles, validate } from '../middleware/auth.js';
import * as ctrl from '../controllers/productController.js';

const router = Router();

const CATEGORIES = ['Horse Equipment', 'Rider Gear', 'Horse Care', 'Riding Apparel'];
const BADGES     = ['New', 'Trending', 'Sale'];
const GENDERS    = ['Men', 'Women'];
const TYPES      = ['Helmets', 'Footwear', 'Gloves', 'Accessories'];

// ── Public ────────────────────────────────────────────────────
router.get('/',            ctrl.listProducts);
router.get('/:identifier', ctrl.getProduct);

// ── Admin ─────────────────────────────────────────────────────
router.post('/',
  authenticate, authorizeRoles('admin'),
  validate({
    name:        { type: 'string', required: true, minLength: 2, maxLength: 200 },
    price:       { type: 'number', required: true, min: 0 },
    category:    { type: 'string', required: true, enum: CATEGORIES },
    productType: { type: 'string', required: true, enum: TYPES },
    gender:      { type: 'string', required: true, enum: GENDERS },
    badge:       { type: 'string', enum: BADGES },
  }),
  ctrl.createProduct
);

router.patch('/:id',
  authenticate, authorizeRoles('admin'),
  ctrl.updateProduct
);

router.delete('/:id',
  authenticate, authorizeRoles('admin'),
  ctrl.deleteProduct
);

// Stock management
router.get('/:id/variants',
  authenticate, authorizeRoles('admin'),
  ctrl.getVariants
);

router.patch('/:id/stock',
  authenticate, authorizeRoles('admin'),
  ctrl.updateStock
);

export default router;
