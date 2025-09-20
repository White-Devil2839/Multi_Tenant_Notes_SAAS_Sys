import prisma from '../_lib/prisma';
import { requireAuth } from '../_middleware/withAuth';

export default async function handler(req, res) {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET,PUT,DELETE,OPTIONS');
    return res.status(204).end();
  }
  res.setHeader('Access-Control-Allow-Origin', '*');

  const user = await requireAuth(req, res);
  if (!user) return;

  const { id } = req.query;

  const note = await prisma.note.findUnique({ where: { id } });
  if (!note || note.tenantId !== user.tenantId) return res.status(404).json({ error: 'Not found' });

  if (req.method === 'GET') return res.json(note);

  if (req.method === 'PUT') {
    const { title, content } = req.body || {};
    const updated = await prisma.note.update({
      where: { id },
      data: { title: title ?? note.title, content: content ?? note.content },
    });
    return res.json(updated);
  }

  if (req.method === 'DELETE') {
    await prisma.note.delete({ where: { id } });
    return res.status(204).end();
  }

  res.status(405).end();
}
