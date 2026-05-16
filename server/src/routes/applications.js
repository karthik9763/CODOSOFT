import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';
import { sendMail } from '../lib/mail.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsRoot = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadsRoot)) {
  fs.mkdirSync(uploadsRoot, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsRoot),
  filename: (_req, file, cb) => {
    const safe = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    cb(null, safe);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok =
      file.mimetype === 'application/pdf' ||
      file.mimetype === 'application/msword' ||
      file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    if (!ok) {
      return cb(new Error('Only PDF or Word resumes are allowed'));
    }
    cb(null, true);
  },
});

export const applicationsRouter = Router();

applicationsRouter.get('/', authMiddleware('CANDIDATE'), async (req, res, next) => {
  try {
    const list = await prisma.application.findMany({
      where: { candidateId: req.user.id },
      include: {
        job: {
          select: {
            id: true,
            title: true,
            location: true,
            employer: { select: { name: true, companyName: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(list);
  } catch (e) {
    next(e);
  }
});

applicationsRouter.post(
  '/',
  authMiddleware('CANDIDATE'),
  (req, res, next) => {
    upload.single('resume')(req, res, (err) => {
      if (err) return res.status(400).json({ error: err.message });
      next();
    });
  },
  async (req, res, next) => {
    try {
      const schema = z.object({
        jobId: z.string(),
        coverLetter: z.string().min(20),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.flatten() });
      }
      const { jobId, coverLetter } = parsed.data;

      const job = await prisma.job.findUnique({
        where: { id: jobId },
        include: { employer: true },
      });
      if (!job) {
        return res.status(404).json({ error: 'Job not found' });
      }

      const existing = await prisma.application.findUnique({
        where: {
          jobId_candidateId: { jobId, candidateId: req.user.id },
        },
      });
      if (existing) {
        return res.status(409).json({ error: 'You have already applied for this job' });
      }

      const resumePath = req.file ? `/uploads/${req.file.filename}` : null;

      const application = await prisma.application.create({
        data: {
          jobId,
          candidateId: req.user.id,
          coverLetter,
          resumePath,
        },
        include: {
          candidate: { select: { email: true, name: true } },
          job: { select: { title: true } },
        },
      });

      await sendMail({
        to: application.candidate.email,
        subject: `Application received — ${application.job.title}`,
        text: `Hi ${application.candidate.name},\n\nYour application for "${application.job.title}" was submitted successfully.\n\nWe'll notify you when the employer updates your status.\n`,
        html: `<p>Hi ${application.candidate.name},</p><p>Your application for <strong>${application.job.title}</strong> was submitted successfully.</p><p>We'll notify you when the employer updates your status.</p>`,
      });

      await sendMail({
        to: job.employer.email,
        subject: `New application for ${job.title}`,
        text: `You have a new application from ${application.candidate.name} (${application.candidate.email}) for "${job.title}".\n`,
        html: `<p>New application from <strong>${application.candidate.name}</strong> (${application.candidate.email}) for <strong>${job.title}</strong>.</p>`,
      });

      res.status(201).json(application);
    } catch (e) {
      next(e);
    }
  },
);

applicationsRouter.patch('/:id/status', authMiddleware('EMPLOYER'), async (req, res, next) => {
  try {
    const statusSchema = z.enum([
      'SUBMITTED',
      'REVIEWING',
      'SHORTLISTED',
      'REJECTED',
      'HIRED',
    ]);
    const parsed = statusSchema.safeParse(req.body.status);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const appRecord = await prisma.application.findUnique({
      where: { id: req.params.id },
      include: { job: true, candidate: true },
    });
    if (!appRecord || appRecord.job.employerId !== req.user.id) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const updated = await prisma.application.update({
      where: { id: req.params.id },
      data: { status: parsed.data },
      include: {
        job: { select: { title: true } },
        candidate: { select: { email: true, name: true, bio: true, skills: true } },
      },
    });

    await sendMail({
      to: updated.candidate.email,
      subject: `Application update — ${updated.job.title}`,
      text: `Hi ${updated.candidate.name},\n\nYour application status for "${updated.job.title}" is now: ${parsed.data}.\n`,
      html: `<p>Hi ${updated.candidate.name},</p><p>Your application status for <strong>${updated.job.title}</strong> is now: <strong>${parsed.data}</strong>.</p>`,
    });

    res.json(updated);
  } catch (e) {
    next(e);
  }
});

applicationsRouter.get('/job/:jobId', authMiddleware('EMPLOYER'), async (req, res, next) => {
  try {
    const job = await prisma.job.findUnique({ where: { id: req.params.jobId } });
    if (!job || job.employerId !== req.user.id) {
      return res.status(404).json({ error: 'Job not found' });
    }
    const list = await prisma.application.findMany({
      where: { jobId: req.params.jobId },
      include: {
        candidate: {
          select: { id: true, name: true, email: true, bio: true, skills: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(list);
  } catch (e) {
    next(e);
  }
});
