import "server-only";

import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { readDoc } from "@/lib/site-store";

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
const TOKEN_SIG_RE = /^[a-f0-9]{64}$/i;

function secret(): string {
  const s = process.env.TOKEN_SECRET;
  if (!s) throw new Error("Thiếu biến môi trường TOKEN_SECRET.");
  if (Buffer.byteLength(s, "utf8") < 32) throw new Error("TOKEN_SECRET phải có ít nhất 32 byte.");
  return s;
}

export function signSession(s: Omit<Session, "exp">): string {
  const payload = Buffer.from(JSON.stringify({ ...s, iat: Date.now(), exp: Date.now() + TOKEN_TTL_MS })).toString("base64");
  const sig = crypto.createHmac("sha256", secret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function readSession(token: string | undefined): Session | null {
  if (!token || !process.env.TOKEN_SECRET) return null;
  if (token.length > 4096) return null;
  try {
    const [b64, sig] = token.split(".");
    if (!b64 || !sig || !TOKEN_SIG_RE.test(sig)) return null;
    const expected = crypto.createHmac("sha256", secret()).update(b64).digest("hex");
    if (!crypto.timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(expected, "hex"))) return null;
    const p = JSON.parse(Buffer.from(b64, "base64").toString()) as Partial<Session>;
    if (typeof p.exp !== "number" || !Number.isFinite(p.exp) || Date.now() > p.exp) return null;
    if (typeof p.uid !== "string" || !p.uid || typeof p.role !== "string" || !Object.hasOwn(ROLE_LABEL, p.role)) return null;
    if (typeof p.name !== "string" || p.exp > Date.now() + TOKEN_TTL_MS + 60_000) return null;
    return {
      role: p.role as Role,
      uid: p.uid,
      name: p.name.slice(0, 120),
      branch: typeof p.branch === "string" ? p.branch.slice(0, 80) : undefined,
      exp: p.exp,
    };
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
    sameSite: "strict",
    path: "/",
    maxAge: TOKEN_TTL_MS / 1000,
    priority: "high",
  });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set("admin_token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
    priority: "high",
  });
}

/** Chỉ chấp nhận lệnh ghi cùng origin; thiếu Origin cũng bị từ chối. */
export function sameOrigin(req: NextRequest): boolean {
  if (req.method === "GET" || req.method === "HEAD") return true;
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ?? req.headers.get("host");
  if (!origin || !host) return false;
  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return false;
  try {
    const originUrl = new URL(origin);
    const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    if (originUrl.host !== host) return false;
    if (forwardedProto && originUrl.protocol !== `${forwardedProto}:`) return false;
    return originUrl.protocol === "https:" || originUrl.protocol === "http:";
  } catch {
    return false;
  }
}

type StaffSessionRecord = { id: string; role: Role; name: string; branch?: string; active: boolean };

/** Đọc lại tài khoản mỗi request để khoá/đổi quyền có hiệu lực ngay, không chờ token hết hạn. */
export async function refreshSession(session: Session): Promise<Session | null> {
  if (session.uid === "owner" && session.role === "owner") return session;
  const list = await readDoc<StaffSessionRecord[]>("staff");
  const acc = Array.isArray(list) ? list.find((item) => item.id === session.uid) : null;
  if (!acc || !acc.active || !Object.hasOwn(ROLE_LABEL, acc.role)) return null;
  return {
    role: acc.role,
    uid: acc.id,
    name: String(acc.name ?? "").slice(0, 120),
    branch: typeof acc.branch === "string" ? acc.branch.slice(0, 80) : undefined,
    exp: session.exp,
  };
}

/**
 * Kiểm tra đăng nhập + quyền. Trả về { session } nếu được phép, hoặc { res } là response lỗi.
 * Lệnh ghi (POST/PUT/PATCH/DELETE) còn phải gửi từ chính trang web (chặn trang lạ gửi lệnh hộ).
 */
export async function requireAdmin(req: NextRequest, area?: Area): Promise<{ session: Session; res?: undefined } | { session?: undefined; res: NextResponse }> {
  const tokenSession = getSession(req);
  if (!tokenSession) return { res: NextResponse.json({ error: "Phiên đăng nhập đã hết, vui lòng đăng nhập lại." }, { status: 401 }) };
  if (!sameOrigin(req)) return { res: NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 }) };
  const session = await refreshSession(tokenSession);
  if (!session) return { res: NextResponse.json({ error: "Tài khoản đã bị khoá hoặc không còn tồn tại." }, { status: 401 }) };
  if (area && !canAccess(session.role, area)) {
    return { res: NextResponse.json({ error: "Tài khoản của bạn không có quyền với mục này." }, { status: 403 }) };
  }
  return { session };
}

/** Dạng cũ cho các route bài viết / ảnh: trả về response lỗi hoặc null. */
export async function guardAdmin(req: NextRequest, area?: Area): Promise<NextResponse | null> {
  return (await requireAdmin(req, area)).res ?? null;
}

export function errorJson(e: unknown, status = 500) {
  console.error("[admin-api]", e);
  const message = process.env.NODE_ENV === "production" ? "Lỗi máy chủ, vui lòng thử lại sau." : e instanceof Error ? e.message : "Lỗi không xác định";
  return NextResponse.json({ error: message }, { status });
}

/* ─── Mật khẩu nhân viên (scrypt) ─── */

export function hashPassword(pw: string): string {
  if (pw.length > 256) throw new Error("Mật khẩu quá dài.");
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(pw, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function checkPassword(pw: string, stored: string): boolean {
  if (pw.length > 256 || stored.length > 300) return false;
  const [alg, salt, hash] = stored.split("$");
  if (alg !== "scrypt" || !salt || !hash || !/^[a-f0-9]{32}$/i.test(salt) || !/^[a-f0-9]{128}$/i.test(hash)) return false;
  const got = crypto.scryptSync(pw, salt, 64);
  const want = Buffer.from(hash, "hex");
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}
