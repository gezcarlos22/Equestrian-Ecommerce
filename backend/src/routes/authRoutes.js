import { Router } from 'express';
import { authenticate, validate } from '../middleware/auth.js';
import * as ctrl from '../controllers/authController.js';

const router = Router();

// Public
router.post('/register',
  validate({
    firstName: { type: 'string', required: true, minLength: 1, maxLength: 80 },
    lastName:  { type: 'string', required: true, minLength: 1, maxLength: 80 },
    email:     { type: 'string', required: true },
    password:  { type: 'string', required: true, minLength: 8 },
  }),
  ctrl.register
);

router.post('/login',
  validate({
    email:    { type: 'string', required: true },
    password: { type: 'string', required: true },
  }),
  ctrl.login
);

// Authenticated (client + admin)
router.get('/me',    authenticate, ctrl.getMe);
router.patch('/me',  authenticate,
  validate({
    firstName: { type: 'string', maxLength: 80 },
    lastName:  { type: 'string', maxLength: 80 },
    phone:     { type: 'string', maxLength: 30 },
    city:      { type: 'string', maxLength: 100 },
    country:   { type: 'string', maxLength: 80 },
  }),
  ctrl.updateMe
);

router.post('/change-password', authenticate,
  validate({
    currentPassword: { type: 'string', required: true },
    newPassword:     { type: 'string', required: true, minLength: 8 },
  }),
  ctrl.changePassword
);

export default router;
