"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Hotel,
  Utensils,
  Camera,
  Search,
  Layers,
  Navigation,
  Loader2,
  Globe,
  Heart,
} from "lucide-react";
import { motion } from "framer-motion";

const MapView = dynamic(() => import("@/components/map/map-view"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full bg-gray-100 dark:bg-gray-800 rounded-2xl">
      <div className="text-center">
        <div className="w-12 h-12 rounded-xl gradient-brand flex items-center justify-center mx-auto mb-3 animate-pulse">
          <MapPin className="w-6 h-6 text-white" />
        </div>
        <p className="text-gray-500 text-sm">Loading map...</p>
      </div>
    </div>
  ),
});

type Category = "attraction" | "hotel" | "restaurant";

type Place = {
  id: string;
  name: string;
  category: Category;
  lat: number;
  lon: number;
  description: string;
  rating: number;
};

type CitySuggestion = {
  id: number;
  label: string;
  lat: number;
  lon: number;
};

const categoryConfig: Record<
  Category,
  { icon: typeof Camera; color: string; labelKey: "attractions" | "hotels" | "restaurants" }
> = {
  attraction: { icon: Camera, color: "bg-[#2563EB]", labelKey: "attractions" },
  hotel: { icon: Hotel, color: "bg-[#8B5CF6]", labelKey: "hotels" },
  restaurant: { icon: Utensils, color: "bg-[#F59E0B]", labelKey: "restaurants" },
};

const DEFAULT_CENTER: [number, number] = [35.6762, 139.6503]; // Tokyo
const DEFAULT_ZOOM = 13;

// Saved places aren't keyed by this page's place ids (those come from SerpApi
// and won't match across sessions), so identity for "is this already saved"
// is derived from name + rounded coordinates instead.
const savedKeyFor = (place: { name: string; lat: number; lon: number }) =>
  `${place.name}|${place.lat.toFixed(4)}|${place.lon.toFixed(4)}`;

