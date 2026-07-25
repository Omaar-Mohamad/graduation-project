"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Link } from "@/i18n/navigation";
import {
  Plane,
  TrendingUp,
  Globe,
  Calendar,
  Plus,
  ArrowRight,
  Brain,
  Send,
  MapPin,
  Clock,
  DollarSign,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const spendingData = [
  { month: "Jan", amount: 1200 },
  { month: "Feb", amount: 900 },
  { month: "Mar", amount: 2100 },
  { month: "Apr", amount: 1800 },
  { month: "May", amount: 3200 },
  { month: "Jun", amount: 2800 },
];

const recentTrips = [
  {
    id: "1",
    title: "Tokyo Adventure",
    destination: "Tokyo, Japan",
    dates: "Jun 15–22, 2025",
    status: "UPCOMING",
    budget: 3500,
    spent: 1200,
    image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&q=80",
    days: 7,
  },
  {
    id: "2",
    title: "Paris Getaway",
    destination: "Paris, France",
    dates: "Apr 3–8, 2025",
    status: "COMPLETED",
    budget: 2800,
    spent: 2650,
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&q=80",
    days: 5,
  },
  {
    id: "3",
    title: "Bali Escape",
    destination: "Bali, Indonesia",
    dates: "Aug 1–10, 2025",
    status: "PLANNING",
    budget: 2000,
    spent: 0,
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&q=80",
    days: 10,
  },
];

const quickActions = [
  { label: "Plan New Trip", icon: Plus, href: "/trips/new", color: "gradient-brand" },
  { label: "AI Assistant", icon: Brain, href: "/planner", color: "bg-[#8B5CF6]" },
  { label: "View Map", icon: Globe, href: "/map", color: "bg-[#14B8A6]" },
  { label: "Track Expenses", icon: DollarSign, href: "/expenses", color: "bg-[#F59E0B]" },
];

const statusColors: Record<string, string> = {
  UPCOMING: "secondary",
  COMPLETED: "success",
  PLANNING: "ghost",
  ONGOING: "accent",
};

export default function DashboardPage() {
  const t = useTranslations("dashboard");
  const { data: session } = useSession();
  const firstName = session?.user?.name?.split(" ")[0] ?? "Traveler";
  const [chatMessage, setChatMessage] = useState("");

  const stats = [
    {
      label: t("stats.totalTrips"),
      value: "12",
      icon: Plane,
      change: "+2 this month",
      color: "text-[#2563EB]",
      bg: "bg-blue-50 dark:bg-blue-950/30",
    },
    {
      label: t("stats.upcomingTrips"),
      value: "3",
      icon: Calendar,
      change: "Next in 12 days",
      color: "text-[#0EA5E9]",
      bg: "bg-cyan-50 dark:bg-cyan-950/30",
    },
    {
      label: t("stats.totalSpent"),
      value: "$12,400",
      icon: TrendingUp,
      change: "+18% vs last year",
      color: "text-[#14B8A6]",
      bg: "bg-teal-50 dark:bg-teal-950/30",
    },
    {
      label: t("stats.countriesVisited"),
      value: "8",
      icon: Globe,
      change: "On 4 continents",
      color: "text-[#8B5CF6]",
      bg: "bg-violet-50 dark:bg-violet-950/30",
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
          {t("welcome")}, {firstName} 👋
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">{t("subtitle")}</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-border/50">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${stat.color}`} />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white mb-0.5">
                    {stat.value}
                  </div>
                  <div className="text-xs text-gray-500">{stat.label}</div>
                  <div className="text-xs text-[#14B8A6] mt-1 font-medium">{stat.change}</div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Spending Chart */}
        <motion.div
          initial={{ y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Spending Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={spendingData}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                  <Tooltip formatter={(v) => [`$${v}`, "Spent"]} />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#2563EB"
                    strokeWidth={2}
                    fill="url(#colorAmount)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{t("quickActions")}</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link key={action.href} href={action.href}>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                    >
                      <div className={`w-10 h-10 rounded-xl ${action.color} flex items-center justify-center`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300 text-center">
                        {action.label}
                      </span>
                    </motion.div>
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Trips */}
        <motion.div
          initial={{ y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2"
        >
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-base">{t("recentTrips")}</CardTitle>
              <Link href="/trips">
                <Button variant="ghost" size="sm" className="text-[#2563EB] gap-1">
                  {t("viewAll")} <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentTrips.map((trip) => (
                <Link key={trip.id} href={`/trips/${trip.id}`}>
                  <motion.div
                    whileHover={{ x: 4 }}
                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                  >
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0">
                      <img src={trip.image} alt={trip.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                          {trip.title}
                        </span>
                        <Badge variant={statusColors[trip.status] as "default" | "secondary" | "ghost" | "accent" | "success"} className="shrink-0">
                          {trip.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />{trip.destination}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />{trip.days} days
                        </span>
                      </div>
                      {trip.spent > 0 && (
                        <div className="mt-1.5">
                          <Progress value={(trip.spent / trip.budget) * 100} className="h-1" />
                          <div className="flex justify-between mt-0.5">
                            <span className="text-xs text-gray-400">
                              {formatCurrency(trip.spent)} spent
                            </span>
                            <span className="text-xs text-gray-400">
                              {formatCurrency(trip.budget)} budget
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-300 shrink-0" />
                  </motion.div>
                </Link>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Assistant Widget */}
        <motion.div
          initial={{ y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="h-full flex flex-col">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl gradient-brand flex items-center justify-center">
                  <Brain className="w-4 h-4 text-white" />
                </div>
                <CardTitle className="text-base">{t("aiAssistant")}</CardTitle>
                <div className="ml-auto w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <div className="flex-1 space-y-3 mb-4">
                <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl rounded-tl-none p-3 text-sm text-gray-700 dark:text-gray-300">
                  Hello! I&apos;m your AI travel assistant. Ask me about destinations, visa requirements, or travel tips!
                </div>
                <div className="bg-[#2563EB] rounded-2xl rounded-tr-none p-3 text-sm text-white ml-8">
                  What are the best times to visit Tokyo?
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl rounded-tl-none p-3 text-sm text-gray-700 dark:text-gray-300">
                  The best times to visit Tokyo are Spring (March–May) for cherry blossoms, and Autumn (Sep–Nov) for fall foliage. Both offer perfect weather around 18–25°C! 🌸
                </div>
              </div>

              <div className="flex items-center gap-2 mt-auto">
                <input
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder={t("askAnything")}
                  className="flex-1 text-sm px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
                <Link href="/planner">
                  <Button size="icon" variant="gradient" className="rounded-xl shrink-0">
                    <Send className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
