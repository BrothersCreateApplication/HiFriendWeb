import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookie, sameOrigin } from '@/lib/admin-auth';

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Yêu cầu không hợp lệ.' }, { status: 403 });
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
