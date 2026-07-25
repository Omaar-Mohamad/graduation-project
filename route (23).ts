"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations, useLocale } from "next-intl";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Brain,
  MapPin,
  Calendar,
  Users,
  DollarSign,
  Sparkles,
  Sun,
  Coffee,
  Moon,
  Hotel,
  Bus,
  Lightbulb,
  Star,
  Save,
  RefreshCw,
  Share2,
  Gem,
  Search,
  Loader2,
  Utensils,
  Landmark,
  Image as ImageIcon,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { TripPlan } from "@/lib/gemini";

const travelStyles = [
  { value: "LUXURY", emoji: "💎", label: "Luxury" },
  { value: "BUDGET", emoji: "💰", label: "Budget" },
  { value: "BACKPACKER", emoji: "🎒", label: "Backpacker" },
  { value: "FAMILY", emoji: "👨‍👩‍👧‍👦", label: "Family" },
  { value: "ROMANTIC", emoji: "💑", label: "Romantic" },
  { value: "ADVENTURE", emoji: "🏔️", label: "Adventure" },
  { value: "CULTURAL", emoji: "🏛️", label: "Cultural" },
  { value: "SOLO", emoji: "🧍", label: "Solo" },
];

const interests = [
  { value: "culture", emoji: "🎭", label: "Culture" },
  { value: "food", emoji: "🍜", label: "Food & Cuisine" },
  { value: "nature", emoji: "🌿", label: "Nature" },
  { value: "adventure", emoji: "🧗", label: "Adventure" },
  { value: "history", emoji: "🏺", label: "History" },
  { value: "art", emoji: "🎨", label: "Art & Museums" },
  { value: "nightlife", emoji: "🎉", label: "Nightlife" },
  { value: "shopping", emoji: "🛍️", label: "Shopping" },
  { value: "beaches", emoji: "🏖️", label: "Beaches" },
  { value: "photography", emoji: "📸", label: "Photography" },
];

type PlaceSuggestion = {
  id: number;
  city: string;
  country: string;
  label: string;
};

