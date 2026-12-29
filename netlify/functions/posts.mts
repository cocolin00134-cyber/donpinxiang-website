import type { Config, Context } from "@netlify/functions";
import { getStore } from "@netlify/blobs";
import { handle } from "../lib/posts-core.mts";

export default async (req: Request, _context: Context) => {
  try {
    const store = getStore({ name: "blog-posts", consistency: "strong" });
    return await handle(req, store as any, Netlify.env.get("BLOG_API_KEY"));
  } catch (err) {
    console.error("posts api error", err instanceof Error ? err.message : err);
    return new Response(JSON.stringify({ error: "伺服器錯誤" }), { status: 500, headers: { "content-type": "application/json; charset=utf-8" } });
  }
};

export const config: Config = {
  path: ["/api/posts", "/api/posts/*"],
  method: ["GET", "POST", "DELETE"],
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
