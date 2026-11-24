import { Router } from 'express';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import { notifyEmployer } from '../services/mailer.js';
import { requireAuth } from '../services/auth.js';

const router = Router();
const statuses = ['submitted', 'reviewing', 'interview', 'rejected', 'accepted'];

router.post('/', requireAuth('candidate'), async (req, res) => {
  try {
    const job = await Job.findById(req.body.job);
    if (!job || job.status !== 'open') return res.status(404).json({ error: 'This job is no longer available' });
    if (await Application.exists({ job: job._id, candidate: req.auth.sub })) {
      return res.status(409).json({ error: 'You have already applied to this role' });
    }
    const application = await Application.create({ job: job._id, candidate: req.auth.sub, resumeSnapshot: req.body.resumeSnapshot, coverNote: req.body.coverNote, status: 'submitted' });
    await application.populate([{ path: 'job', populate: { path: 'employer' } }, { path: 'candidate' }]);
    await notifyEmployer(application);
    res.status(201).json(application);
  } catch (error) { res.status(400).json({ error: error.message }); }
});

router.get('/', requireAuth(), async (req, res) => {
  try {
    const query = {};
    if (req.auth.role === 'candidate') query.candidate = req.auth.sub;
    if (req.query.job) query.job = req.query.job;
    if (req.auth.role === 'employer') {
      const jobs = await Job.find({ employer: req.auth.sub }).select('_id');
      const ownedIds = jobs.map((job) => job._id);
      query.job = req.query.job ? { $in: ownedIds.filter((id) => String(id) === req.query.job) } : { $in: ownedIds };
    }
    res.json(await Application.find(query).populate('job candidate').sort({ createdAt: -1 }));
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.patch('/:id', requireAuth('employer'), async (req, res) => {
  try {
    if (!statuses.includes(req.body.status)) return res.status(400).json({ error: 'Invalid application status' });
    const found = await Application.findById(req.params.id).populate('job');
    if (!found || String(found.job?.employer) !== req.auth.sub) return res.status(404).json({ error: 'Application not found' });
    const application = await Application.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!application) return res.status(404).json({ error: 'Application not found' });
    res.json(application);
  } catch (error) { res.status(400).json({ error: error.message }); }
});

export default router;
