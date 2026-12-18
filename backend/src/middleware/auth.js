import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'change_me_in_production';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';

// ── Token helpers ─────────────────────────────────────────────

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES });
}

// ── authenticate ─────────────────────────────────────────────
// Verifies Bearer token and attaches req.user = { id, role, email }

export function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing or malformed token.' });
  }

  const token = header.slice(7);
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

// ── authenticateOptional ────────────────────────────────────
// Decodes token if present but never blocks the request.
// Sets req.user when valid, leaves it undefined otherwise.

export function authenticateOptional(req, _res, next) {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    try { req.user = jwt.verify(header.slice(7), JWT_SECRET); } catch { /* ignore */ }
  }
  next();
}

// ── authorizeRoles ────────────────────────────────────────────
// Usage: authorizeRoles('admin') or authorizeRoles('admin', 'client')

export function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions.' });
    }
    next();
  };
}

// ── validate ─────────────────────────────────────────────────
// Lightweight schema validator — no external deps.
// schema: { field: { type, required, min, max, enum, minLength, maxLength } }

export function validate(schema) {
  return (req, res, next) => {
    const errors = [];
    const body = req.body ?? {};

    for (const [field, rules] of Object.entries(schema)) {
      const value = body[field];
      const missing = value === undefined || value === null || value === '';

      if (rules.required && missing) {
        errors.push(`${field} is required.`);
        continue;
      }
      if (missing) continue;

      if (rules.type === 'number') {
        const num = Number(value);
        if (isNaN(num)) { errors.push(`${field} must be a number.`); continue; }
        if (rules.min !== undefined && num < rules.min) errors.push(`${field} must be >= ${rules.min}.`);
        if (rules.max !== undefined && num > rules.max) errors.push(`${field} must be <= ${rules.max}.`);
      }

      if (rules.type === 'string') {
        if (typeof value !== 'string') { errors.push(`${field} must be a string.`); continue; }
        if (rules.minLength && value.trim().length < rules.minLength) errors.push(`${field} must be at least ${rules.minLength} chars.`);
        if (rules.maxLength && value.trim().length > rules.maxLength) errors.push(`${field} must be at most ${rules.maxLength} chars.`);
      }

      if (rules.enum && !rules.enum.includes(value)) {
        errors.push(`${field} must be one of: ${rules.enum.join(', ')}.`);
      }
    }

    if (errors.length) {
      return res.status(422).json({ message: 'Validation failed.', errors });
    }
    next();
  };
}
