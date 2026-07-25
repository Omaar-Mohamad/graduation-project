"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { motion } from "framer-motion";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  DollarSign, TrendingUp, TrendingDown, Wallet,
  Home, Utensils, Car, Sparkles, Calculator,
  Target, AlertTriangle, CheckCircle, RefreshCw,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

const travelStyles = {
  BUDGET: {
    label: "Budget",
    emoji: "💰",
    allocation: { accommodation: 25, food: 30, transport: 20, activities: 15, misc: 10 },
    color: "#14B8A6",
  },
  COMFORT: {
    label: "Comfort",
    emoji: "🛋️",
    allocation: { accommodation: 35, food: 25, transport: 15, activities: 20, misc: 5 },
    color: "#2563EB",
  },
  LUXURY: {
    label: "Luxury",
    emoji: "💎",
    allocation: { accommodation: 45, food: 25, transport: 10, activities: 15, misc: 5 },
    color: "#8B5CF6",
  },
  BACKPACKER: {
    label: "Backpacker",
    emoji: "🎒",
    allocation: { accommodation: 15, food: 25, transport: 30, activities: 20, misc: 10 },
    color: "#F59E0B",
  },
};

const categoryConfig = [
  { key: "accommodation", label: "Accommodation", icon: Home, color: "#2563EB" },
  { key: "food", label: "Food & Dining", icon: Utensils, color: "#0EA5E9" },
  { key: "transport", label: "Transport", icon: Car, color: "#14B8A6" },
  { key: "activities", label: "Activities", icon: Sparkles, color: "#8B5CF6" },
  { key: "misc", label: "Miscellaneous", icon: Wallet, color: "#F59E0B" },
];

const spendingForecast = [
  { day: "Day 1", planned: 180, actual: 195 },
  { day: "Day 2", planned: 160, actual: 145 },
  { day: "Day 3", planned: 200, actual: 220 },
  { day: "Day 4", planned: 150, actual: 140 },
  { day: "Day 5", planned: 180, actual: null },
  { day: "Day 6", planned: 190, actual: null },
  { day: "Day 7", planned: 170, actual: null },
];

const destinationCosts = [
  { destination: "Tokyo", perDayBudget: 120, perDayComfort: 220, perDayLuxury: 450 },
  { destination: "Paris", perDayBudget: 150, perDayComfort: 280, perDayLuxury: 600 },
  { destination: "Bali", perDayBudget: 60, perDayComfort: 120, perDayLuxury: 350 },
  { destination: "Dubai", perDayBudget: 180, perDayComfort: 350, perDayLuxury: 800 },
  { destination: "Bangkok", perDayBudget: 50, perDayComfort: 100, perDayLuxury: 300 },
];

const savingTips = [
  { tip: "Book flights 6-8 weeks in advance for 30-40% savings", impact: "HIGH", saving: "$200-400" },
  { tip: "Stay in local guesthouses instead of hotel chains", impact: "HIGH", saving: "$50-150/night" },
  { tip: "Eat at local markets and street food stalls", impact: "MEDIUM", saving: "$20-40/day" },
  { tip: "Use public transport instead of taxis", impact: "MEDIUM", saving: "$15-30/day" },
  { tip: "Book activities directly, avoid tour agencies", impact: "LOW", saving: "$10-30/activity" },
  { tip: "Travel during shoulder season (Apr-May, Sep-Oct)", impact: "HIGH", saving: "$100-300 total" },
];

