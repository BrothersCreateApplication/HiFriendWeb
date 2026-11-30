import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

// Phiên đăng nhập + phân quyền cho trang quản trị (26/11/2026).
// Token cookie "admin_token" = base64(JSON) + "." + HMAC-SHA256 (khoá TOKEN_SECRET), hạn 30 phút, tự gia hạn khi đang dùng.
// Vai trò:
//   owner  – Chủ sở hữu: đăng nhập bằng ADMIN_PASSWORD (luôn vào được, dự phòng khi quên tài khoản)
//   admin  – Quản trị: toàn quyền trừ tài khoản chủ sở hữu
//   editor – Biên tập: bài viết, thư viện, trang chủ, trang, menu, thông báo, chuyển hướng
//   sale   – Sale nhượng quyền: chỉ Data nhượng quyền
//   branch – Quản lý chi nhánh: Data đặt chỗ + thông tin của 1 chi nhánh được giao

export type Role = "owner" | "admin" | "editor" | "sale" | "branch";
export type Session = { role: Role; uid: string; name: string; branch?: string; exp: number };

export const ROLE_LABEL: Record<Role, string> = {
  owner: "Chủ sở hữu",
  admin: "Quản trị",
  editor: "Biên tập",
  sale: "Sale nhượng quyền",
  branch: "Quản lý chi nhánh",
};

/** Quyền theo khu vực. */
export type Area = "posts" | "media" | "content" | "branches" | "site" | "franchise" | "booking" | "staff" | "logs";
const AREA_ROLES: Record<Area, Role[]> = {
  posts: ["owner", "admin", "editor"],
  media: ["owner", "admin", "editor", "branch"],
  content: ["owner", "admin", "editor"], // trang chủ, trang, menu, thông báo, chuyển hướng
  branches: ["owner", "admin", "branch"],
  site: ["owner", "admin"],
  franchise: ["owner", "admin", "sale"],
  booking: ["owner", "admin", "branch"],
  staff: ["owner", "admin"],
  logs: ["owner", "admin"],
};
export const canAccess = (role: Role, area: Area) => AREA_ROLES[area].includes(role);

export const TOKEN_TTL_MS = 30 * 60 * 1000;

function secret(): string {
  const s = process.env.TOKEN_SECRET;
  if (!s) throw new Error("Thiếu biến môi trường TOKEN_SECRET.");
  return s;
}

export function signSession(s: Omit<Session, "exp">): string {
  const payload = Buffer.from(JSON.stringify({ ...s, iat: Date.now(), exp: Date.now() + TOKEN_TTL_MS })).toString("base64");
  const sig = crypto.createHmac("sha256", secret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function readSession(token: string | undefined): Session | null {
  if (!token || !process.env.TOKEN_SECRET) return null;
  try {
    const [b64, sig] = token.split(".");
    if (!b64 || !sig) return null;
    const expected = crypto.createHmac("sha256", secret()).update(b64).digest("hex");
    if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const p = JSON.parse(Buffer.from(b64, "base64").toString());
    if (!p.exp || Date.now() > p.exp) return null;
    // Token cũ (trước 26/11/2026) chỉ có role "admin" và không có uid: coi là chủ sở hữu
    if (!p.uid) return { role: "owner", uid: "owner", name: "Chủ sở hữu", exp: p.exp };
    if (!(p.role in ROLE_LABEL)) return null;
    return { role: p.role, uid: String(p.uid), name: String(p.name ?? ""), branch: p.branch || undefined, exp: p.exp };
  } catch {
    return null;
  }
}

export const getSession = (req: NextRequest) => readSession(req.cookies.get("admin_token")?.value);

/** Giữ tương thích: còn phiên hợp lệ hay không. */
export function verifyAdminToken(token: string | undefined): boolean {
  return readSession(token) !== null;
}

export function setSessionCookie(res: NextResponse, token: string) {
  res.cookies.set("admin_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TOKEN_TTL_MS / 1000,
  });
}

function originOk(req: NextRequest): boolean {
  if (req.method === "GET" || req.method === "HEAD") return true;
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/**
 * Kiểm tra đăng nhập + quyền. Trả về { session } nếu được phép, hoặc { res } là response lỗi.
 * Lệnh ghi (POST/PUT/PATCH/DELETE) còn phải gửi từ chính trang web (chặn trang lạ gửi lệnh hộ).
 */
export function requireAdmin(req: NextRequest, area?: Area): { session: Session; res?: undefined } | { session?: undefined; res: NextResponse } {
  const session = getSession(req);
  if (!session) return { res: NextResponse.json({ error: "Phiên đăng nhập đã hết, vui lòng đăng nhập lại." }, { status: 401 }) };
  if (!originOk(req)) return { res: NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 }) };
  if (area && !canAccess(session.role, area)) {
    return { res: NextResponse.json({ error: "Tài khoản của bạn không có quyền với mục này." }, { status: 403 }) };
  }
  return { session };
}

/** Dạng cũ cho các route bài viết / ảnh: trả về response lỗi hoặc null. */
export function guardAdmin(req: NextRequest, area?: Area): NextResponse | null {
  return requireAdmin(req, area).res ?? null;
}

export function errorJson(e: unknown, status = 500) {
  const message = e instanceof Error ? e.message : "Lỗi không xác định";
  return NextResponse.json({ error: message }, { status });
}

/* ─── Mật khẩu nhân viên (scrypt) ─── */

export function hashPassword(pw: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(pw, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function checkPassword(pw: string, stored: string): boolean {
  const [alg, salt, hash] = stored.split("$");
  if (alg !== "scrypt" || !salt || !hash) return false;
  const got = crypto.scryptSync(pw, salt, 64);
  const want = Buffer.from(hash, "hex");
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}
