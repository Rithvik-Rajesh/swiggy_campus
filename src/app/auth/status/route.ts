import { ALLOW_REAL_ORDERS } from '@/server/swiggy/config';
import { readSession } from '@/server/swiggy/session';
import type { SwiggyStatus } from '@/types';

export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ connected: !!readSession().access_token, realOrders: ALLOW_REAL_ORDERS } satisfies SwiggyStatus);
}
