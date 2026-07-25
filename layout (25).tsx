"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  MapPin, Hotel, Utensils, Camera, Star, Trash2, Search,
  Heart, ExternalLink, Globe, Grid, List, Plus, Loader2,
} from "lucide-react";

const MapView = dynamic(() => import("@/components/map/map-view"), {
  ssr: false,
  loading: () => (
    <div className="h-full bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse flex items-center justify-center">
      <MapPin className="w-8 h-8 text-gray-300" />
    </div>
  ),
});

interface SavedPlace {
  id: string;
  name: string;
  category: string;
  address?: string;
  country?: string;
  city?: string;
  rating?: number;
  description?: string;
  imageUrl?: string;
  website?: string;
  lat?: number;
  lon?: number;
  savedAt: string;
  tripName?: string;
}

type RawSavedPlace = {
  id: string;
  name: string;
  category: string;
  address?: string | null;
  country?: string | null;
  city?: string | null;
  rating?: number | null;
  description?: string | null;
  imageUrl?: string | null;
  website?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  createdAt: string;
  trip?: { destination: string } | null;
};

const toSavedPlace = (sp: RawSavedPlace): SavedPlace => ({
  id: sp.id,
  name: sp.name,
  category: sp.category,
  address: sp.address ?? undefined,
  country: sp.country ?? undefined,
  city: sp.city ?? undefined,
  rating: sp.rating ?? undefined,
  description: sp.description ?? undefined,
  imageUrl: sp.imageUrl ?? undefined,
  website: sp.website ?? undefined,
  lat: sp.latitude ?? undefined,
  lon: sp.longitude ?? undefined,
  savedAt: sp.createdAt,
  tripName: sp.trip?.destination,
});

const categoryConfig: Record<string, { icon: typeof Camera; color: string; label: string; badgeVariant: "default" | "secondary" | "warning" | "accent" }> = {
  attraction: { icon: Camera, color: "bg-[#2563EB]", label: "Attraction", badgeVariant: "default" },
  hotel: { icon: Hotel, color: "bg-[#8B5CF6]", label: "Hotel", badgeVariant: "secondary" },
  restaurant: { icon: Utensils, color: "bg-[#F59E0B]", label: "Restaurant", badgeVariant: "warning" },
  beach: { icon: Globe, color: "bg-[#14B8A6]", label: "Beach", badgeVariant: "accent" },
  museum: { icon: Globe, color: "bg-[#EC4899]", label: "Museum", badgeVariant: "default" },
};

