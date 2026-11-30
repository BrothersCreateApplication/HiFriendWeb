import { NextRequest, NextResponse } from 'next/server';
import { getSession, refreshSession, setSessionCookie, signSession, ROLE_LABEL } from '@/lib/admin-auth';

// Kiểm tra phiên + gia hạn thêm 30 phút. Trả về tên, vai trò, chi nhánh (nếu có) để trang admin ẩn/hiện menu theo quyền.
export async function GET(req: NextRequest) {
  const tokenSession = getSession(req);
  if (!tokenSession) return NextResponse.json({ authenticated: false }, { status: 401 });
  const s = await refreshSession(tokenSession);
  if (!s) return NextResponse.json({ authenticated: false }, { status: 401 });

  const res = NextResponse.json({ authenticated: true, role: s.role, roleLabel: ROLE_LABEL[s.role], name: s.name, branch: s.branch ?? null }, { headers: { 'Cache-Control': 'no-store' } });
  setSessionCookie(res, signSession({ role: s.role, uid: s.uid, name: s.name, branch: s.branch }));
  return res;
}
