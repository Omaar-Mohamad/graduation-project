import { NextResponse } from "next/server";

// In-memory cache of search results keyed by query term. This means each
// distinct query costs at most ONE Unsplash call per hour regardless of how
// many cards (or variety seeds) request it — critical for staying under the
// demo app's 50 requests/hour limit, especially in dev where Next's fetch
// cache isn't reliably applied.
type CacheEntry = { urls: string[]; at: number };
const cache = new Map<string, CacheEntry>();
const TTL = 60 * 60 * 1000; // 1 hour

let rateLimited = false;

async function getResults(term: string, key: string): Promise<string[]> {
  const hit = cache.get(term);
  if (hit && Date.now() - hit.at < TTL) return hit.urls;

  const res = await fetch(
    `https://api.unsplash.com/search/photos?per_page=10&orientation=landscape&content_filter=high&query=${encodeURIComponent(
      term
    )}`,
    { headers: { Authorization: `Client-ID ${key}` }, cache: "no-store" }
  );

  if (res.status === 403 || res.status === 429) {
    rateLimited = true;
    throw new Error("rate-limited");
  }
  if (!res.ok) throw new Error(`Unsplash responded ${res.status}`);

  const data = await res.json();
  const urls = ((data?.results ?? []) as { urls?: { regular?: string } }[])
    .map((r) => r?.urls?.regular)
    .filter((u): u is string => Boolean(u));

  cache.set(term, { urls, at: Date.now() });
  rateLimited = false;
  return urls;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.trim();
  const fb = searchParams.get("fb")?.trim();
  // Seed to pick a different photo among the top results for variety.
  const idx = Math.abs(Number(searchParams.get("i")) || 0);

  if (!query) {
    return NextResponse.json({ error: "Missing query" }, { status: 400 });
  }

  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) {
    return NextResponse.json({ url: null, source: "no-key" });
  }

  try {
    let urls = await getResults(query, key);
    if (!urls.length && fb) urls = await getResults(fb, key);

    const url = urls.length ? urls[idx % urls.length] : null;
    return NextResponse.json({ url, source: url ? "unsplash" : "none" });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    return NextResponse.json({
      url: null,
      source: msg === "rate-limited" || rateLimited ? "rate-limited" : "error",
    });
  }
}
