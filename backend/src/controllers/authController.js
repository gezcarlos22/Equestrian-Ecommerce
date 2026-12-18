import { signToken } from '../middleware/auth.js';
import * as User from '../models/userModel.js';

export async function register(req, res, next) {
  try {
    const { firstName, lastName, email, password } = req.body;
    const existing = await User.findByEmail(email);
    if (existing) return res.status(409).json({ message: 'Email already registered.' });

    const user = await User.createUser({ firstName, lastName, email, password });
    const token = signToken({ id: user.id, role: user.role, email: user.email });
    res.status(201).json({ token, user });
  } catch (err) { next(err); }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const record = await User.findByEmail(email);
    if (!record) return res.status(401).json({ message: 'Invalid credentials.' });

    const valid = await User.verifyPassword(password, record.password_hash);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials.' });

    const { password_hash, ...user } = record;
    const token = signToken({ id: user.id, role: user.role, email: user.email });
    res.json({ token, user });
  } catch (err) { next(err); }
}

export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json(user);
  } catch (err) { next(err); }
}

export async function updateMe(req, res, next) {
  try {
    const { firstName, lastName, phone, address, city, postalCode, country } = req.body;
    const updated = await User.updateUser(req.user.id, {
      first_name: firstName, last_name: lastName,
      phone, address, city, postal_code: postalCode, country,
    });
    res.json(updated);
  } catch (err) { next(err); }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const record = await User.findByEmail(req.user.email);
    const valid = await User.verifyPassword(currentPassword, record.password_hash);
    if (!valid) return res.status(401).json({ message: 'Current password is incorrect.' });

    await User.changePassword(req.user.id, newPassword);
    res.json({ message: 'Password updated successfully.' });
  } catch (err) { next(err); }
}
