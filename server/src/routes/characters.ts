import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../db';
import { requireAuth, type AuthRequest } from '../middleware/requireAuth';

export const charactersRouter = Router();
charactersRouter.use(requireAuth);

function getParamId(rawId: string | string[] | undefined): string | null {
  if (typeof rawId === 'string') {
    const trimmed = rawId.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (Array.isArray(rawId) && typeof rawId[0] === 'string') {
    const trimmed = rawId[0].trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return null;
}

charactersRouter.get('/', async (req: AuthRequest, res) => {
  const characters = await prisma.character.findMany({
    where: { userId: req.userId },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      name: true,
      classId: true,
      className: true,
      ascendancy: true,
      level: true,
      schemaVersion: true,
      updatedAt: true,
    },
  });

  return res.json({ characters });
});

charactersRouter.get('/:id', async (req: AuthRequest, res) => {
  const id = getParamId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'ID de personagem inválido.' });
  }

  const character = await prisma.character.findFirst({
    where: { id, userId: req.userId },
  });

  if (!character) {
    return res.status(404).json({ error: 'Personagem não encontrado.' });
  }

  return res.json({ character });
});

charactersRouter.post('/', async (req: AuthRequest, res) => {
  const payload = req.body?.payload;
  const meta = payload?.meta;

  const classId = String(meta?.classId ?? meta?.class ?? '').trim();
  const className = String(meta?.className ?? meta?.class ?? '').trim();

  if (
    !payload ||
    payload.schemaVersion !== 1 ||
    !meta?.name ||
    !classId ||
    !className
  ) {
    return res.status(400).json({ error: 'Payload de personagem inválido.' });
  }

  const created = await prisma.character.create({
    data: {
      userId: req.userId!,
      name: String(meta.name).trim(),
      classId,
      className,
      ascendancy: String(meta.ascendancy ?? '').trim(),
      level: Number(meta.level) || 1,
      schemaVersion: 1,
      payload: payload as Prisma.InputJsonValue,
    },
  });

  return res.status(201).json({ character: created });
});

charactersRouter.put('/:id', async (req: AuthRequest, res) => {
  const id = getParamId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'ID de personagem inválido.' });
  }

  const existing = await prisma.character.findFirst({
    where: { id, userId: req.userId },
    select: { id: true },
  });

  if (!existing) {
    return res.status(404).json({ error: 'Personagem não encontrado.' });
  }

  const payload = req.body?.payload;
  const meta = payload?.meta;

  const classId =
    meta?.classId !== undefined || meta?.class !== undefined
      ? String(meta?.classId ?? meta?.class ?? '').trim() || undefined
      : undefined;

  const className =
    meta?.className !== undefined || meta?.class !== undefined
      ? String(meta?.className ?? meta?.class ?? '').trim() || undefined
      : undefined;

  const updated = await prisma.character.update({
    where: { id: existing.id },
    data: {
      name: meta?.name ? String(meta.name).trim() : undefined,
      classId,
      className,
      ascendancy:
        meta?.ascendancy !== undefined ? String(meta.ascendancy).trim() : undefined,
      level: meta?.level !== undefined ? Number(meta.level) || 1 : undefined,
      payload: payload as Prisma.InputJsonValue,
    },
  });

  return res.json({ character: updated });
});

charactersRouter.delete('/:id', async (req: AuthRequest, res) => {
  const id = getParamId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'ID de personagem inválido.' });
  }

  const deleted = await prisma.character.deleteMany({
    where: { id, userId: req.userId },
  });

  if (deleted.count === 0) {
    return res.status(404).json({ error: 'Personagem não encontrado.' });
  }

  return res.status(204).send();
});