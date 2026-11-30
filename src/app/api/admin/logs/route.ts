// Nhật ký thao tác (26/11/2026): ai làm gì, lúc nào. Chủ sở hữu và Quản trị xem được.
import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin, errorJson } from "@/lib/admin-auth";
import { readDoc, type LogEntry } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req, "logs");
  if (auth.res) return auth.res;
  try {
    const all = ((await readDoc<LogEntry[]>("logs")) ?? []).slice().reverse();
    return NextResponse.json({ items: all.slice(0, 1000), total: all.length }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return errorJson(e);
  }
}
