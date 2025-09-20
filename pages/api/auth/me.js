import { requireAuth } from '../_middleware/withAuth';

export default async function handler(req, res) {
  // CORS
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return res.status(204).end();
  }
  res.setHeader('Access-Control-Allow-Origin', '*');

  const user = await requireAuth(req, res);
  if (!user) return;
  // return basic user info (no password)
  return res.json({ id: user.id, email: user.email, role: user.role, tenant: { slug: user.tenantSlug, plan: user.tenantPlan } });
}
