// Tài khoản nhân viên (26/11/2026). Chủ sở hữu (mật khẩu ADMIN_PASSWORD) và Quản trị được vào.
// Quy tắc: chỉ Chủ sở hữu tạo / sửa / khoá / xoá tài khoản Quản trị; Quản trị quản lý Biên tập, Sale, Quản lý chi nhánh.
import { NextResponse, type NextRequest } from "next/server";
import crypto from "node:crypto";
import { hashPassword, requireAdmin, errorJson, ROLE_LABEL, type Role } from "@/lib/admin-auth";
import { listStaff, saveStaff, toPublic, type StaffAccount } from "@/lib/staff";
import { appendLog } from "@/lib/site-store";

export const dynamic = "force-dynamic";

const ROLES: StaffAccount["role"][] = ["admin", "editor", "sale", "branch"];
const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function canManage(actor: Role, target: StaffAccount["role"]) {
  if (actor === "owner") return true;
  return actor === "admin" && target !== "admin";
}

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req, "staff");
  if (auth.res) return auth.res;
  try {
    return NextResponse.json({ items: (await listStaff()).map(toPublic), me: { uid: auth.session.uid, role: auth.session.role } });
  } catch (e) {
    return errorJson(e);
  }
}

/** Tạo (không có id) hoặc sửa (có id) tài khoản. */
export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req, "staff");
  if (auth.res) return auth.res;
  const s = auth.session;
  try {
    const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const list = await listStaff();
    const name = str(b.name, 80);
    const email = str(b.email, 120).toLowerCase();
    const role = ROLES.includes(b.role as StaffAccount["role"]) ? (b.role as StaffAccount["role"]) : null;
    const password = typeof b.password === "string" ? b.password : "";
    const branch = str(b.branch, 60) || undefined;
    if (!name) return NextResponse.json({ error: "Nhập tên nhân viên." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ error: "Email không hợp lệ." }, { status: 400 });
    if (!role) return NextResponse.json({ error: "Chọn vai trò." }, { status: 400 });
    if (role === "branch" && !branch) return NextResponse.json({ error: "Quản lý chi nhánh cần chọn chi nhánh." }, { status: 400 });
    if (password && password.length < 10) return NextResponse.json({ error: "Mật khẩu tối thiểu 10 ký tự." }, { status: 400 });
    if (password.length > 256) return NextResponse.json({ error: "Mật khẩu tối đa 256 ký tự." }, { status: 400 });
    if (list.some((a) => a.email === email && a.id !== b.id)) return NextResponse.json({ error: "Email này đã có tài khoản khác dùng." }, { status: 409 });

    const id = str(b.id, 40);
    if (!id) {
      if (!canManage(s.role, role)) return NextResponse.json({ error: "Chỉ Chủ sở hữu được tạo tài khoản Quản trị." }, { status: 403 });
      if (!password) return NextResponse.json({ error: "Nhập mật khẩu (tối thiểu 10 ký tự)." }, { status: 400 });
      const acc: StaffAccount = { id: crypto.randomUUID(), name, email, role, branch: role === "branch" ? branch : undefined, passHash: hashPassword(password), active: true, createdAt: new Date().toISOString() };
      list.push(acc);
      await saveStaff(list);
      await appendLog({ user: s.name, role: s.role, action: "Tạo tài khoản", target: `${name} (${email}) – ${ROLE_LABEL[role]}` });
      return NextResponse.json({ item: toPublic(acc) });
    }

    const acc = list.find((a) => a.id === id);
    if (!acc) return NextResponse.json({ error: "Không tìm thấy tài khoản." }, { status: 404 });
    if (!canManage(s.role, acc.role) || !canManage(s.role, role)) return NextResponse.json({ error: "Chỉ Chủ sở hữu được sửa tài khoản Quản trị." }, { status: 403 });
    if (acc.id === s.uid && (role !== acc.role || b.active === false)) return NextResponse.json({ error: "Không thể tự đổi vai trò hoặc tự khoá chính mình." }, { status: 400 });
    const changes: string[] = [];
    if (acc.name !== name) changes.push("tên");
    if (acc.email !== email) changes.push("email");
    if (acc.role !== role) changes.push(`vai trò → ${ROLE_LABEL[role]}`);
    if ((acc.branch ?? "") !== (role === "branch" ? branch ?? "" : "")) changes.push("chi nhánh");
    if (password) changes.push("đặt lại mật khẩu");
    if (typeof b.active === "boolean" && b.active !== acc.active) changes.push(b.active ? "mở khoá" : "khoá");
    Object.assign(acc, { name, email, role, branch: role === "branch" ? branch : undefined });
    if (password) acc.passHash = hashPassword(password);
    if (typeof b.active === "boolean") acc.active = b.active;
    await saveStaff(list);
    await appendLog({ user: s.name, role: s.role, action: "Sửa tài khoản", target: `${name}: ${changes.join(", ") || "không đổi"}` });
    return NextResponse.json({ item: toPublic(acc) });
  } catch (e) {
    return errorJson(e);
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin(req, "staff");
  if (auth.res) return auth.res;
  const s = auth.session;
  try {
    const id = req.nextUrl.searchParams.get("id") ?? "";
    const list = await listStaff();
    const acc = list.find((a) => a.id === id);
    if (!acc) return NextResponse.json({ error: "Không tìm thấy tài khoản." }, { status: 404 });
    if (acc.id === s.uid) return NextResponse.json({ error: "Không thể tự xoá chính mình." }, { status: 400 });
    if (!canManage(s.role, acc.role)) return NextResponse.json({ error: "Chỉ Chủ sở hữu được xoá tài khoản Quản trị." }, { status: 403 });
    await saveStaff(list.filter((a) => a.id !== id));
    await appendLog({ user: s.name, role: s.role, action: "Xoá tài khoản", target: `${acc.name} (${acc.email})` });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorJson(e);
  }
}
