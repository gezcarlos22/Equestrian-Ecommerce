import * as favoriteModel from '../models/favoriteModel.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function listFavorites(req, res, next) {
  try {
    const rows = await favoriteModel.getFavoritesByUser(req.user.id);
    const ids = rows.map((r) => r.producto_id);
    res.json({ ids, products: rows });
  } catch (err) {
    next(err);
  }
}

export async function addFavorite(req, res, next) {
  try {
    const { productoId } = req.params;
    if (!UUID_REGEX.test(productoId)) {
      return res.status(400).json({ message: 'Invalid product ID.' });
    }
    const created = await favoriteModel.addFavorite(req.user.id, productoId);
    res.status(created ? 201 : 200).json({
      productoId,
      favorited: true,
    });
  } catch (err) {
    if (err.code === '23503') {
      return res.status(404).json({ message: 'Product not found.' });
    }
    next(err);
  }
}

export async function removeFavorite(req, res, next) {
  try {
    const { productoId } = req.params;
    if (!UUID_REGEX.test(productoId)) {
      return res.status(400).json({ message: 'Invalid product ID.' });
    }
    await favoriteModel.removeFavorite(req.user.id, productoId);
    res.json({ productoId, favorited: false });
  } catch (err) {
    next(err);
  }
}
