import prisma from '../_lib/prisma';
import { requireAuth } from '../_middleware/withAuth';

export default async function handler(req, res) {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    return res.status(204).end();
  }
  res.setHeader('Access-Control-Allow-Origin', '*');

  const user = await requireAuth(req, res);
  if (!user) return;

  if (req.method === 'GET') {
    const notes = await prisma.note.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(notes);
  }

  if (req.method === 'POST') {
    const { title, content } = req.body || {};
    if (!title) return res.status(400).json({ error: 'title required' });

    const tenant = await prisma.tenant.findUnique({ where: { id: user.tenantId } });
    if (tenant.plan === 'FREE') {
      const count = await prisma.note.count({ where: { tenantId: user.tenantId } });
      if (count >= 3) {
        return res.status(402).json({ error: 'note limit reached, upgrade to pro' });
      }
    }

    const note = await prisma.note.create({
      data: { title, content: content || '', tenantId: user.tenantId, authorId: user.id },
    });
    return res.status(201).json(note);
  }

  res.status(405).end();
}