function DestinationSearch({
  value,
  placeholder,
  onSelect,
}: {
  value: string;
  placeholder?: string;
  onSelect: (place: { city: string; country: string }) => void;
}) {
  // Initialized from the parent's value; the component manages its own text
  // thereafter (it sets the label itself when a suggestion is picked).
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close the dropdown when clicking outside.
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Debounced geocoding lookup via OpenStreetMap Nominatim. All state updates
  // happen inside the debounce callback (not synchronously in the effect body).
  useEffect(() => {
    const term = query.trim();
    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      if (term.length < 2) {
        setSuggestions([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&q=${encodeURIComponent(
            term
          )}`,
          { signal: controller.signal, headers: { "Accept-Language": "en" } }
        );
        const data = await res.json();
        const seen = new Set<string>();
        const places: PlaceSuggestion[] = [];
        for (const item of data) {
          const a = item.address ?? {};
          const city =
            a.city || a.town || a.village || a.municipality || a.state || a.county || item.name;
          const country = a.country;
          if (!city || !country) continue;
          const key = `${city}|${country}`;
          if (seen.has(key)) continue;
          seen.add(key);
          places.push({ id: item.place_id, city, country, label: `${city}, ${country}` });
        }
        setSuggestions(places);
        setOpen(true);
      } catch {
        // Ignore aborted/failed lookups.
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  return (
    <div ref={containerRef} className="relative sm:col-span-2">
      <Input
        label="Destination"
        placeholder={placeholder}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        icon={
          loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Search className="w-4 h-4" />
          )
        }
        autoComplete="off"
      />
      {open && suggestions.length > 0 && (
        <ul className="absolute z-20 mt-1.5 w-full max-h-64 overflow-auto rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg">
          {suggestions.map((place) => (
            <li key={place.id}>
              <button
                type="button"
                onClick={() => {
                  onSelect({ city: place.city, country: place.country });
                  setQuery(place.label);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span className="font-medium text-gray-900 dark:text-white">{place.city}</span>
                <span className="text-gray-400">·</span>
                <span className="text-gray-500">{place.country}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Module-level cache so identical queries reuse a resolved photo URL across
// cards and re-renders (also avoids redundant calls to our /api/photo route).
const photoCache = new Map<string, string>();

// Fetches a relevant photo for `query` from our cached Unsplash route. Shows a
// skeleton while loading and, if nothing is found or the image fails to load, a
// branded gradient placeholder with an icon (never a broken/random image).
function PlaceImage({
  query,
  fallbackQuery,
  seed = 0,
  alt,
  icon,
  className = "",
}: {
  query: string;
  fallbackQuery?: string;
  seed?: number;
  alt: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  const cacheKey = `${query}|${seed}`;
  const cached = photoCache.get(cacheKey);
  const [url, setUrl] = useState<string | null>(() => cached || null);
  const [done, setDone] = useState<boolean>(() => cached !== undefined);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (photoCache.has(cacheKey)) return;
    let active = true;
    const fbParam = fallbackQuery ? `&fb=${encodeURIComponent(fallbackQuery)}` : "";
    fetch(`/api/photo?q=${encodeURIComponent(query)}&i=${seed}${fbParam}`)
      .then((r) => r.json())
      .then((d) => {
        const resolved = (d?.url as string) || "";
        photoCache.set(cacheKey, resolved);
        if (!active) return;
        setUrl(resolved || null);
        setDone(true);
      })
      .catch(() => {
        if (active) setDone(true);
      });
    return () => {
      active = false;
    };
  }, [cacheKey, query, seed, fallbackQuery]);

  const showPlaceholder = failed || (done && !url);

  return (
    <div className={`relative overflow-hidden bg-gray-100 dark:bg-gray-700 ${className}`}>
      {url && !failed && (
        <img
          src={url}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
      {showPlaceholder ? (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#2563EB] via-[#0EA5E9] to-[#14B8A6] text-white/90">
          {icon ?? <ImageIcon className="h-8 w-8" />}
        </div>
      ) : (
        !loaded && <div className="absolute inset-0 animate-pulse bg-gray-200 dark:bg-gray-700" />
      )}
    </div>
  );
}

// On-theme noun per activity type (stable English) used when the localized
// category isn't suitable for an image search (e.g. Arabic itineraries).
const typeQuery: Record<string, string> = {
  attraction: "landmark",
  food: "restaurant",
  transport: "city street",
  accommodation: "hotel room",
  activity: "tourism",
};

// Category icon shown in the gradient placeholder when no photo is available.
const typeIcons: Record<string, React.ReactNode> = {
  food: <Utensils className="h-8 w-8" />,
  attraction: <Landmark className="h-8 w-8" />,
  activity: <Sparkles className="h-8 w-8" />,
  transport: <Bus className="h-8 w-8" />,
  accommodation: <Hotel className="h-8 w-8" />,
};

// Stable per-card seed so cards sharing a themed query get different photos.
function hashSeed(s: string): number {
  return Math.abs([...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7));
}

// Accent color for the category badge, keyed off the stable English `type`
// field (so it works regardless of the localized `category` label).
const typeBadgeStyles: Record<string, string> = {
  food: "text-rose-600 dark:text-rose-300 bg-white/90 dark:bg-gray-900/80",
  attraction: "text-blue-600 dark:text-blue-300 bg-white/90 dark:bg-gray-900/80",
  activity: "text-violet-600 dark:text-violet-300 bg-white/90 dark:bg-gray-900/80",
  transport: "text-teal-600 dark:text-teal-300 bg-white/90 dark:bg-gray-900/80",
  accommodation: "text-amber-600 dark:text-amber-300 bg-white/90 dark:bg-gray-900/80",
};

type Activity = TripPlan["itinerary"][number]["morning"][number];

function ActivityCard({
  activity,
  destination,
  country,
  numLocale,
  freeLabel,
}: {
  activity: Activity;
  destination: string;
  country: string;
  numLocale: string;
  freeLabel: string;
}) {
  const isFree = !activity.cost || activity.cost <= 0;
  const badge = typeBadgeStyles[activity.type] ?? "text-gray-600 bg-white/90 dark:bg-gray-900/80";

  // Search by category + city + country (e.g. "museum manama bahrain"), which
  // stays reliably on-theme. The English `category` is best for matching; for
  // Arabic itineraries fall back to the stable English type noun.
  const noun = typeQuery[activity.type] ?? "tourism";
  const categoryWord = numLocale === "ar" ? noun : activity.category || noun;
  const place = [destination, country].filter(Boolean).join(" ");
  const photoQuery = `${categoryWord} ${place}`.trim();
  const photoFallback = `${noun} ${destination}`.trim();
  const seed = hashSeed(activity.title);

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm transition-shadow hover:shadow-md">
      <div className="relative h-40">
        <PlaceImage
          key={`${photoQuery}|${seed}`}
          query={photoQuery}
          fallbackQuery={photoFallback}
          seed={seed}
          icon={typeIcons[activity.type]}
          alt={activity.title}
          className="h-full w-full"
        />
        {activity.category && (
          <span className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm backdrop-blur ${badge}`}>
            {activity.category}
          </span>
        )}
        {activity.rating > 0 && (
          <span className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-xs font-bold text-amber-600 shadow-sm backdrop-blur dark:bg-gray-900/80">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {activity.rating.toFixed(1)}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="text-xs font-medium text-[#2563EB]">{activity.time}</div>
        <h4 className="mt-0.5 font-semibold leading-snug text-gray-900 dark:text-white">
          {activity.title}
        </h4>
        {activity.location && (
          <div className="mt-1 flex items-center gap-1 text-xs text-gray-400">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{activity.location}</span>
          </div>
        )}
        <p className="mt-2 flex-1 text-sm text-gray-500 line-clamp-2 dark:text-gray-400">
          {activity.description}
        </p>
        <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-700">
          <span className="text-xs text-gray-400">{activity.duration}</span>
          <span className={`text-sm font-bold ${isFree ? "text-emerald-600" : "text-gray-900 dark:text-white"}`}>
            {isFree ? freeLabel : formatCurrency(activity.cost, "USD", numLocale)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function PlannerPage() {
  const t = useTranslations("planner");
  const locale = useLocale();
  const isRTL = locale === "ar";
  const numLocale = locale === "ar" ? "ar" : "en-US";

  const [step, setStep] = useState<"form" | "generating" | "result">("form");
  const [selectedStyle, setSelectedStyle] = useState("ADVENTURE");
  const [selectedInterests, setSelectedInterests] = useState<string[]>(["culture", "food"]);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [tripPlan, setTripPlan] = useState<TripPlan | null>(null);
  const [activeDay, setActiveDay] = useState(0);
  const [error, setError] = useState("");

  // Localized labels for the AI-generated budget breakdown keys.
  const budgetLabels: Record<string, string> = {
    accommodation: t("result.budget.accommodation"),
    food: t("result.budget.food"),
    transport: t("result.budget.transport"),
    activities: t("result.budget.activities"),
    miscellaneous: t("result.budget.miscellaneous"),
  };

  const [formData, setFormData] = useState({
    destination: "",
    country: "",
    startDate: "",
    endDate: "",
    numberOfTravelers: 2,
    budget: 2000,
    currency: "USD",
  });

  const toggleInterest = (value: string) => {
    setSelectedInterests((prev) =>
      prev.includes(value) ? prev.filter((i) => i !== value) : [...prev, value]
    );
  };

  const generatePlan = async () => {
    setError("");
    setStep("generating");
    setGenerationProgress(0);

    const interval = setInterval(() => {
      setGenerationProgress((p) => Math.min(p + Math.random() * 15, 90));
    }, 500);

    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

    try {
      const res = await fetch("/api/ai/generate-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          numberOfDays: days || 5,
          travelStyle: selectedStyle,
          interests: selectedInterests,
          language: locale,
        }),
      });

      const data = await res.json();
      clearInterval(interval);

      // Only show the result screen if the request actually succeeded AND
      // returned a plan. Otherwise fall back to the form with an error.
      if (!res.ok || !data?.plan) {
        setError(data?.error || "Failed to generate trip plan. Please try again.");
        setStep("form");
        return;
      }

      setGenerationProgress(100);
      setTimeout(() => {
        setTripPlan(data.plan);
        setActiveDay(0);
        setStep("result");
      }, 500);
    } catch {
      clearInterval(interval);
      setError("Something went wrong. Please check your connection and try again.");
      setStep("form");
    }
  };

  return (
    <div className="min-h-screen p-6 lg:p-8" dir={isRTL ? "rtl" : "ltr"}>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center shadow-sm">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
              {t("title")}
            </h1>
          </div>
          <p className="text-gray-500 dark:text-gray-400">{t("subtitle")}</p>
        </motion.div>

        <>
          {/* FORM (also shown if a previous generation left us in "result" with no plan) */}
          {(step === "form" || (step === "result" && !tripPlan)) && (
            <motion.div
              key="form"
              initial={{ y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {error && (
                <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm font-medium">
                  {error}
                </div>
              )}

              {/* Destination + Basic Info */}
              <Card>
                <CardHeader><CardTitle>{t("form.destination")}</CardTitle></CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <DestinationSearch
                    value={
                      formData.destination
                        ? `${formData.destination}${formData.country ? `, ${formData.country}` : ""}`
                        : ""
                    }
                    placeholder={t("form.destinationPlaceholder")}
                    onSelect={({ city, country }) =>
                      setFormData({ ...formData, destination: city, country })
                    }
                  />
                  <Input
                    type="date"
                    label={t("form.startDate")}
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    icon={<Calendar className="w-4 h-4" />}
                  />
                  <Input
                    type="date"
                    label={t("form.endDate")}
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    icon={<Calendar className="w-4 h-4" />}
                  />
                  <Input
                    type="number"
                    label={t("form.travelers")}
                    value={formData.numberOfTravelers}
                    onChange={(e) => setFormData({ ...formData, numberOfTravelers: Number(e.target.value) })}
                    icon={<Users className="w-4 h-4" />}
                    min={1}
                    max={20}
                  />
                  <Input
                    type="number"
                    label={`${t("form.budget")} ($)`}
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: Number(e.target.value) })}
                    icon={<DollarSign className="w-4 h-4" />}
                    min={100}
                    step={50}
                  />
                </CardContent>
              </Card>

              {/* Travel Style */}
              <Card>
                <CardHeader><CardTitle>{t("form.style")}</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {travelStyles.map((style) => (
                      <button
                        key={style.value}
                        onClick={() => setSelectedStyle(style.value)}
                        className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                          selectedStyle === style.value
                            ? "border-[#2563EB] bg-blue-50 dark:bg-blue-950/30"
                            : "border-border hover:border-gray-300"
                        }`}
                      >
                        <span className="text-2xl">{style.emoji}</span>
                        <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                          {style.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Interests */}
              <Card>
                <CardHeader><CardTitle>{t("form.interests")}</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {interests.map((interest) => (
                      <button
                        key={interest.value}
                        onClick={() => toggleInterest(interest.value)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 text-sm font-medium transition-all ${
                          selectedInterests.includes(interest.value)
                            ? "border-[#2563EB] bg-[#2563EB] text-white"
                            : "border-border hover:border-[#2563EB] text-gray-600 dark:text-gray-300"
                        }`}
                      >
                        <span>{interest.emoji}</span>
                        {interest.label}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Button
                variant="gradient"
                size="xl"
                className="w-full rounded-2xl"
                onClick={generatePlan}
                disabled={!formData.destination || !formData.startDate || !formData.endDate}
              >
                <Sparkles className="w-5 h-5" />
                {t("form.generate")}
              </Button>
            </motion.div>
          )}

          {/* GENERATING */}
          {step === "generating" && (
            <motion.div
              key="generating"
              initial={{ scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-32"
            >
              <div className="relative mb-8">
                <div className="w-24 h-24 rounded-3xl gradient-brand flex items-center justify-center shadow-2xl">
                  <Brain className="w-12 h-12 text-white" />
                </div>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-3xl border-4 border-t-transparent border-[#2563EB]/30"
                />
              </div>

              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {t("form.generating")}
              </h2>
              <p className="text-gray-500 mb-8 text-center max-w-sm">
                {t("result.crafting")}
              </p>

              <div className="w-full max-w-sm">
                <Progress value={generationProgress} className="h-2" />
                <div className="flex justify-between text-sm text-gray-400 mt-2">
                  <span>{t("result.analyzing")}</span>
                  <span>{Math.round(generationProgress)}%</span>
                </div>
              </div>

              <div className="mt-8 flex gap-2 flex-wrap justify-center">
                {[
                  t("result.steps.attractions"),
                  t("result.steps.routes"),
                  t("result.steps.hotels"),
                  t("result.steps.budget"),
                ].map((label, i) => (
                  <motion.div
                    key={label}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.5 }}
                  >
                    <Badge variant="ghost" className="text-xs">
                      <Sparkles className="w-3 h-3 mr-1" />
                      {label}
                    </Badge>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* RESULT */}
          {step === "result" && tripPlan && (
            <motion.div
              key="result"
              initial={{ y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Trip Header — clean light card */}
              <div className="rounded-3xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm sm:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex gap-4">
                    <PlaceImage
                      key={`${tripPlan.destination} ${formData.country} skyline`}
                      query={`${tripPlan.destination} ${formData.country} skyline`.trim()}
                      fallbackQuery={`${tripPlan.destination} city`.trim()}
                      icon={<MapPin className="h-7 w-7" />}
                      alt={tripPlan.destination}
                      className="hidden h-20 w-20 shrink-0 rounded-2xl sm:block"
                    />
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
                        {tripPlan.title}
                      </h2>
                      <div className="mt-1 flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                        <MapPin className="h-4 w-4 text-[#2563EB]" />
                        {tripPlan.destination}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="rounded-xl">
                      <Save className="h-4 w-4" />
                      {t("result.save")}
                    </Button>
                    <Button variant="outline" size="sm" className="rounded-xl">
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <p className="mt-4 leading-relaxed text-gray-600 dark:text-gray-300">
                  {tripPlan.overview}
                </p>
              </div>

              {/* Budget summary — minimal */}
              <div className="rounded-3xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
                <div className="mb-4 flex items-baseline justify-between">
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    {t("result.totalBudget")}
                  </span>
                  <span className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(tripPlan.totalBudget, "USD", numLocale)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {Object.entries(tripPlan.budgetBreakdown).map(([key, value]) => (
                    <div
                      key={key}
                      className="rounded-2xl bg-gray-50 p-3 text-center dark:bg-gray-700/40"
                    >
                      <div className="text-base font-bold text-gray-900 dark:text-white">
                        {formatCurrency(value, "USD", numLocale)}
                      </div>
                      <div className="mt-0.5 text-xs text-gray-400">
                        {budgetLabels[key] ?? key}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Info Cards */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { label: t("result.bestTime"), value: tripPlan.bestTimeToVisit, icon: "🌤️" },
                  { label: t("result.currency"), value: tripPlan.currency, icon: "💱" },
                  { label: t("result.language"), value: tripPlan.language, icon: "🗣️" },
                  { label: t("result.visa"), value: tripPlan.visaInfo, icon: "🛂" },
                ].map((info) => (
                  <Card key={info.label}>
                    <CardContent className="p-4">
                      <div className="mb-2 text-2xl">{info.icon}</div>
                      <div className="mb-1 text-xs text-gray-500">{info.label}</div>
                      <div className="text-sm font-semibold text-gray-900 line-clamp-2 dark:text-white">
                        {info.value}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Itinerary — day tabs + activity grid */}
              <div>
                <h3 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
                  {t("itinerary.title")}
                </h3>

                {/* Day tabs */}
                <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
                  {tripPlan.itinerary.map((day, i) => (
                    <button
                      key={day.day}
                      onClick={() => setActiveDay(i)}
                      className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                        activeDay === i
                          ? "bg-[#2563EB] text-white shadow-sm"
                          : "bg-white text-gray-600 border border-gray-200 hover:border-[#2563EB] dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700"
                      }`}
                    >
                      {t("result.day")} {day.day}
                    </button>
                  ))}
                </div>

                {/* Active day */}
                {(() => {
                  const day = tripPlan.itinerary[activeDay];
                  if (!day) return null;
                  const sections = [
                    { key: "morning" as const, icon: Coffee, label: t("itinerary.morning") },
                    { key: "afternoon" as const, icon: Sun, label: t("itinerary.afternoon") },
                    { key: "evening" as const, icon: Moon, label: t("itinerary.evening") },
                  ];
                  return (
                    <motion.div
                      key={day.day}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-lg font-bold text-gray-900 dark:text-white">
                            {day.title}
                          </h4>
                          <p className="text-sm text-gray-500">{day.theme}</p>
                        </div>
                        <span className="text-sm font-semibold text-[#14B8A6]">
                          {formatCurrency(day.dailyBudget, "USD", numLocale)}
                        </span>
                      </div>

                      {sections.map(({ key, icon: Icon, label }) => {
                        const acts = day[key];
                        if (!acts?.length) return null;
                        return (
                          <div key={key}>
                            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                              <Icon className="h-4 w-4 text-[#2563EB]" />
                              {label}
                            </div>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                              {acts.map((activity, i) => (
                                <ActivityCard
                                  key={i}
                                  activity={activity}
                                  destination={tripPlan.destination}
                                  country={formData.country}
                                  numLocale={numLocale}
                                  freeLabel={t("result.free")}
                                />
                              ))}
                            </div>
                          </div>
                        );
                      })}

                      {/* Accommodation */}
                      {day.accommodation && (
                        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                          <div className="mb-2 flex items-center gap-2">
                            <Hotel className="h-4 w-4 text-[#2563EB]" />
                            <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                              {t("result.accommodation")}
                            </span>
                            <span className="ml-auto text-sm font-bold text-gray-900 dark:text-white">
                              {formatCurrency(day.accommodation.estimatedCost, "USD", numLocale)}
                              {t("result.perNight")}
                            </span>
                          </div>
                          <div className="font-semibold text-gray-900 dark:text-white">
                            {day.accommodation.name}
                          </div>
                          <div className="mt-0.5 text-sm text-gray-500">
                            {day.accommodation.type} · {day.accommodation.area}
                          </div>
                        </div>
                      )}

                      {/* Transport */}
                      {day.transport && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <Bus className="h-4 w-4 text-gray-400" />
                          {day.transport}
                        </div>
                      )}
                    </motion.div>
                  );
                })()}
              </div>

              {/* Hidden Gems */}
              {tripPlan.hiddenGems?.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Gem className="h-5 w-5 text-[#14B8A6]" />
                      {t("result.hiddenGems")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {tripPlan.hiddenGems.map((gem, i) => (
                      <div
                        key={i}
                        className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800"
                      >
                        <PlaceImage
                          key={`${gem.name} ${tripPlan.destination}`}
                          query={`${gem.name} ${tripPlan.destination} ${formData.country}`.trim()}
                          fallbackQuery={`${tripPlan.destination} landmark`.trim()}
                          seed={hashSeed(gem.name)}
                          icon={<Gem className="h-7 w-7" />}
                          alt={gem.name}
                          className="h-36 w-full"
                        />
                        <div className="p-4">
                          <h4 className="mb-1 font-semibold text-gray-900 dark:text-white">
                            {gem.name}
                          </h4>
                          <p className="mb-2 text-sm text-gray-500">{gem.description}</p>
                          <div className="flex items-center gap-1 text-xs text-[#14B8A6]">
                            <MapPin className="h-3 w-3" />
                            {gem.location}
                          </div>
                          <div className="mt-2 flex items-start gap-1 text-xs text-amber-600">
                            <Lightbulb className="mt-0.5 h-3 w-3" />
                            {gem.tip}
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Travel Tips */}
              {tripPlan.travelTips?.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-amber-500" />
                      {t("result.travelTips")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {tripPlan.travelTips.map((tip, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <Star className="mt-0.5 h-4 w-4 shrink-0 fill-yellow-400 text-yellow-400" />
                          {tip}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button variant="gradient" size="lg" className="flex-1 rounded-xl">
                  <Save className="h-5 w-5" />
                  {t("result.saveItinerary")}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="rounded-xl"
                  onClick={() => setStep("form")}
                >
                  <RefreshCw className="h-5 w-5" />
                  {t("result.regenerate")}
                </Button>
              </div>
            </motion.div>
          )}
        </>
      </div>
    </div>
  );
}
