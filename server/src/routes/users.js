import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';

export const usersRouter = Router();

usersRouter.get('/me', authMiddleware(), async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        companyName: true,
        bio: true,
        skills: true,
        createdAt: true,
      },
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (e) {
    next(e);
  }
});

usersRouter.patch('/me', authMiddleware(), async (req, res, next) => {
  try {
    const employerSchema = z.object({
      name: z.string().min(2).optional(),
      companyName: z.string().min(2).optional(),
    });
    const candidateSchema = z.object({
      name: z.string().min(2).optional(),
      bio: z.string().max(2000).optional(),
      skills: z.string().max(500).optional(),
    });

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const parsed =
      user.role === 'EMPLOYER'
        ? employerSchema.safeParse(req.body)
        : candidateSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: parsed.data,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        companyName: true,
        bio: true,
        skills: true,
      },
    });
    res.json(updated);
  } catch (e) {
    next(e);
  }
});
