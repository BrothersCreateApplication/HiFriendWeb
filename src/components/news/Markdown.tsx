import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { CYAN, PINK } from "@/components/BranchInfo";
import { Star } from "@/components/BranchFeature";

// Trình hiển thị markdown tối giản cho nội dung bài viết:
// ## / ### tiêu đề, đoạn văn, danh sách "-" và "1.", bảng "| a | b |", **đậm**, *nghiêng*, [liên kết](url), > trích dẫn.
// Chỗ [ĐIỀN: …] (thông tin chưa có) KHÔNG hiển thị: câu/mục chỉ còn [ĐIỀN] bị ẩn, tiêu đề không còn nội dung bên dưới cũng bị ẩn.

const FILL_RE = /\*{0,2}\[ĐIỀN:[^\]]*\]\*{0,2}/g;

/** Bỏ các chỗ [ĐIỀN: …]; trả về "" nếu dòng không còn nội dung. */
function stripFill(s: string) {
  if (!s.includes("[ĐIỀN")) return s;
  const t = s.replace(FILL_RE, "").replace(/\s{2,}/g, " ").replace(/^[\s.,;:–-]+/, "").trim();
  return /[\p{L}\p{N}]/u.test(t) ? t : "";
}

type Block =
  | { kind: "h"; level: 2 | 3; text: string; num?: number }
  | { kind: "p"; lines: string[] }
  | { kind: "ul" | "ol"; items: string[] }
  | { kind: "quote"; text: string }
  | { kind: "img"; src: string; alt: string; caption?: string }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "faq"; rows: [string, string][] }
  | { kind: "timeline"; items: { year: string; title: string; text: string }[] };

const IMG_RE = /^!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)$/;

const cells = (line: string) => line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

