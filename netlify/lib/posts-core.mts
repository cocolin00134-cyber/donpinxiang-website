// 部落格文章 API 的核心邏輯（與儲存方式分開，方便測試）
import { createHash, timingSafeEqual } from "node:crypto";

export interface Store {
  get(key: string, opts?: { type: "json" }): Promise<any>;
  setJSON(key: string, value: unknown): Promise<unknown>;
  delete(key: string): Promise<unknown>;
  list(opts?: { prefix?: string }): Promise<{ blobs: { key: string }[] }>;
}

const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };
const VIDEO_HOSTS = [
  "youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be",
  "instagram.com", "www.instagram.com",
  "facebook.com", "www.facebook.com", "m.facebook.com", "fb.watch",
];
const MAX = { title: 120, summary: 200, body: 20000, tags: 8, tag: 20, url: 500, videos: 4 };

export function json(data: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...extra } });
}

function sameKey(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function isAuthorized(req: Request, apiKey: string | undefined) {
  if (!apiKey) return false;
  const h = req.headers.get("authorization") || "";
  const m = /^Bearer\s+(.+)$/i.exec(h);
  return !!m && sameKey(m[1].trim(), apiKey);
}

function httpsUrl(v: unknown): string | null {
  if (typeof v !== "string" || v.length > MAX.url) return null;
  try { const u = new URL(v); return u.protocol === "https:" ? u.toString() : null; } catch { return null; }
}

function videoUrl(v: unknown): string | null {
  const u = httpsUrl(v);
  if (!u) return null;
  return VIDEO_HOSTS.includes(new URL(u).hostname) ? u : null;
}

function cleanSlug(s: unknown): string | null {
  if (typeof s !== "string") return null;
  const v = s.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9-]{0,59}$/.test(v) ? v : null;
}

function autoSlug(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}-${Math.random().toString(36).slice(2, 7)}`;
}

export function validate(input: any): { ok: true; post: any } | { ok: false; error: string } {
  if (!input || typeof input !== "object") return { ok: false, error: "請送出 JSON 物件" };
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const body = typeof input.body === "string" ? input.body.trim() : "";
  if (!title || title.length > MAX.title) return { ok: false, error: `title 必填，最長 ${MAX.title} 字` };
  if (!body || body.length > MAX.body) return { ok: false, error: `body 必填，最長 ${MAX.body} 字` };
  const summary = typeof input.summary === "string" ? input.summary.trim().slice(0, MAX.summary) : "";
  let slug: string | null = null;
  if (input.slug !== undefined && input.slug !== null && input.slug !== "") {
    slug = cleanSlug(input.slug);
    if (!slug) return { ok: false, error: "slug 只能用英文小寫、數字與連字號，最長 60 字" };
  }
  let cover: string | null = null;
  if (input.cover) { cover = httpsUrl(input.cover); if (!cover) return { ok: false, error: "cover 必須是 https 圖片網址" }; }
  let tags: string[] = [];
  if (input.tags !== undefined) {
    if (!Array.isArray(input.tags) || input.tags.length > MAX.tags || input.tags.some((t: unknown) => typeof t !== "string" || !t.trim() || t.length > MAX.tag))
      return { ok: false, error: `tags 必須是文字陣列，最多 ${MAX.tags} 個，每個最長 ${MAX.tag} 字` };
    tags = input.tags.map((t: string) => t.trim());
  }
  let videos: string[] = [];
  if (input.videos !== undefined) {
    if (!Array.isArray(input.videos) || input.videos.length > MAX.videos) return { ok: false, error: `videos 最多 ${MAX.videos} 支` };
    for (const v of input.videos) { const u = videoUrl(v); if (!u) return { ok: false, error: "videos 只接受 YouTube、Instagram、Facebook 的 https 網址" }; videos.push(u); }
  }
  const status = input.status === "draft" ? "draft" : "published";
  let date = new Date();
  if (input.date) { const d = new Date(input.date); if (isNaN(d.getTime())) return { ok: false, error: "date 格式錯誤，請用 ISO 8601，例如 2026-12-27T20:00:00+08:00" }; date = d; }
  return { ok: true, post: { slug, title, summary, body, cover, tags, videos, status, date: date.toISOString() } };
}

const summaryOf = (p: any) => ({ slug: p.slug, title: p.title, summary: p.summary, cover: p.cover, tags: p.tags, date: p.date });

export async function handle(req: Request, store: Store, apiKey: string | undefined): Promise<Response> {
  const url = new URL(req.url);
  const parts = url.pathname.replace(/\/+$/, "").split("/").filter(Boolean); // ["api","posts",slug?]
  const slug = parts[2] ? decodeURIComponent(parts[2]) : null;
  const authed = isAuthorized(req, apiKey);
  const m = req.method.toUpperCase();

  if (m === "GET" && !slug) {
    const { blobs } = await store.list({ prefix: "post/" });
    const posts: any[] = [];
    for (const b of blobs.slice(0, 200)) { const p = await store.get(b.key, { type: "json" }); if (p && (p.status === "published" || authed)) posts.push(p); }
    posts.sort((a, b) => (a.date < b.date ? 1 : -1));
    return json({ posts: posts.slice(0, 100).map(summaryOf) }, 200, { "cache-control": authed ? "no-store" : "public, max-age=60" });
  }
  if (m === "GET" && slug) {
    const k = cleanSlug(slug); if (!k) return json({ error: "找不到文章" }, 404);
    const p = await store.get(`post/${k}`, { type: "json" });
    if (!p || (p.status !== "published" && !authed)) return json({ error: "找不到文章" }, 404);
    return json({ post: p }, 200, { "cache-control": authed ? "no-store" : "public, max-age=60" });
  }

  if (m === "POST" || m === "DELETE") {
    if (!apiKey) return json({ error: "伺服器尚未設定 BLOG_API_KEY" }, 503);
    if (!authed) return json({ error: "未授權：請在 Authorization 標頭帶上 Bearer 金鑰" }, 401, { "www-authenticate": "Bearer" });
  }

  if (m === "POST" && !slug) {
    const len = Number(req.headers.get("content-length") || 0);
    if (len > 200_000) return json({ error: "內容過大" }, 413);
    let input: any; try { input = await req.json(); } catch { return json({ error: "不是有效的 JSON" }, 400); }
    const v = validate(input); if (!v.ok) return json({ error: v.error }, 400);
    const post = v.post; post.slug = post.slug || autoSlug(new Date());
    const old = await store.get(`post/${post.slug}`, { type: "json" });
    if (old && !input.date) post.date = old.date; // 更新舊文章時保留原發布時間
    post.updated = new Date().toISOString();
    await store.setJSON(`post/${post.slug}`, post);
    return json({ ok: true, created: !old, slug: post.slug, url: `/blog/?p=${post.slug}`, status: post.status }, old ? 200 : 201);
  }
  if (m === "DELETE" && slug) {
    const k = cleanSlug(slug); if (!k) return json({ error: "找不到文章" }, 404);
    const old = await store.get(`post/${k}`, { type: "json" });
    if (!old) return json({ error: "找不到文章" }, 404);
    await store.delete(`post/${k}`);
    return json({ ok: true, deleted: k });
  }
  return json({ error: "不支援的操作" }, 405, { allow: "GET, POST, DELETE" });
}
