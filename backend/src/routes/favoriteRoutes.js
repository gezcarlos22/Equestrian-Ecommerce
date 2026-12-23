import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import * as favoriteController from '../controllers/favoriteController.js';

const router = Router();

router.use(authenticate);

router.get('/', favoriteController.listFavorites);
router.post('/:productoId', favoriteController.addFavorite);
router.delete('/:productoId', favoriteController.removeFavorite);

export default router;