function parse(source: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of source.trim().split(/\n\s*\n/)) {
    const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    const first = lines[0];
    if (/^#{2,3} /.test(first)) {
      const level = first.startsWith("### ") ? 3 : 2;
      blocks.push({ kind: "h", level, text: stripFill(first.replace(/^#{2,3} /, "")) });
      const rest = lines.slice(1).join("\n");
      if (rest) blocks.push(...parse(rest));
      continue;
    }
    if (lines.every((l) => l.startsWith("|"))) {
      const body = lines.filter((l) => !/^\|[\s|:-]+\|$/.test(l));
      blocks.push({ kind: "table", head: cells(body[0]), rows: body.slice(1).map(cells) });
      continue;
    }
    if (lines.every((l) => /^[-*] /.test(l))) {
      const items = lines.map((l) => stripFill(l.slice(2))).filter(Boolean);
      if (items.length) blocks.push({ kind: "ul", items });
      continue;
    }
    if (lines.every((l) => /^\d+[.)] /.test(l))) {
      const items = lines.map((l) => stripFill(l.replace(/^\d+[.)] /, ""))).filter(Boolean);
      if (items.length) blocks.push({ kind: "ol", items });
      continue;
    }
    // Ảnh chèn từ trang admin (26/11/2026): dòng riêng dạng ![mô tả](link "chú thích")
    const img = lines.length === 1 ? IMG_RE.exec(first) : null;
    if (img && /^(\/|https:\/\/)/.test(img[2])) {
      blocks.push({ kind: "img", alt: img[1], src: img[2], caption: img[3] });
      continue;
    }
    if (lines.every((l) => l.startsWith(">"))) {
      const text = stripFill(lines.map((l) => l.replace(/^>\s?/, "")).join(" "));
      if (text) blocks.push({ kind: "quote", text });
      continue;
    }
    const kept = lines.map(stripFill).filter(Boolean);
    if (kept.length) blocks.push({ kind: "p", lines: kept });
  }
  return blocks;
}

/** Ẩn tiêu đề không còn nội dung bên dưới (trước tiêu đề cùng cấp/cao hơn kế tiếp). */
function dropEmptyHeadings(blocks: Block[]): Block[] {
  return blocks.filter((b, i) => {
    if (b.kind !== "h") return true;
    if (!b.text) return false;
    for (let j = i + 1; j < blocks.length; j++) {
      const n = blocks[j];
      if (n.kind === "h") {
        if (n.level <= b.level) return false;
        continue;
      }
      return true;
    }
    return false;
  });
}

function safeLink(raw: string): string | null {
  const href = raw.trim();
  if (href.startsWith("/") && !href.startsWith("//") && !href.startsWith("/\\")) return href;
  try {
    const url = new URL(href);
    return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol) ? href : null;
  } catch {
    return null;
  }
}

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[(.+?)\]\((.+?)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={m.index} className="font-semibold text-black">{m[1]}</strong>);
    else if (m[2]) out.push(<em key={m.index}>{m[2]}</em>);
    else if (m[3]) {
      const cls = "underline underline-offset-2 text-[#e92a90] hover:opacity-70";
      const href = safeLink(m[4]);
      out.push(
        href?.startsWith("/") ? (
          <Link key={m.index} href={href} className={cls}>{m[3]}</Link>
        ) : href ? (
          <a key={m.index} href={href} className={cls} target="_blank" rel="noopener noreferrer">{m[3]}</a>
        ) : (
          <span key={m.index}>{m[3]}</span>
        )
      );
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Ô tiêu đề bảng theo artwork headline (19/11/2026): mỗi cột có sao cùng màu khung, khung xanh/hồng xen kẽ, nghiêng nhẹ, không chuyển động. */
function HeadCell({ j, compact = false, className = "", children }: { j: number; compact?: boolean; className?: string; children: ReactNode }) {
  const cyan = j % 2 === 0;
  return (
    <th className={`text-left align-bottom ${compact ? "px-2" : "px-3"} pt-4 pb-3 border-b-2 ${className}`} style={{ borderColor: CYAN }}>
      {/* Bảng nhiều cột (từ 4 cột): chữ nhỏ trên 1 hàng; bảng còn lại giữ cỡ chữ lớn (19/11/2026) */}
      <span className={compact ? "inline-flex items-center gap-1.5 font-druk font-black uppercase text-white leading-none whitespace-nowrap text-[12px] md:text-[11px] xl:text-[12.5px]" : "inline-flex items-center gap-2 md:gap-3 font-druk font-black uppercase text-white leading-[1.15] text-[15px] md:text-[18px]"}>
        <span className="shrink-0 inline-flex"><Star color={cyan ? CYAN : PINK} rot={cyan ? "rotate-[8deg]" : "-rotate-[8deg]"} /></span>
        <span className={`relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] ${cyan ? "-rotate-2" : "rotate-3"}`} style={{ background: cyan ? CYAN : PINK }}>{children}</span>
      </span>
    </th>
  );
}

/** id neo cho tiêu đề: bỏ dấu tiếng Việt, chữ thường, gạch nối. */
export function headingId(text: string) {
  return text
    .replace(/\*\*|\[|\]\([^)]*\)/g, "")
    .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const plain = (s: string) => s.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1").replace(/\[(.+?)\]\((.+?)\)/g, "$1");

/** Mục lục (các H2 hiển thị) và danh sách FAQ (### câu hỏi + đoạn trả lời trong mục "Câu hỏi thường gặp"). */
export function outline(source: string) {
  const blocks = dropEmptyHeadings(parse(source));
  const toc = blocks.flatMap((b) => (b.kind === "h" && b.level === 2 ? [{ id: headingId(b.text), text: plain(b.text) }] : []));
  const faq: { q: string; a: string }[] = [];
  let inFaq = false;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.kind === "h" && b.level === 2) inFaq = /câu hỏi thường gặp/i.test(b.text);
    else if (inFaq && b.kind === "h" && b.level === 3) {
      const ans = blocks[i + 1];
      if (ans && ans.kind === "p") faq.push({ q: plain(b.text), a: plain(ans.lines.join(" ")) });
    }
  }
  return { toc, faq };
}

