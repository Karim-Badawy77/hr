import { createHash, randomBytes } from 'node:crypto';
import { Router } from 'express';
import { Session, User } from '../models/auth.js';
import { asyncRoute } from '../middleware/errors.js';
import { normalizeUsername, validUsername, validPassword, verifyPassword } from '../services/passwords.js';

const cookieName = 'hr_session';
const lifetime = 8 * 60 * 60 * 1000;
const cookie = { httpOnly: true, sameSite: 'lax', path: '/' };
const digest = token => createHash('sha256').update(token).digest('hex');
const dummyHash = randomBytes(16).toString('hex') + ':' + '0'.repeat(128);
const unauthorized = res => res.status(401).json({ error: 'يرجى تسجيل الدخول' });

function sessionKey(req) {
  const token = req.headers.cookie?.match(/(?:^|;\s*)hr_session=([a-f0-9]{64})(?=;|$)/)?.[1];
  return token && digest(token);
}

export const requireSession = asyncRoute(async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const tokenHash = sessionKey(req);
  if (!tokenHash) return unauthorized(res);
  const session = await Session.findOne({ tokenHash, expiresAt: { $gt: new Date() } }).lean();
  if (!session) return unauthorized(res);
  const user = await User.findOne({ _id: session.userId, credentialVersion: session.credentialVersion })
    .select('username').lean();
  if (!user) return unauthorized(res);
  req.user = user;
  next();
});

export function sameOrigin(req, res, next) {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const site = req.get('sec-fetch-site');
    const origin = req.get('origin');
    const host = req.get('host');
    // A proxy can rewrite Host; browsers report the original request relationship.
    if (site === 'cross-site' ||
        (site !== 'same-origin' && origin && origin !== 'https://' + host && origin !== 'http://' + host)) {
      return res.status(403).json({ error: 'مصدر الطلب غير مسموح' });
    }
  }
  next();
}

export function authRoutes() {
  const router = Router();
  const attempts = new Map();
  let resetAt = Date.now() + 60_000;
  let pending = 0;

  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  router.post('/login', asyncRoute(async (req, res) => {
    const username = normalizeUsername(req.body?.username);
    const password = req.body?.password;
    if (!validUsername(username) || !validPassword(password)) {
      return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
    }

    if (Date.now() >= resetAt) {
      attempts.clear();
      resetAt = Date.now() + 60_000;
    }
    const count = attempts.get(username) || 0;
    if (count >= 10 || pending >= 2 || (attempts.size >= 1000 && !attempts.has(username))) {
      return res.status(429).json({ error: 'محاولات كثيرة. حاول مرة أخرى بعد قليل.' });
    }
    attempts.set(username, count + 1);
    pending += 1;
    try {
      const user = await User.findOne({ username }).select('+passwordHash').lean();
      const matches = await verifyPassword(password, user?.passwordHash ?? dummyHash);
      if (!user || !matches) {
        return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
      }

      const previous = sessionKey(req);
      if (previous) await Session.deleteOne({ tokenHash: previous });
      const token = randomBytes(32).toString('hex');
      await Session.create({
        tokenHash: digest(token),
        userId: user._id,
        credentialVersion: user.credentialVersion,
        expiresAt: new Date(Date.now() + lifetime),
      });
      attempts.delete(username);
      res.cookie(cookieName, token, {
        ...cookie, secure: process.env.NODE_ENV === 'production', maxAge: lifetime,
      });
      res.json({ username: user.username });
    } finally {
      pending -= 1;
    }
  }));

  router.get('/session', requireSession, (req, res) => res.json({ username: req.user.username }));

  router.post('/logout', asyncRoute(async (req, res) => {
    const tokenHash = sessionKey(req);
    if (tokenHash) await Session.deleteOne({ tokenHash });
    res.clearCookie(cookieName, { ...cookie, secure: process.env.NODE_ENV === 'production' });
    res.status(204).end();
  }));
  return router;
}
