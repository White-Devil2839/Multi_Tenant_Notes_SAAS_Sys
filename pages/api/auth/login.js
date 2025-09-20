import prisma from '../_lib/prisma';
import bcrypt from 'bcrypt';
import { signToken } from '../_lib/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });

  const user = await prisma.user.findUnique({ where: { email }, include: { tenant: true } });
  if (!user) return res.status(401).json({ error: 'invalid credentials' });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: 'invalid credentials' });

  const token = signToken({ userId: user.id, role: user.role, tenantId: user.tenantId, tenantSlug: user.tenant.slug });
  return res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      tenant: { slug: user.tenant.slug, plan: user.tenant.plan }
    }
  });
}