/** Mục "Câu hỏi thường gặp": gom các cặp ### câu hỏi + đoạn trả lời thành một bảng 2 cột (19/11/2026). */
function groupFaq(blocks: Block[]): Block[] {
  const out: Block[] = [];
  let inFaq = false;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.kind === "h" && b.level === 2) inFaq = /câu hỏi thường gặp/i.test(b.text);
    const next = blocks[i + 1];
    if (inFaq && b.kind === "h" && b.level === 3 && next && next.kind === "p") {
      const row: [string, string] = [b.text, next.lines.join(" ")];
      const last = out[out.length - 1];
      if (last && last.kind === "faq") last.rows.push(row);
      else out.push({ kind: "faq", rows: [row] });
      i++;
      continue;
    }
    out.push(b);
  }
  return out;
}

const YEAR_RE = /^(\d{4})\s*:\s*(.+)$/;

/** Các cặp ### "2023: tiêu đề" + đoạn văn liền nhau (từ 2 cặp) gom thành biểu đồ mốc thời gian (19/11/2026). */
function groupTimeline(blocks: Block[]): Block[] {
  const out: Block[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    const next = blocks[i + 1];
    const m = b.kind === "h" && b.level === 3 ? YEAR_RE.exec(b.text) : null;
    if (m && next && next.kind === "p") {
      const item = { year: m[1], title: m[2], text: next.lines.join(" ") };
      const last = out[out.length - 1];
      if (last && last.kind === "timeline") last.items.push(item);
      else out.push({ kind: "timeline", items: [item] });
      i++;
      continue;
    }
    out.push(b);
  }
  // Chỉ 1 mốc thì trả lại dạng tiêu đề + đoạn văn như cũ
  return out.flatMap((b): Block[] =>
    b.kind === "timeline" && b.items.length < 2
      ? [{ kind: "h", level: 3, text: `${b.items[0].year}: ${b.items[0].title}` }, { kind: "p", lines: [b.items[0].text] }]
      : [b],
  );
}

/** Vị trí chèn `insert`: sau khối nội dung thứ `after` (không tính tiêu đề), nhưng trước tiêu đề kế tiếp. */
function insertIndex(blocks: Block[], after: number) {
  let seen = 0;
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].kind !== "h") seen++;
    if (seen >= after && blocks[i + 1]?.kind === "h") return i + 1;
  }
  return blocks.length;
}

export default function Markdown({ source, insert }: { source: string; insert?: { after: number; node: ReactNode } }) {
  // Đánh số các tiêu đề mục (H2) khớp với số trong khung "Nội dung bài viết" (19/11/2026)
  let n = 0;
  const blocks = groupTimeline(groupFaq(dropEmptyHeadings(parse(source)))).map((b) => (b.kind === "h" && b.level === 2 ? { ...b, num: ++n } : b));
  const at = insert ? insertIndex(blocks, insert.after) : -1;
  return (
    <div className="font-suisse text-[16px] md:text-[17px] leading-[1.8] text-black/80 space-y-6">
      {blocks.map((b, i) => (
        <Fragment key={i}>
          {i === at && insert?.node}
          {renderBlock(b, i, blocks[i - 1]?.kind === "table" || blocks[i - 1]?.kind === "faq")}
        </Fragment>
      ))}
      {at === blocks.length && insert?.node}
    </div>
  );
}

