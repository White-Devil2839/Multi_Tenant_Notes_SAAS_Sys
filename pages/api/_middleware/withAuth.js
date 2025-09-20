import jwt from 'jsonwebtoken';
import prisma from '../_lib/prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'please-change-this-secret';

export async function requireAuth(req, res) {
  const auth = req.headers.authorization || '';
  const m = auth.match(/^Bearer (.+)$/);
  if (!m) {
    res.status(401).json({ error: 'missing auth token' });
    return null;
  }
  const token = m[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await prisma.user.findUnique({ where: { id: payload.userId }, include: { tenant: true } });
    if (!user) {
      res.status(401).json({ error: 'invalid token' });
      return null;
    }
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
      tenantSlug: user.tenant.slug,
      tenantPlan: user.tenant.plan
    };
    return req.user;
  } catch (err) {
    res.status(401).json({ error: 'invalid token' });
    return null;
  }
}
