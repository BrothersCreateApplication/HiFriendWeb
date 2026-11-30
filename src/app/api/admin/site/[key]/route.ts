// API cho các mục cài đặt website ở trang admin (26/11/2026):
//   branches (Chi nhánh), notices (Thông báo), site (Thông tin website), home (Trang chủ), pages (Trang), menu (Menu), redirects (Chuyển hướng 301)
// GET trả về nội dung hiện tại (đã trộn mặc định). PUT lưu cả mục, ghi nhật ký, làm mới các trang web liên quan.
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin, errorJson, type Area } from "@/lib/admin-auth";
import { appendLog, readDoc, writeDoc, type DocKey } from "@/lib/site-store";
import { getHome, getMenu, getNotices, getPages, getSiteInfo, getStores } from "@/lib/site-content";
import { listRedirects, normalizePath, type RedirectRule } from "@/lib/redirects";
import { DEFAULT_SITE, HOME_SECTION_LABEL, type HomeDoc, type MenuDoc, type Notice, type PagesDoc, type SiteDoc, type SiteInfo } from "@/lib/site-types";
import type { Store } from "@/data/stores";

export const dynamic = "force-dynamic";

const KEYS = ["branches", "notices", "site", "home", "pages", "menu", "redirects"] as const;
type Key = (typeof KEYS)[number];
const AREA: Record<Key, Area> = { branches: "branches", notices: "content", site: "site", home: "content", pages: "content", menu: "content", redirects: "content" };
const LABEL: Record<Key, string> = { branches: "Chi nhánh", notices: "Thông báo", site: "Thông tin website", home: "Trang chủ", pages: "Trang", menu: "Menu", redirects: "Chuyển hướng 301" };

type Ctx = { params: Promise<{ key: string }> };