function renderBlock(b: Block, i: number, afterTable = false) {
        switch (b.kind) {
          case "h":
            return b.level === 2 ? (
              <h2 key={i} id={headingId(b.text)} className="font-suisse font-bold uppercase text-[20px] md:text-[24px] leading-[1.3] pt-5 scroll-mt-28" style={{ color: CYAN }}>{b.num && <span className="mr-2">{b.num}.</span>}{inline(b.text)}</h2>
            ) : (
              <h3 key={i} className="font-suisse font-bold text-[18px] md:text-[20px] text-black pt-2">{inline(b.text)}</h3>
            );
          case "ul":
            return (
              <ul key={i} className="list-disc pl-6 space-y-2 marker:text-[#e92a90]">
                {b.items.map((t, j) => <li key={j}>{inline(t)}</li>)}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="list-decimal pl-6 space-y-2 marker:font-bold marker:text-[#e92a90]">
                {b.items.map((t, j) => <li key={j}>{inline(t)}</li>)}
              </ol>
            );
          case "img":
            return (
              <figure key={i} className="my-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.src} alt={b.alt} loading="lazy" decoding="async" className="w-full h-auto" />
                {b.caption && <figcaption className="text-[13px] text-black/50 mt-2 text-center">{b.caption}</figcaption>}
              </figure>
            );
          case "quote":
            return <blockquote key={i} className="border-l-4 border-[#23c3f3] pl-4 italic text-black/70">{inline(b.text)}</blockquote>;
          case "faq":
            return (
              <div key={i} className="overflow-x-auto -mx-5 px-5 md:mx-0 md:px-0">
                <table className="w-full min-w-[480px] md:min-w-0 border-collapse text-[14px] md:text-[15px] leading-[1.5]">
                  <thead>
                    <tr>
                      <HeadCell j={0} className="w-[38%]">Câu hỏi</HeadCell>
                      <HeadCell j={1}>Trả lời</HeadCell>
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map(([q, a], j) => (
                      <tr key={j} className="border-b border-black/10 even:bg-black/[0.03]">
                        <th scope="row" className="text-left px-3 py-2.5 align-top font-semibold text-black">{inline(q)}</th>
                        <td className="px-3 py-2.5 align-top">{inline(a)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "timeline":
            return (
              <ol key={i} className="relative ml-2 md:ml-3 border-l-2 space-y-9 py-2" style={{ borderColor: CYAN }}>
                {b.items.map((t, j) => {
                  const color = j % 2 === 0 ? CYAN : PINK;
                  return (
                    <li key={j} className="relative pl-7 md:pl-9">
                      <span className="absolute -left-[9px] top-[6px] h-4 w-4 rotate-45" style={{ background: color }} aria-hidden="true" />
                      <span className={`inline-block font-druk font-black text-white text-[15px] md:text-[17px] leading-none px-[0.4em] pt-[0.32em] pb-[0.28em] ${j % 2 === 0 ? "-rotate-2" : "rotate-2"}`} style={{ background: color }}>{t.year}</span>
                      <h3 className="mt-3 font-suisse font-bold uppercase text-[17px] md:text-[19px] text-black" style={{ lineHeight: 1.35 }}>{inline(t.title)}</h3>
                      <p className="mt-1.5">{inline(t.text)}</p>
                    </li>
                  );
                })}
              </ol>
            );
          case "table":
            return (
              <div key={i} className="overflow-x-auto -mx-5 px-5 md:mx-0 md:px-0">
                <table className="w-full min-w-[480px] md:min-w-0 border-collapse text-[14px] md:text-[15px] leading-[1.5]">
                  <thead>
                    <tr>
                      {b.head.map((c, j) => (
                        <HeadCell key={j} j={j} compact={b.head.length >= 4}>{inline(c)}</HeadCell>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j} className="border-b border-black/10 even:bg-black/[0.03]">
                        {r.map((c, k) => <td key={k} className="px-3 py-2.5 align-top">{inline(c)}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          default:
            return (
              // Đoạn ngay sau bảng là chú thích bảng: chữ nhỏ, in nghiêng (19/11/2026)
              <p key={i} className={afterTable ? "-mt-3 text-[13px] md:text-[14px] italic text-black/60" : undefined}>
                {b.lines.map((l, j) => (
                  <Fragment key={j}>
                    {j > 0 && <br />}
                    {inline(l)}
                  </Fragment>
                ))}
              </p>
            );
        }
}
