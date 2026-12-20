import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import { finishLogin } from '@/server/swiggy/oauth';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  try {
    await finishLogin(searchParams.get('code'), searchParams.get('state'));
  } catch (e) {
    return new Response((e as Error).message, { status: 400 });
  }
  redirect('/');
}