export default function SavedPage() {
  const locale = useLocale();
  const isRTL = locale === "ar";

  const [places, setPlaces] = useState<SavedPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"grid" | "list" | "map">("grid");
  const [search, setSearch] = useState("");
  const [filterCountry, setFilterCountry] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  const [filterTrip, setFilterTrip] = useState<string | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<SavedPlace | null>(null);

  useEffect(() => {
    fetch("/api/saved")
      .then((r) => r.json())
      .then((d) => {
        setPlaces((d?.savedPlaces ?? []).map(toSavedPlace));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const countries = [...new Set(places.map((p) => p.country).filter(Boolean))] as string[];
  const trips = [...new Set(places.map((p) => p.tripName).filter(Boolean))] as string[];

  const filtered = places.filter((p) => {
    if (search) {
      const term = search.toLowerCase();
      const matches =
        p.name.toLowerCase().includes(term) ||
        (p.city ?? "").toLowerCase().includes(term) ||
        (p.country ?? "").toLowerCase().includes(term);
      if (!matches) return false;
    }
    if (filterCountry && p.country !== filterCountry) return false;
    if (filterCategory && p.category !== filterCategory) return false;
    if (filterTrip && p.tripName !== filterTrip) return false;
    return true;
  });

  const handleRemove = (id: string) => {
    setPlaces((prev) => prev.filter((p) => p.id !== id));
    fetch(`/api/saved?id=${id}`, { method: "DELETE" }).catch(() => {});
  };

  const locatedPlaces = filtered.filter(
    (p): p is SavedPlace & { lat: number; lon: number } => p.lat != null && p.lon != null
  );

  const mapPlaces = locatedPlaces.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    lat: p.lat,
    lon: p.lon,
    description: p.description ?? "",
    rating: p.rating ?? 0,
  }));

  const mapCenter: [number, number] = locatedPlaces.length > 0
    ? [locatedPlaces[0].lat, locatedPlaces[0].lon]
    : [35.6762, 139.6503];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <motion.div initial={{ y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Heart className="w-7 h-7 text-red-500 fill-red-500" />
              {locale === "ar" ? "الأماكن المحفوظة" : "Saved Places"}
            </h1>
            <p className="text-gray-500 mt-1">
              {places.length} {locale === "ar" ? "مكان محفوظ" : "places saved across"} {countries.length} {locale === "ar" ? "دولة" : "countries"}
            </p>
          </div>
          <Link href="/map">
            <Button variant="gradient" className="rounded-xl hidden sm:flex">
              <Plus className="w-4 h-4" />
              Add Place
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* Filters + Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved places..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {/* Category filter */}
          {(["attraction", "hotel", "restaurant"] as const).map((cat) => {
            const config = categoryConfig[cat];
            const Icon = config.icon;
            return (
              <button
                key={cat}
                onClick={() => setFilterCategory(filterCategory === cat ? null : cat)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                  filterCategory === cat
                    ? `${config.color} text-white border-transparent`
                    : "border-border bg-white dark:bg-gray-800 text-gray-600"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {config.label}s
              </button>
            );
          })}

          {/* View toggles */}
          <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
            {([["grid", Grid], ["list", List], ["map", MapPin]] as const).map(([v, Icon]) => (
              <button
                key={v}
                onClick={() => setView(v as "grid" | "list" | "map")}
                className={`p-1.5 rounded-lg transition-all ${view === v ? "bg-white dark:bg-gray-700 shadow-sm" : ""}`}
              >
                <Icon className="w-4 h-4 text-gray-600" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Country + Trip Filters */}
      <div className="flex gap-2 mb-5 flex-wrap">
        <button
          onClick={() => { setFilterCountry(null); setFilterTrip(null); }}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            !filterCountry && !filterTrip ? "gradient-brand text-white" : "bg-gray-100 dark:bg-gray-800 text-gray-600"
          }`}
        >
          All Places
        </button>
        {countries.map((c) => (
          <button
            key={c}
            onClick={() => setFilterCountry(filterCountry === c ? null : c)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              filterCountry === c ? "gradient-brand text-white" : "bg-gray-100 dark:bg-gray-800 text-gray-600"
            }`}
          >
            {c}
          </button>
        ))}
        {trips.map((t) => (
          <button
            key={t}
            onClick={() => setFilterTrip(filterTrip === t ? null : t || null)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border border-dashed ${
              filterTrip === t ? "border-[#2563EB] text-[#2563EB] bg-blue-50" : "border-gray-300 text-gray-500"
            }`}
          >
            ✈ {t}
          </button>
        ))}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total Saved", value: places.length, color: "text-[#2563EB]" },
          { label: "Countries", value: countries.length, color: "text-[#14B8A6]" },
          { label: "Trips", value: trips.length, color: "text-[#8B5CF6]" },
          {
            label: "Avg Rating",
            value: places.length > 0
              ? (places.reduce((s, p) => s + (p.rating ?? 0), 0) / places.length).toFixed(1)
              : "0.0",
            color: "text-[#F59E0B]",
          },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4 text-center">
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-gray-500">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* MAP VIEW */}
      {view === "map" && (
        <div className="h-[600px] rounded-2xl overflow-hidden shadow-lg border border-border/50 mb-6">
          <MapView
            places={mapPlaces}
            selectedPlace={selectedPlace && selectedPlace.lat != null && selectedPlace.lon != null ? {
              id: selectedPlace.id,
              name: selectedPlace.name,
              category: selectedPlace.category,
              lat: selectedPlace.lat,
              lon: selectedPlace.lon,
              description: selectedPlace.description ?? "",
              rating: selectedPlace.rating ?? 0,
            } : null}
            onSelectPlace={(p) => setSelectedPlace(places.find((pl) => pl.id === p.id) || null)}
            center={mapCenter}
            zoom={10}
          />
        </div>
      )}

      {/* GRID VIEW */}
      {view === "grid" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence>
            {filtered.map((place, index) => {
              const config = categoryConfig[place.category] || categoryConfig.attraction;
              const Icon = config.icon;
              return (
                <motion.div
                  key={place.id}
                  initial={{ y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.06 }}
                  layout
                  className="group"
                >
                  <Card hover className="overflow-hidden">
                    {/* Image */}
                    <div className="relative h-44 overflow-hidden bg-gray-100 dark:bg-gray-800">
                      {place.imageUrl ? (
                        <img
                          src={place.imageUrl}
                          alt={place.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Icon className="w-10 h-10 text-gray-300" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute top-3 left-3">
                        <Badge variant={config.badgeVariant}>
                          <Icon className="w-3 h-3 mr-1" />
                          {config.label}
                        </Badge>
                      </div>
                      <button
                        onClick={() => handleRemove(place.id)}
                        className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/40 backdrop-blur flex items-center justify-center text-white/70 hover:text-red-400 hover:bg-red-900/40 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <div className="absolute bottom-3 left-3 right-3">
                        <div className="flex items-center gap-1 text-yellow-400 text-xs mb-1">
                          <Star className="w-3 h-3 fill-yellow-400" />
                          <span className="font-semibold">{place.rating}</span>
                        </div>
                      </div>
                    </div>

                    <CardContent className="p-4">
                      <h3 className="font-bold text-gray-900 dark:text-white mb-1 truncate">
                        {place.name}
                      </h3>
                      <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
                        <MapPin className="w-3 h-3" />
                        {[place.city, place.country].filter(Boolean).join(", ") || "Unknown location"}
                      </div>
                      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-3">
                        {place.description}
                      </p>

                      <div className="flex items-center justify-between">
                        {place.tripName ? (
                          <Badge variant="ghost" className="text-xs">
                            ✈ {place.tripName}
                          </Badge>
                        ) : (
                          <span className="text-xs text-gray-400">
                            {new Date(place.savedAt).toLocaleDateString()}
                          </span>
                        )}
                        <div className="flex gap-1">
                          <button
                            onClick={() => setSelectedPlace(place)}
                            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-[#2563EB] transition-colors"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                          </button>
                          {place.website && (
                            <a
                              href={place.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-[#2563EB] transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* LIST VIEW */}
      {view === "list" && (
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map((place, index) => {
              const config = categoryConfig[place.category] || categoryConfig.attraction;
              const Icon = config.icon;
              return (
                <motion.div
                  key={place.id}
                  initial={{ x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ delay: index * 0.05 }}
                  layout
                >
                  <Card>
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                        {place.imageUrl ? (
                          <img src={place.imageUrl} alt={place.name} className="w-full h-full object-cover" />
                        ) : (
                          <Icon className="w-6 h-6 text-gray-300" />
                        )}
                      </div>
                      <div className={`w-8 h-8 rounded-lg ${config.color} flex items-center justify-center shrink-0`}>
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                            {place.name}
                          </h3>
                          {place.tripName && (
                            <Badge variant="ghost" className="text-xs shrink-0">✈ {place.tripName}</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {[place.city, place.country].filter(Boolean).join(", ") || "Unknown location"}
                          </span>
                          <span className="flex items-center gap-1">
                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />{place.rating ?? "-"}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => { setSelectedPlace(place); setView("map"); }}
                          className="p-2 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-[#2563EB] transition-colors"
                        >
                          <MapPin className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleRemove(place.id)}
                          className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {loading && (
        <div className="text-center py-24">
          <Loader2 className="w-8 h-8 text-gray-300 mx-auto mb-3 animate-spin" />
          <p className="text-gray-500 text-sm">Loading saved places...</p>
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-24">
          <Heart className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No saved places</h3>
          <p className="text-gray-500">
            {search || filterCountry || filterCategory || filterTrip
              ? "No places match your search"
              : "Start saving places from the Travel Map"}
          </p>
        </div>
      )}
    </div>
  );
}
