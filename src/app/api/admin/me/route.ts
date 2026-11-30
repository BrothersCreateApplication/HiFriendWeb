import { NextRequest, NextResponse } from 'next/server';
import { getSession, setSessionCookie, signSession, ROLE_LABEL } from '@/lib/admin-auth';
import { listStaff } from '@/lib/staff';

// Kiểm tra phiên + gia hạn thêm 30 phút. Trả về tên, vai trò, chi nhánh (nếu có) để trang admin ẩn/hiện menu theo quyền.
export async function GET(req: NextRequest) {
  const s = getSession(req);
  if (!s) return NextResponse.json({ authenticated: false }, { status: 401 });

  // Tài khoản nhân viên bị khoá / xoá thì đăng xuất ngay
  if (s.uid !== 'owner') {
    const acc = (await listStaff()).find((a) => a.id === s.uid);
    if (!acc || !acc.active) return NextResponse.json({ authenticated: false }, { status: 401 });
    s.role = acc.role;
    s.name = acc.name;
    s.branch = acc.branch;
  }

  const res = NextResponse.json({ authenticated: true, role: s.role, roleLabel: ROLE_LABEL[s.role], name: s.name, branch: s.branch ?? null });
  setSessionCookie(res, signSession({ role: s.role, uid: s.uid, name: s.name, branch: s.branch }));
  return res;
}
