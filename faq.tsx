"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Plus,
  MapPin,
  Calendar,
  Users,
  DollarSign,
  ArrowRight,
  Search,
  Filter,
  Grid,
  List,
} from "lucide-react";
import { formatCurrency, formatDateShort } from "@/lib/utils";

const mockTrips = [
  {
    id: "1",
    title: "Tokyo Adventure",
    destination: "Tokyo",
    country: "Japan",
    startDate: "2025-06-15",
    endDate: "2025-06-22",
    numberOfDays: 7,
    numberOfTravelers: 2,
    budget: 3500,
    totalSpent: 1200,
    status: "UPCOMING",
    travelStyle: "ADVENTURE",
    coverImage: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600&q=80",
    interests: ["culture", "food", "photography"],
  },
  {
    id: "2",
    title: "Paris Getaway",
    destination: "Paris",
    country: "France",
    startDate: "2025-04-03",
    endDate: "2025-04-08",
    numberOfDays: 5,
    numberOfTravelers: 2,
    budget: 2800,
    totalSpent: 2650,
    status: "COMPLETED",
    travelStyle: "ROMANTIC",
    coverImage: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&q=80",
    interests: ["art", "food", "culture"],
  },
  {
    id: "3",
    title: "Bali Escape",
    destination: "Bali",
    country: "Indonesia",
    startDate: "2025-08-01",
    endDate: "2025-08-10",
    numberOfDays: 10,
    numberOfTravelers: 1,
    budget: 2000,
    totalSpent: 0,
    status: "PLANNING",
    travelStyle: "BACKPACKER",
    coverImage: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=80",
    interests: ["nature", "beaches", "adventure"],
  },
  {
    id: "4",
    title: "Dubai Luxury",
    destination: "Dubai",
    country: "UAE",
    startDate: "2025-12-20",
    endDate: "2025-12-27",
    numberOfDays: 7,
    numberOfTravelers: 3,
    budget: 8000,
    totalSpent: 0,
    status: "PLANNING",
    travelStyle: "LUXURY",
    coverImage: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=80",
    interests: ["shopping", "culture", "nightlife"],
  },
];

const statusConfig: Record<string, { variant: "default" | "secondary" | "success" | "warning" | "destructive" | "ghost"; label: string }> = {
  PLANNING: { variant: "ghost", label: "Planning" },
  UPCOMING: { variant: "secondary", label: "Upcoming" },
  ONGOING: { variant: "default", label: "Ongoing" },
  COMPLETED: { variant: "success", label: "Completed" },
  CANCELLED: { variant: "destructive", label: "Cancelled" },
};

export default function TripsPage() {
  const t = useTranslations("trips");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string | null>(null);

  const filtered = mockTrips.filter((trip) => {
    if (search && !trip.title.toLowerCase().includes(search.toLowerCase()) &&
        !trip.destination.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStatus && trip.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
            {t("title")}
          </h1>
          <p className="text-gray-500 mt-1">{t("subtitle")}</p>
        </div>
        <Link href="/trips/new">
          <Button variant="gradient" size="lg" className="rounded-xl">
            <Plus className="w-5 h-5" />
            {t("new")}
          </Button>
        </Link>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search trips..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>
        <div className="flex gap-2">
          {["PLANNING", "UPCOMING", "COMPLETED"].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(filterStatus === status ? null : status)}
              className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                filterStatus === status
                  ? "gradient-brand text-white border-transparent"
                  : "border-border bg-white dark:bg-gray-800 text-gray-600"
              }`}
            >
              {status}
            </button>
          ))}
          <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
            <button
              onClick={() => setView("grid")}
              className={`p-1.5 rounded-lg transition-all ${view === "grid" ? "bg-white dark:bg-gray-700 shadow-sm" : ""}`}
            >
              <Grid className="w-4 h-4 text-gray-600" />
            </button>
            <button
              onClick={() => setView("list")}
              className={`p-1.5 rounded-lg transition-all ${view === "list" ? "bg-white dark:bg-gray-700 shadow-sm" : ""}`}
            >
              <List className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Trips */}
      {filtered.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-16 h-16 rounded-2xl gradient-brand flex items-center justify-center mx-auto mb-4 opacity-50">
            <MapPin className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">{t("empty")}</h3>
          <p className="text-gray-500 mb-6">{t("emptySubtitle")}</p>
          <Link href="/trips/new">
            <Button variant="gradient" className="rounded-xl">
              <Plus className="w-4 h-4" />
              {t("new")}
            </Button>
          </Link>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((trip, index) => (
            <motion.div
              key={trip.id}
              initial={{ y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
            >
              <Link href={`/trips/${trip.id}`}>
                <Card hover className="overflow-hidden group">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={trip.coverImage}
                      alt={trip.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute top-3 left-3">
                      <Badge variant={statusConfig[trip.status].variant}>
                        {statusConfig[trip.status].label}
                      </Badge>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="font-bold text-white text-lg">{trip.title}</h3>
                      <div className="flex items-center gap-1 text-white/80 text-sm mt-0.5">
                        <MapPin className="w-3.5 h-3.5" />
                        {trip.destination}, {trip.country}
                      </div>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <div className="grid grid-cols-3 gap-3 mb-3">
                      <div className="flex flex-col items-center text-center">
                        <Calendar className="w-4 h-4 text-gray-400 mb-0.5" />
                        <span className="text-xs font-semibold text-gray-900 dark:text-white">
                          {trip.numberOfDays}d
                        </span>
                        <span className="text-xs text-gray-400">Days</span>
                      </div>
                      <div className="flex flex-col items-center text-center">
                        <Users className="w-4 h-4 text-gray-400 mb-0.5" />
                        <span className="text-xs font-semibold text-gray-900 dark:text-white">
                          {trip.numberOfTravelers}
                        </span>
                        <span className="text-xs text-gray-400">People</span>
                      </div>
                      <div className="flex flex-col items-center text-center">
                        <DollarSign className="w-4 h-4 text-gray-400 mb-0.5" />
                        <span className="text-xs font-semibold text-gray-900 dark:text-white">
                          {formatCurrency(trip.budget)}
                        </span>
                        <span className="text-xs text-gray-400">Budget</span>
                      </div>
                    </div>

                    {trip.totalSpent > 0 && (
                      <div>
                        <Progress
                          value={(trip.totalSpent / trip.budget) * 100}
                          className="h-1.5 mb-1"
                        />
                        <div className="flex justify-between text-xs text-gray-400">
                          <span>{formatCurrency(trip.totalSpent)} spent</span>
                          <span>{Math.round((trip.totalSpent / trip.budget) * 100)}%</span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((trip, index) => (
            <motion.div
              key={trip.id}
              initial={{ x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.06 }}
            >
              <Link href={`/trips/${trip.id}`}>
                <Card hover>
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                      <img
                        src={trip.coverImage}
                        alt={trip.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{trip.title}</h3>
                        <Badge variant={statusConfig[trip.status].variant}>
                          {statusConfig[trip.status].label}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{trip.destination}</span>
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formatDateShort(trip.startDate)}</span>
                        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{trip.numberOfTravelers}</span>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="font-bold text-gray-900 dark:text-white">
                        {formatCurrency(trip.budget)}
                      </div>
                      <div className="text-xs text-gray-400">{trip.numberOfDays} days</div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-300 shrink-0" />
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
