import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';

export const jobsRouter = Router();

jobsRouter.get('/', async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const where = q
      ? {
          OR: [
            { title: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
            { location: { contains: q, mode: 'insensitive' } },
          ],
        }
      : {};

    const jobs = await prisma.job.findMany({
      where,
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
      include: {
        employer: {
          select: { id: true, name: true, companyName: true },
        },
      },
    });
    res.json(jobs);
  } catch (e) {
    next(e);
  }
});

jobsRouter.get('/featured', async (_req, res, next) => {
  try {
    const jobs = await prisma.job.findMany({
      where: { featured: true },
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: {
        employer: { select: { name: true, companyName: true } },
      },
    });
    res.json(jobs);
  } catch (e) {
    next(e);
  }
});

jobsRouter.get('/mine/list', authMiddleware('EMPLOYER'), async (req, res, next) => {
  try {
    const jobs = await prisma.job.findMany({
      where: { employerId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { applications: true } } },
    });
    res.json(jobs);
  } catch (e) {
    next(e);
  }
});

jobsRouter.get('/:id', async (req, res, next) => {
  try {
    const job = await prisma.job.findUnique({
      where: { id: req.params.id },
      include: {
        employer: { select: { id: true, name: true, companyName: true } },
      },
    });
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json(job);
  } catch (e) {
    next(e);
  }
});

jobsRouter.post('/', authMiddleware('EMPLOYER'), async (req, res, next) => {
  try {
    const schema = z.object({
      title: z.string().min(3),
      description: z.string().min(20),
      location: z.string().min(2),
      salaryRange: z.string().optional(),
      employmentType: z.string().optional(),
      featured: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }

    const job = await prisma.job.create({
      data: {
        ...parsed.data,
        employerId: req.user.id,
      },
      include: {
        employer: { select: { name: true, companyName: true } },
      },
    });
    res.status(201).json(job);
  } catch (e) {
    next(e);
  }
});

jobsRouter.patch('/:id', authMiddleware('EMPLOYER'), async (req, res, next) => {
  try {
    const existing = await prisma.job.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.employerId !== req.user.id) {
      return res.status(404).json({ error: 'Job not found' });
    }
    const schema = z.object({
      title: z.string().min(3).optional(),
      description: z.string().min(20).optional(),
      location: z.string().min(2).optional(),
      salaryRange: z.string().optional().nullable(),
      employmentType: z.string().optional(),
      featured: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }

    const job = await prisma.job.update({
      where: { id: req.params.id },
      data: parsed.data,
      include: {
        employer: { select: { name: true, companyName: true } },
      },
    });
    res.json(job);
  } catch (e) {
    next(e);
  }
});

jobsRouter.delete('/:id', authMiddleware('EMPLOYER'), async (req, res, next) => {
  try {
    const existing = await prisma.job.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.employerId !== req.user.id) {
      return res.status(404).json({ error: 'Job not found' });
    }
    await prisma.job.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});
