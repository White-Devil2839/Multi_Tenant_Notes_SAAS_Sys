import prisma from '../../_lib/prisma';
import { requireAuth } from '../../_middleware/withAuth';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
    return res.status(204).end();
  }
  res.setHeader('Access-Control-Allow-Origin', '*');

  if (req.method !== 'POST') return res.status(405).end();

  const user = await requireAuth(req, res);
  if (!user) return;

  const { slug } = req.query;

  const tenant = await prisma.tenant.findUnique({ where: { slug } });
  if (!tenant || tenant.id !== user.tenantId) return res.status(403).json({ error: 'forbidden' });

  if (user.role !== 'ADMIN') return res.status(403).json({ error: 'admin only' });

  const updated = await prisma.tenant.update({
    where: { id: tenant.id },
    data: { plan: 'PRO' },
  });

  return res.json({ tenant: { slug: updated.slug, plan: updated.plan } });
}
