import { logout } from '@/server/swiggy/oauth';

export async function POST() {
  logout();
  return Response.json({ ok: true });
}