export default function BudgetPage() {
  const locale = useLocale();
  const isRTL = locale === "ar";

  const [totalBudget, setTotalBudget] = useState(3500);
  const [days, setDays] = useState(7);
  const [travelers, setTravelers] = useState(2);
  const [selectedStyle, setSelectedStyle] = useState<keyof typeof travelStyles>("COMFORT");
  const [currency, setCurrency] = useState("USD");

  const style = travelStyles[selectedStyle];
  const perPersonBudget = totalBudget / travelers;
  const perDayBudget = totalBudget / days;
  const perPersonPerDay = perPersonBudget / days;

  const allocated = Object.entries(style.allocation).map(([key, pct]) => ({
    key,
    amount: (totalBudget * pct) / 100,
    percentage: pct,
  }));

  const totalSpent = 700;
  const spentPercent = Math.round((totalSpent / totalBudget) * 100);
  const remaining = totalBudget - totalSpent;
  const daysSpent = 4;
  const daysLeft = days - daysSpent;
  const dailyAllowanceLeft = remaining / Math.max(daysLeft, 1);

  const pieData = categoryConfig.map((cat) => {
    const alloc = allocated.find((a) => a.key === cat.key);
    return { name: cat.label, value: alloc?.amount || 0, color: cat.color };
  });

  const radarData = Object.entries(style.allocation).map(([key, value]) => ({
    subject: key.charAt(0).toUpperCase() + key.slice(1),
    value,
    fullMark: 50,
  }));

  const impactColors: Record<string, string> = {
    HIGH: "bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-400",
    MEDIUM: "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400",
    LOW: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <motion.div initial={{ y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center shadow-sm">
            <Calculator className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
              {locale === "ar" ? "مخطط الميزانية الذكي" : "Smart Budget Planner"}
            </h1>
            <p className="text-gray-500 text-sm mt-0.5">
              {locale === "ar" ? "وزّع ميزانيتك بذكاء وتتبع إنفاقك" : "Intelligently allocate your travel budget"}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Budget Calculator */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-[#2563EB]" />
            Trip Budget Setup
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
            <Input
              type="number"
              label="Total Budget"
              value={totalBudget}
              onChange={(e) => setTotalBudget(Number(e.target.value))}
              icon={<DollarSign className="w-4 h-4" />}
            />
            <Input
              type="number"
              label="Duration (days)"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              min={1}
            />
            <Input
              type="number"
              label="Travelers"
              value={travelers}
              onChange={(e) => setTravelers(Number(e.target.value))}
              min={1}
            />
            <div>
              <label className="block text-sm font-medium mb-1.5">Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                {["USD", "EUR", "GBP", "AED", "SAR", "JPY"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Style Selector */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Travel Style</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Object.entries(travelStyles).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => setSelectedStyle(key as keyof typeof travelStyles)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                    selectedStyle === key
                      ? "border-[#2563EB] bg-blue-50 dark:bg-blue-950/30"
                      : "border-border hover:border-gray-300"
                  }`}
                >
                  <span className="text-2xl">{val.emoji}</span>
                  <span className="text-xs font-semibold">{val.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white">
            {[
              { label: "Per Person", value: formatCurrency(perPersonBudget) },
              { label: "Per Day", value: formatCurrency(perDayBudget) },
              { label: "Per Person/Day", value: formatCurrency(perPersonPerDay) },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-xl font-bold">{stat.value}</div>
                <div className="text-white/70 text-xs">{stat.label}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Live Budget Tracker */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#14B8A6]" />
              Live Budget Tracker
            </div>
            <Badge variant={spentPercent > 80 ? "destructive" : spentPercent > 60 ? "warning" : "success"}>
              {spentPercent}% used
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
            {[
              { label: "Total Spent", value: formatCurrency(totalSpent), icon: TrendingDown, color: "text-red-500", bg: "bg-red-50 dark:bg-red-950/30" },
              { label: "Remaining", value: formatCurrency(remaining), icon: Wallet, color: "text-[#14B8A6]", bg: "bg-teal-50 dark:bg-teal-950/30" },
              { label: "Daily Allowance Left", value: formatCurrency(dailyAllowanceLeft), icon: Target, color: "text-[#8B5CF6]", bg: "bg-violet-50 dark:bg-violet-950/30" },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className={`${stat.bg} rounded-2xl p-4 flex items-center gap-3`}>
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm">
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <div>
                    <div className="text-lg font-bold text-gray-900 dark:text-white">{stat.value}</div>
                    <div className="text-xs text-gray-500">{stat.label}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <Progress value={spentPercent} className="h-3 mb-2" />
          <div className="flex justify-between text-sm text-gray-500">
            <span>Day {daysSpent} of {days}</span>
            <span>{daysLeft} days remaining</span>
          </div>

          {/* Spending Forecast Chart */}
          <div className="mt-5">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Spending Forecast vs Actual
            </h4>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={spendingForecast}>
                <defs>
                  <linearGradient id="planned" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="actual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#14B8A6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip formatter={(v) => v ? [`$${v}`, ""] : ["Forecast", ""]} />
                <Area type="monotone" dataKey="planned" stroke="#2563EB" strokeWidth={2} fill="url(#planned)" name="Planned" strokeDasharray="5 5" />
                <Area type="monotone" dataKey="actual" stroke="#14B8A6" strokeWidth={2} fill="url(#actual)" name="Actual" connectNulls={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Allocation Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Budget Allocation</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>

            <div className="space-y-3 mt-2">
              {categoryConfig.map((cat) => {
                const alloc = allocated.find((a) => a.key === cat.key);
                const Icon = cat.icon;
                return (
                  <div key={cat.key} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${cat.color}20` }}>
                      <Icon className="w-4 h-4" style={{ color: cat.color }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-gray-700 dark:text-gray-300">{cat.label}</span>
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {formatCurrency(alloc?.amount || 0)} ({alloc?.percentage}%)
                        </span>
                      </div>
                      <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${alloc?.percentage || 0}%` }}
                          transition={{ duration: 0.8 }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Radar + Style Comparison */}
        <Card>
          <CardHeader>
            <CardTitle>Style Distribution Radar</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
                <PolarRadiusAxis angle={90} domain={[0, 50]} tick={false} />
                <Radar
                  name={style.label}
                  dataKey="value"
                  stroke={style.color}
                  fill={style.color}
                  fillOpacity={0.3}
                />
                <Tooltip formatter={(v) => [`${v}%`, "Allocation"]} />
              </RadarChart>
            </ResponsiveContainer>

            {/* Destination Cost Comparison */}
            <div className="mt-2">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Cost by Destination (per day)
              </h4>
              <div className="space-y-2">
                {destinationCosts.map((dest) => {
                  const cost = selectedStyle === "BUDGET"
                    ? dest.perDayBudget
                    : selectedStyle === "LUXURY"
                    ? dest.perDayLuxury
                    : dest.perDayComfort;
                  const feasible = cost * days * travelers <= totalBudget * 0.8;
                  return (
                    <div key={dest.destination} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">{dest.destination}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                          {formatCurrency(cost)}/day
                        </span>
                        {feasible ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Savings Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#14B8A6]" />
            AI Money-Saving Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {savingTips.map((tip, i) => (
              <motion.div
                key={i}
                initial={{ y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="flex items-start gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-border/50"
              >
                <CheckCircle className="w-5 h-5 text-[#14B8A6] shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{tip.tip}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge className={impactColors[tip.impact]}>
                      {tip.impact}
                    </Badge>
                    <span className="text-xs font-semibold text-[#14B8A6]">
                      Save {tip.saving}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
