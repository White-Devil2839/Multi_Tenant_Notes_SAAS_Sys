import prisma from '../../_lib/prisma';
import { requireAuth } from '../../_middleware/withAuth';
import bcrypt from 'bcrypt';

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
  const { email, role = 'MEMBER', name } = req.body || {};

  if (!email) return res.status(400).json({ error: 'email required' });

  const tenant = await prisma.tenant.findUnique({ where: { slug } });
  if (!tenant || tenant.id !== user.tenantId) return res.status(403).json({ error: 'forbidden' });

  if (user.role !== 'ADMIN') return res.status(403).json({ error: 'admin only' });

  // create the user with provided email and default password 'password' (for testing)
  const hashed = await bcrypt.hash('password', 10);
  const created = await prisma.user.create({
    data: { email, password: hashed, role, name: name || null, tenantId: tenant.id },
  });

  // Return basic info about created user (no password)
  return res.status(201).json({ id: created.id, email: created.email, role: created.role, tenantId: created.tenantId });
}
