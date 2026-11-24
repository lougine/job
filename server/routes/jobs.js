import { Router } from 'express';
import Job from '../models/Job.js';
import { requireAuth } from '../services/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const query = { status: 'open' };
    if (req.query.search) query.$or = [
      { title: new RegExp(req.query.search, 'i') },
      { company: new RegExp(req.query.search, 'i') },
      { description: new RegExp(req.query.search, 'i') },
    ];
    if (req.query.location) query.location = new RegExp(req.query.location, 'i');
    if (req.query.type) query.type = req.query.type;
    res.json(await Job.find(query).sort({ createdAt: -1 }).limit(100));
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.post('/', requireAuth('employer'), async (req, res) => {
  try { res.status(201).json(await Job.create({ ...req.body, employer: req.auth.sub })); }
  catch (error) { res.status(400).json({ error: error.message }); }
});

router.patch('/:id', requireAuth('employer'), async (req, res) => {
  try {
    const existing = await Job.findById(req.params.id);
    if (!existing || String(existing.employer) !== req.auth.sub) return res.status(404).json({ error: 'Job not found' });
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json(job);
  } catch (error) { res.status(400).json({ error: error.message }); }
});

export default router;
