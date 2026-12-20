import { redirect } from 'next/navigation';
import { startLogin } from '@/server/swiggy/oauth';

export const dynamic = 'force-dynamic';

export async function GET() {
  redirect(await startLogin());
}
