import { Router } from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { hashPassword, issueToken, requireAuth, verifyPassword } from '../services/auth.js';

const router = Router();
const requireDatabase = (_req, res, next) => mongoose.connection.readyState === 1
  ? next()
  : res.status(503).json({ error: 'Account services need a MongoDB connection. Set MONGODB_URI and restart the API.' });

router.post('/register', requireDatabase, async (req, res) => {
  try {
    const { name, email, password, role, company, headline, location, skills, education } = req.body;
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '') || !password || password.length < 8 || !['candidate', 'employer'].includes(role) || (role === 'employer' && !company)) {
      return res.status(400).json({ error: 'Enter your name, a valid email, account type, and a password of at least 8 characters.' });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ error: 'An account already uses that email. Sign in instead.' });
    const user = await User.create({ name, email, passwordHash: await hashPassword(password), role, company, headline, location, skills, education });
    res.status(201).json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, company: user.company, title: user.headline, school: user.education, skills: user.skills || [] }, token: issueToken(user) });
  } catch (error) { res.status(400).json({ error: error.message }); }
});

router.post('/login', requireDatabase, async (req, res) => {
  try {
    const user = await User.findOne({ email: (req.body.email || '').toLowerCase() }).select('+passwordHash');
    if (!user || !(await verifyPassword(req.body.password, user.passwordHash))) return res.status(401).json({ error: 'Email or password is incorrect.' });
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, company: user.company, title: user.headline, school: user.education, skills: user.skills || [] }, token: issueToken(user) });
  } catch (error) { res.status(400).json({ error: error.message }); }
});

router.get('/:id', requireAuth(), async (req, res) => {
  if (req.auth.sub !== req.params.id) return res.status(403).json({ error: 'You can only view your own profile' });
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) { res.status(400).json({ error: error.message }); }
});

router.patch('/:id', requireAuth(), async (req, res) => {
  if (req.auth.sub !== req.params.id) return res.status(403).json({ error: 'You can only update your own profile' });
  try {
    const { name, company, headline, location, skills, education, resume } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { name, company, headline, location, skills, education, resume }, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) { res.status(400).json({ error: error.message }); }
});

export default router;