export default function MapPage() {
  const t = useTranslations("map");

  const [destinationQuery, setDestinationQuery] = useState("Tokyo, Japan");
  const [suggestions, setSuggestions] = useState<CitySuggestion[]>([]);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const [center, setCenter] = useState<[number, number]>(DEFAULT_CENTER);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [places, setPlaces] = useState<Place[]>([]);
  // Tracks which center the current `places`/`loadError` belong to, so
  // "loading" can be derived during render instead of toggled inside the
  // effect (avoids synchronous setState-in-effect).
  const [loadedCenter, setLoadedCenter] = useState<[number, number] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const loadingPlaces = !loadedCenter || loadedCenter[0] !== center[0] || loadedCenter[1] !== center[1];

  const [activeFilter, setActiveFilter] = useState<Category | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);

  // Maps savedKeyFor(place) -> SavedPlace db id, for rendering filled hearts
  // and knowing which id to delete when unsaving.
  const [savedKeys, setSavedKeys] = useState<Record<string, string>>({});
  const [pendingSaveKey, setPendingSaveKey] = useState<string | null>(null);

  // Load the user's already-saved places once, so hearts render correctly
  // even before any place from this search has been saved.
  useEffect(() => {
    fetch("/api/saved")
      .then((r) => r.json())
      .then((d) => {
        const entries: Record<string, string> = {};
        for (const sp of d?.savedPlaces ?? []) {
          if (sp.latitude == null || sp.longitude == null) continue;
          entries[savedKeyFor({ name: sp.name, lat: sp.latitude, lon: sp.longitude })] = sp.id;
        }
        setSavedKeys(entries);
      })
      .catch(() => {});
  }, []);

  const toggleSave = (place: Place) => {
    const key = savedKeyFor(place);
    const existingId = savedKeys[key];
    setPendingSaveKey(key);

    if (existingId) {
      fetch(`/api/saved?id=${existingId}`, { method: "DELETE" })
        .then(() => {
          setSavedKeys((prev) => {
            const next = { ...prev };
            delete next[key];
            return next;
          });
        })
        .finally(() => setPendingSaveKey(null));
    } else {
      const [city, country] = destinationQuery.split(",").map((part) => part.trim());
      fetch("/api/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: place.name,
          description: place.description,
          category: place.category,
          city,
          country: country || city,
          latitude: place.lat,
          longitude: place.lon,
          rating: place.rating,
        }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d?.savedPlace?.id) {
            setSavedKeys((prev) => ({ ...prev, [key]: d.savedPlace.id }));
          }
        })
        .finally(() => setPendingSaveKey(null));
    }
  };

  // Close the destination dropdown when clicking outside it.
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setSuggestOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Debounced worldwide city/country lookup via OpenStreetMap Nominatim.
  useEffect(() => {
    const term = destinationQuery.trim();
    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      if (term.length < 2) {
        setSuggestions([]);
        setSearching(false);
        return;
      }
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&q=${encodeURIComponent(
            term
          )}`,
          { signal: controller.signal, headers: { "Accept-Language": "en" } }
        );
        const data = await res.json();
        const seen = new Set<string>();
        const found: CitySuggestion[] = [];
        for (const item of data) {
          const a = item.address ?? {};
          const city =
            a.city || a.town || a.village || a.municipality || a.state || a.county || item.name;
          const country = a.country;
          if (!city || !country) continue;
          const label = `${city}, ${country}`;
          if (seen.has(label)) continue;
          seen.add(label);
          found.push({ id: item.place_id, label, lat: Number(item.lat), lon: Number(item.lon) });
        }
        setSuggestions(found);
        setSuggestOpen(true);
      } catch {
        // Ignore aborted/failed lookups.
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [destinationQuery]);

  // Fetch real nearby hotels/restaurants/attractions whenever the map center
  // changes, so the sidebar list always matches whatever city is selected.
  useEffect(() => {
    let active = true;
    fetch(`/api/places?lat=${center[0]}&lon=${center[1]}`)
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        if (d?.error) {
          setLoadError(true);
          setPlaces([]);
        } else {
          setLoadError(false);
          setPlaces(d?.places ?? []);
        }
        setLoadedCenter(center);
      })
      .catch(() => {
        if (!active) return;
        setLoadError(true);
        setPlaces([]);
        setLoadedCenter(center);
      });
    return () => {
      active = false;
    };
  }, [center]);

  const selectCity = (place: CitySuggestion) => {
    setDestinationQuery(place.label);
    setSuggestOpen(false);
    setActiveFilter(null);
    setSelectedPlace(null);
    setCenter([place.lat, place.lon]);
    setZoom(13);
  };

  const filteredPlaces = places.filter((p) => {
    if (activeFilter && p.category !== activeFilter) return false;
    return true;
  });

  return (
    <div className="flex h-[calc(100vh-0px)] overflow-hidden">
      {/* Left Sidebar */}
      <div className="w-80 shrink-0 bg-white dark:bg-gray-900 border-r border-border/50 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-border/50">
          <h1 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
            {t("title")}
          </h1>

          {/* Worldwide destination search */}
          <div ref={containerRef} className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={destinationQuery}
              onChange={(e) => {
                setDestinationQuery(e.target.value);
                setSuggestOpen(true);
              }}
              onFocus={() => suggestions.length > 0 && setSuggestOpen(true)}
              placeholder={t("searchPlaceholder")}
              autoComplete="off"
              className="w-full pl-9 pr-9 py-2 rounded-xl border border-border bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {searching && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 animate-spin" />
            )}
            {suggestOpen && suggestions.length > 0 && (
              <ul className="absolute z-20 mt-1.5 w-full max-h-64 overflow-auto rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg">
                {suggestions.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => selectCity(s)}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <Globe className="w-4 h-4 text-[#2563EB] shrink-0" />
                      <span className="font-medium text-gray-900 dark:text-white truncate">
                        {s.label}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Filters */}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setActiveFilter(null)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeFilter === null
                  ? "gradient-brand text-white"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
              }`}
            >
              All
            </button>
            {Object.entries(categoryConfig).map(([key, config]) => {
              const Icon = config.icon;
              return (
                <button
                  key={key}
                  onClick={() => setActiveFilter(activeFilter === key ? null : (key as Category))}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    activeFilter === key
                      ? `${config.color} text-white`
                      : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {t(config.labelKey)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Places List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {loadingPlaces && (
            <div className="flex flex-col items-center justify-center text-center py-12 text-gray-400">
              <Loader2 className="w-6 h-6 animate-spin mb-2" />
              <p className="text-sm">{t("loading")}</p>
            </div>
          )}

          {!loadingPlaces && loadError && (
            <div className="flex flex-col items-center justify-center text-center py-12 text-gray-400">
              <p className="text-sm">{t("loadError")}</p>
            </div>
          )}

          {!loadingPlaces && !loadError && filteredPlaces.length === 0 && (
            <div className="flex flex-col items-center justify-center text-center py-12 text-gray-400">
              <p className="text-sm">{t("noResults")}</p>
            </div>
          )}

          {!loadingPlaces &&
            !loadError &&
            filteredPlaces.map((place) => {
              const config = categoryConfig[place.category];
              const Icon = config.icon;
              const key = savedKeyFor(place);
              const isSaved = Boolean(savedKeys[key]);
              return (
                <motion.div
                  key={place.id}
                  initial={{ x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  onClick={() => setSelectedPlace(place)}
                  className={`p-3 rounded-xl cursor-pointer transition-all border ${
                    selectedPlace?.id === place.id
                      ? "border-[#2563EB] bg-blue-50 dark:bg-blue-950/30"
                      : "border-transparent hover:bg-gray-50 dark:hover:bg-gray-800"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-xl ${config.color} flex items-center justify-center shrink-0`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 dark:text-white text-sm truncate">
                        {place.name}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5 truncate">{place.description}</div>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-yellow-400 text-xs">★</span>
                        <span className="text-xs font-medium text-gray-600">{place.rating}</span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSave(place);
                      }}
                      disabled={pendingSaveKey === key}
                      className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 shrink-0 disabled:opacity-50"
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? "fill-red-500 text-red-500" : "text-gray-300"}`} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
        </div>
      </div>

      {/* Map Area */}
      <div className="flex-1 relative">
        <MapView
          places={filteredPlaces}
          selectedPlace={selectedPlace}
          onSelectPlace={(p) => setSelectedPlace(p as Place)}
          center={center}
          zoom={zoom}
        />

        {/* Place Detail Popup */}
        {selectedPlace && (
          <motion.div
            initial={{ y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-border/50 p-4 w-72 z-[400]"
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">{selectedPlace.name}</h3>
                <Badge
                  variant={selectedPlace.category === "hotel" ? "secondary" : selectedPlace.category === "restaurant" ? "warning" : "default"}
                  className="mt-1"
                >
                  {selectedPlace.category}
                </Badge>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => toggleSave(selectedPlace)}
                  disabled={pendingSaveKey === savedKeyFor(selectedPlace)}
                  className="text-gray-400 hover:text-red-500 disabled:opacity-50"
                >
                  <Heart
                    className={`w-5 h-5 ${
                      savedKeys[savedKeyFor(selectedPlace)] ? "fill-red-500 text-red-500" : ""
                    }`}
                  />
                </button>
                <button
                  onClick={() => setSelectedPlace(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
            </div>
            <p className="text-sm text-gray-500 mb-3">{selectedPlace.description}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <span className="text-yellow-400">★</span>
                <span className="text-sm font-semibold">{selectedPlace.rating}</span>
              </div>
              <Button
                size="sm"
                variant="gradient"
                className="rounded-lg"
                onClick={() =>
                  window.open(
                    `https://www.openstreetmap.org/directions?to=${selectedPlace.lat}%2C${selectedPlace.lon}`,
                    "_blank"
                  )
                }
              >
                <Navigation className="w-3.5 h-3.5" />
                {t("directions")}
              </Button>
            </div>
          </motion.div>
        )}

        {/* Map Controls */}
        <div className="absolute top-4 right-4 z-[400] flex flex-col gap-2">
          <Button size="icon" variant="outline" className="w-10 h-10 rounded-xl bg-white dark:bg-gray-800 shadow-lg border-border/50">
            <Layers className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
