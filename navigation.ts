import { NextResponse } from "next/server";

type Category = "hotel" | "restaurant" | "attraction";

type Place = {
  id: string;
  name: string;
  category: Category;
  lat: number;
  lon: number;
  description: string;
  rating: number;
};

// Cache aggressively: SerpApi's free tier is capped at 100 searches/month
// and a city's listings don't change hour to hour, so re-searching the same
// area should almost never spend another search.
type CacheEntry = { places: Place[]; at: number };
const cache = new Map<string, CacheEntry>();
const TTL = 24 * 60 * 60 * 1000; // 24 hours

// Real Google ratings are used when SerpApi returns one; this stable
// (not random) fallback only covers the rare listing with no rating yet.
function pseudoRating(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return Math.round((3.7 + (h % 12) / 10) * 10) / 10;
}

const CATEGORY_QUERIES: { category: Category; q: string }[] = [
  { category: "hotel", q: "hotels" },
  { category: "restaurant", q: "restaurants" },
  { category: "attraction", q: "tourist attractions" },
];

type SerpApiResult = {
  title?: string;
  rating?: number;
  type?: string;
  types?: string[];
  gps_coordinates?: { latitude?: number; longitude?: number };
  place_id?: string;
  data_id?: string;
};

async function fetchCategory(
  category: Category,
  q: string,
  lat: number,
  lon: number,
  key: string
): Promise<Place[]> {
  const res = await fetch(
    `https://serpapi.com/search.json?engine=google_maps&type=search&q=${encodeURIComponent(
      q
    )}&ll=@${lat},${lon},14z&api_key=${key}`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error(`SerpApi responded ${res.status}`);
  const data = await res.json();
  if (data?.error) throw new Error(data.error);

  const results = (data?.local_results ?? []) as SerpApiResult[];
  const seen = new Set<string>();
  const places: Place[] = [];

  for (const r of results) {
    const lat2 = r.gps_coordinates?.latitude;
    const lon2 = r.gps_coordinates?.longitude;
    if (!r.title || lat2 == null || lon2 == null) continue;
    if (seen.has(r.title)) continue;
    seen.add(r.title);

    const id = r.place_id || r.data_id || `${category}-${r.title}`;
    places.push({
      id,
      name: r.title,
      category,
      lat: lat2,
      lon: lon2,
      description: r.type || r.types?.[0] || (category === "hotel" ? "Hotel" : category === "restaurant" ? "Restaurant" : "Attraction"),
      rating: typeof r.rating === "number" ? r.rating : pseudoRating(id),
    });
  }
  return places;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return NextResponse.json({ error: "lat and lon required" }, { status: 400 });
  }

  const bucketKey = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const hit = cache.get(bucketKey);
  if (hit && Date.now() - hit.at < TTL) {
    return NextResponse.json({ places: hit.places });
  }

  const key = process.env.SERPAPI_KEY;
  if (!key) {
    return NextResponse.json({ error: "Missing SERPAPI_KEY", places: [] }, { status: 500 });
  }

  const results = await Promise.allSettled(
    CATEGORY_QUERIES.map(({ category, q }) => fetchCategory(category, q, lat, lon, key))
  );

  const places = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  const allFailed = results.every((r) => r.status === "rejected");

  if (allFailed) {
    return NextResponse.json({ error: "Failed to fetch places", places: [] }, { status: 502 });
  }

  cache.set(bucketKey, { places, at: Date.now() });
  return NextResponse.json({ places });
}