/* ─── Làm sạch dữ liệu ─── */
const str = (v: unknown, max = 500) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max) : "");
const img = (v: unknown) => {
  const s = str(v, 1000);
  return s && /^(\/|https:\/\/)/.test(s) ? s : "";
};
const webUrl = (v: unknown) => {
  const s = str(v, 500);
  if (!s) return "";
  try {
    return new URL(s).protocol === "https:" ? s : "";
  } catch {
    return "";
  }
};
const href = (v: unknown) => {
  const s = str(v, 500);
  if (!s) return "";
  return /^(\/|#|https?:\/\/|tel:|mailto:)/i.test(s) ? s : "/" + s.replace(/^\/+/, "");
};
const arr = <T,>(v: unknown, max: number, map: (x: Record<string, unknown>) => T | null): T[] =>
  Array.isArray(v) ? v.slice(0, max).map((x) => (x && typeof x === "object" ? map(x as Record<string, unknown>) : null)).filter((x): x is T => x !== null) : [];

function cleanStore(s: Record<string, unknown>): Store | null {
  const slug = str(s.slug, 60).toLowerCase().replace(/[^a-z0-9-]/g, "");
  const name = str(s.name, 120);
  if (!slug || !name) return null;
  const facade = (s.facade ?? {}) as Record<string, unknown>;
  return {
    slug,
    name,
    shortName: str(s.shortName, 60) || name,
    address: str(s.address, 300),
    opened: str(s.opened, 40),
    highlight: str(s.highlight, 300) || undefined,
    area: str(s.area, 40) || undefined,
    capacity: str(s.capacity, 40) || undefined,
    signature: str(s.signature, 200),
    desc: str(s.desc, 2000),
    hours: str(s.hours, 120) || undefined,
    mapUrl: (() => { const u = str(s.mapUrl, 1000); return /^https:\/\//.test(u) ? u : undefined; })(),
    hotline: str(s.hotline, 30) || undefined,
    facade: { src: img(facade.src), alt: str(facade.alt, 300) },
    images: arr(s.images, 30, (i) => (img(i.src) ? { src: img(i.src), alt: str(i.alt, 300) } : null)),
    zones: arr(s.zones, 20, (z) => (str(z.name, 60) ? { name: str(z.name, 60), price: str(z.price, 40), unit: str(z.unit, 40) || undefined, specs: arr(z.specs, 12, (x) => (typeof x === "string" ? x : null)).map((x) => str(x, 120)).filter(Boolean) } : null)),
    combos: arr(s.combos, 10, (c) => (str(c.title, 80) ? { title: str(c.title, 80), note: str(c.note, 200) || undefined, items: arr(c.items, 12, (it) => (str(it.label, 120) ? { label: str(it.label, 120), price: str(it.price, 40) } : null)) } : null)),
  } as Store;
}

function cleanNotice(n: Record<string, unknown>): Notice | null {
  const text = str(n.text, 300);
  if (!text) return null;
  const dt = (v: unknown) => { const s = str(v, 16); return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s) ? s : undefined; };
  return {
    id: str(n.id, 40) || Math.random().toString(36).slice(2, 10),
    text,
    linkLabel: str(n.linkLabel, 40) || undefined,
    href: href(n.href) || undefined,
    place: n.place === "popup" ? "popup" : "bar",
    tone: n.tone === "cyan" || n.tone === "black" ? n.tone : "pink",
    image: img(n.image) || undefined,
    start: dt(n.start),
    end: dt(n.end),
    active: n.active === true,
  };
}

function cleanMenuLinks(v: unknown, max = 15) {
  return arr(v, max, (l) => (str(l.label, 60) ? { label: str(l.label, 60), href: href(l.href) || "#", hidden: l.hidden === true || undefined } : null));
}

/* ─── GET ─── */
async function current(key: Key) {
  switch (key) {
    case "branches": return getStores();
    case "notices": return getNotices();
    case "home": return getHome();
    case "pages": return getPages();
    case "menu": return getMenu();
    case "redirects": return listRedirects();
    case "site": {
      const raw = ((await readDoc<SiteDoc>("site")) ?? {}) as Partial<SiteDoc>;
      const tok = raw.telegramBotToken ?? "";
      return { ...(await getSiteInfo()), telegramBotTokenMasked: tok ? `${tok.slice(0, 6)}…${tok.slice(-4)}` : "" };
    }
  }
}

export async function GET(req: NextRequest, ctx: Ctx) {
  const key = (await ctx.params).key as Key;
  if (!KEYS.includes(key)) return NextResponse.json({ error: "Không có mục này" }, { status: 404 });
  const auth = await requireAdmin(req, AREA[key]);
  if (auth.res) return auth.res;
  try {
    return NextResponse.json({ data: await current(key), saved: (await readDoc(key as DocKey)) !== null }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return errorJson(e);
  }
}

/* ─── PUT ─── */
export async function PUT(req: NextRequest, ctx: Ctx) {
  const key = (await ctx.params).key as Key;
  if (!KEYS.includes(key)) return NextResponse.json({ error: "Không có mục này" }, { status: 404 });
  const auth = await requireAdmin(req, AREA[key]);
  if (auth.res) return auth.res;
  const s = auth.session;
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
    const input = (body as { data: unknown }).data;
    let data: unknown;
    let detail = "";

    if (key === "branches") {
      let list = arr(input, 20, cleanStore);
      if (!list.length) return NextResponse.json({ error: "Cần ít nhất 1 chi nhánh có tên và đường dẫn." }, { status: 400 });
      if (new Set(list.map((x) => x.slug)).size !== list.length) return NextResponse.json({ error: "Hai chi nhánh trùng đường dẫn (slug)." }, { status: 400 });
      if (s.role === "branch") {
        // Quản lý chi nhánh chỉ được sửa chi nhánh của mình
        const cur = await getStores();
        const existing = cur.find((x) => x.slug === s.branch || x.shortName === s.branch || x.name === s.branch);
        if (!existing) return NextResponse.json({ error: "Không xác định được chi nhánh của tài khoản." }, { status: 403 });
        const submitted = list.find((x) => x.slug === existing.slug) ?? list.find((x) => x.shortName === s.branch || x.name === s.branch);
        if (!submitted) return NextResponse.json({ error: "Bạn chỉ được sửa chi nhánh của mình." }, { status: 403 });
        const mine = { ...submitted, slug: existing.slug };
        list = cur.map((x) => (x.slug === existing.slug ? mine : x));
        detail = existing.name;
      } else detail = list.map((x) => x.shortName).join(", ");
      data = list;
    } else if (key === "notices") {
      data = arr(input, 30, cleanNotice);
      detail = `${(data as Notice[]).length} thông báo`;
    } else if (key === "site") {
      const i = (input ?? {}) as Record<string, unknown>;
      const raw = ((await readDoc<SiteDoc>("site")) ?? {}) as Partial<SiteDoc>;
      const out: SiteDoc = { ...DEFAULT_SITE };
      for (const k of Object.keys(DEFAULT_SITE) as (keyof SiteInfo)[]) {
        if (k === "telegramChatBranches") continue;
        const value = k === "ogImage"
          ? img(i[k])
          : ["website", "facebook", "zalo", "youtube", "tiktok"].includes(k)
            ? webUrl(i[k])
            : str(i[k], k.startsWith("seo") ? 300 : 200);
        (out as Record<string, unknown>)[k] = value;
      }
      const tb = (i.telegramChatBranches ?? {}) as Record<string, unknown>;
      out.telegramChatBranches = Object.fromEntries(Object.entries(tb).map(([b, v]) => [str(b, 60), str(v, 40)]).filter(([b, v]) => b && v));
      // Bot token: chỉ ghi đè khi nhập mới; gửi "__xoa__" để xoá
      const newTok = str(i.telegramBotToken, 120);
      if (newTok === "__xoa__") delete out.telegramBotToken;
      else if (newTok) {
        if (!/^\d{6,12}:[A-Za-z0-9_-]{30,}$/.test(newTok)) return NextResponse.json({ error: "Bot token Telegram không đúng dạng (VD 123456789:AA...)." }, { status: 400 });
        out.telegramBotToken = newTok;
      } else if (raw.telegramBotToken) out.telegramBotToken = raw.telegramBotToken;
      data = out;
      detail = "thông tin, SEO, đo lường, Telegram";
    } else if (key === "home") {
      const i = (input ?? {}) as Partial<HomeDoc>;
      const slides = arr(i.slides, 10, (x) => (img(x.src) ? { src: img(x.src), alt: str(x.alt, 200), href: href(x.href) || undefined } : null));
      if (!slides.length) return NextResponse.json({ error: "Cần ít nhất 1 ảnh banner." }, { status: 400 });
      const sections = arr(i.sections, 20, (x) => (typeof x.key === "string" && x.key in HOME_SECTION_LABEL ? { key: x.key as HomeDoc["sections"][number]["key"], visible: x.visible !== false } : null));
      data = { slides, sections };
      detail = `${slides.length} banner, ${sections.filter((x) => x.visible).length} khối đang hiện`;
    } else if (key === "pages") {
      const i = (input ?? {}) as Record<string, Record<string, unknown>>;
      const seo = (p: Record<string, unknown> = {}) => ({ seoTitle: str(p.seoTitle, 200) || undefined, seoDescription: str(p.seoDescription, 300) || undefined, ogImage: img(p.ogImage) || undefined });
      const out: PagesDoc = {
        "gioi-thieu": { ...seo(i["gioi-thieu"]), story: arr(i["gioi-thieu"]?.story, 12, (b) => (str(b.text, 3000) ? { title: str(b.title, 120), kicker: str(b.kicker, 80) || undefined, text: str(b.text, 3000), hideTitle: b.hideTitle === true || undefined } : null)) },
        "diem-khac-biet": { ...seo(i["diem-khac-biet"]), heroTitle: str(i["diem-khac-biet"]?.heroTitle, 120) || undefined, heroText: str(i["diem-khac-biet"]?.heroText, 400) || undefined, items: arr(i["diem-khac-biet"]?.items, 6, (b) => ({ title: str(b.title, 120), desc: str(b.desc, 600) })) },
        "du-an": { ...seo(i["du-an"]), heroTitle: str(i["du-an"]?.heroTitle, 120) || undefined, heroText: str(i["du-an"]?.heroText, 400) || undefined },
        "doi-tac": seo(i["doi-tac"]),
        "lien-he": { ...seo(i["lien-he"]), heroTitle: str(i["lien-he"]?.heroTitle, 120) || undefined, heroText: str(i["lien-he"]?.heroText, 400) || undefined, introTitle: str(i["lien-he"]?.introTitle, 120) || undefined, introText: str(i["lien-he"]?.introText, 800) || undefined },
      };
      data = JSON.parse(JSON.stringify(out)); // bỏ các trường undefined
      detail = "nội dung + SEO các trang cố định";
    } else if (key === "menu") {
      const i = (input ?? {}) as Partial<MenuDoc>;
      const header = cleanMenuLinks(i.header, 12);
      const footer = arr(i.footer, 6, (c) => (str(c.title, 60) ? { title: str(c.title, 60), links: cleanMenuLinks(c.links, 12) } : null));
      if (!header.filter((l) => !l.hidden).length) return NextResponse.json({ error: "Menu đầu trang cần ít nhất 1 mục đang hiện." }, { status: 400 });
      data = { header, footer };
      detail = `${header.length} mục đầu trang, ${footer.length} cột chân trang`;
    } else if (key === "redirects") {
      const list = arr(input, 500, (r) => {
        const from = normalizePath(str(r.from, 500));
        const toRaw = str(r.to, 500);
        const to = normalizePath(toRaw);
        if (!from || from === "/" || !toRaw || from === to) return null;
        return { from, to, code: r.code === 302 ? 302 : 301, note: str(r.note, 200) || undefined, auto: r.auto === true || undefined, createdAt: str(r.createdAt, 40) || new Date().toISOString() } as RedirectRule;
      });
      const seen = new Set<string>();
      const dedup = list.filter((r) => (seen.has(r.from) ? false : (seen.add(r.from), true)));
      if (dedup.some((r) => dedup.some((x) => x.from === r.to && x.to === r.from))) {
        return NextResponse.json({ error: "Có 2 rule chuyển qua lại lẫn nhau (vòng lặp). Hãy xoá 1 rule." }, { status: 400 });
      }
      data = dedup;
      detail = `${dedup.length} rule`;
    }

    await writeDoc(key as DocKey, data);
    await appendLog({ user: s.name, role: s.role, action: `Lưu ${LABEL[key]}`, target: detail });
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, data: await current(key) });
  } catch (e) {
    return errorJson(e);
  }
}
