import "server-only";

// Kho cài đặt website dùng chung cho các mục admin (26/11/2026):
// chi nhánh, thông báo, thông tin website, trang chủ, trang, menu, chuyển hướng, nhân viên, nhật ký.
// Mỗi mục là 1 "tài liệu" JSON. Lưu ở:
//   - Supabase (bảng site_settings) khi có SUPABASE_URL + SUPABASE_SERVICE_KEY
//   - file content/site/<mục>.json khi chạy trên máy/VPS
// Chưa lưu lần nào thì web dùng nội dung có sẵn trong mã nguồn (giá trị mặc định truyền vào).
import { promises as fs } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { getSupabase } from "@/lib/supabase";
import { storeMode, StoreReadOnlyError } from "@/lib/posts-store";

export type DocKey = "branches" | "notices" | "site" | "home" | "pages" | "menu" | "redirects" | "staff" | "logs";

const DIR = path.join(process.cwd(), "content", "site");
const fileOf = (key: DocKey) => path.join(DIR, `${key}.json`);

async function readRaw(key: DocKey): Promise<unknown | null> {
  const mode = storeMode();
  if (mode === "supabase") {
    const { data, error } = await getSupabase().from("site_settings").select("data").eq("key", key).maybeSingle();
    if (error) throw new Error(`Supabase: ${error.message}`);
    return data ? data.data : null;
  }
  try {
    return JSON.parse(await fs.readFile(fileOf(key), "utf8"));
  } catch {
    return null;
  }
}

/** Đọc 1 mục (không cache). Lỗi đọc thì trả về null để trang web dùng mặc định. */
export async function readDoc<T>(key: DocKey): Promise<T | null> {
  try {
    return (await readRaw(key)) as T | null;
  } catch (e) {
    console.error(`[site-store] Không đọc được ${key}:`, e);
    return null;
  }
}

/** Đọc cho trang công khai: cache trong 1 lượt render. */
const getDocCached = cache((key: DocKey) => readDoc<unknown>(key));
export async function getDoc<T>(key: DocKey): Promise<T | null> {
  return (await getDocCached(key)) as T | null;
}

// Ghi tuần tự để 2 lần lưu cùng lúc không đè nhau
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(job: () => Promise<T>): Promise<T> {
  const next = queue.then(job, job);
  queue = next.catch(() => undefined);
  return next;
}

export async function writeDoc(key: DocKey, data: unknown): Promise<void> {
  const mode = storeMode();
  if (mode === "static") throw new StoreReadOnlyError();
  if (mode === "supabase") {
    const { error } = await getSupabase().from("site_settings").upsert({ key, data, updated_at: new Date().toISOString() });
    if (error) throw new Error(`Supabase: ${error.message}`);
    return;
  }
  await serial(async () => {
    await fs.mkdir(DIR, { recursive: true });
    const target = fileOf(key);
    const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(data, null, 1), "utf8");
    try { await fs.copyFile(target, `${target}.bak`); } catch { /* lần đầu */ }
    await fs.rename(tmp, target);
  });
}

/* ─── Nhật ký thao tác ─── */

export type LogEntry = { at: string; user: string; role: string; action: string; target?: string };
const MAX_LOGS = 3000;

/** Ghi 1 dòng nhật ký. Lỗi ghi nhật ký không làm hỏng thao tác chính. */
export async function appendLog(entry: Omit<LogEntry, "at">): Promise<void> {
  try {
    if (storeMode() === "static") return;
    await serial(async () => {
      const cur = ((await readRaw("logs")) as LogEntry[] | null) ?? [];
      cur.push({ at: new Date().toISOString(), ...entry });
      const data = cur.slice(-MAX_LOGS);
      if (storeMode() === "supabase") {
        const { error } = await getSupabase().from("site_settings").upsert({ key: "logs", data, updated_at: new Date().toISOString() });
        if (error) throw new Error(error.message);
      } else {
        await fs.mkdir(DIR, { recursive: true });
        const target = fileOf("logs");
        const tmp = `${target}.${Date.now()}.tmp`;
        await fs.writeFile(tmp, JSON.stringify(data), "utf8");
        await fs.rename(tmp, target);
      }
    });
  } catch (e) {
    console.error("[site-store] Không ghi được nhật ký:", e);
  }
}
