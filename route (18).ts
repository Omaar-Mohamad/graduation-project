"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Plus,
  TrendingUp,
  Wallet,
  Calendar,
  X,
  DollarSign,
  ShoppingBag,
  Utensils,
  Car,
  Home,
  Heart,
  Wifi,
  FileText,
  Shield,
  Package,
  Edit,
  Trash2,
} from "lucide-react";
import { formatCurrency, EXPENSE_CATEGORY_COLORS } from "@/lib/utils";

const mockExpenses = [
  { id: "1", title: "Tokyo Hotel (3 nights)", amount: 420, category: "ACCOMMODATION", date: "2025-06-15", currency: "USD" },
  { id: "2", title: "Sushi dinner at Tsukiji", amount: 85, category: "FOOD", date: "2025-06-15", currency: "USD" },
  { id: "3", title: "Shinkansen Tokyo → Osaka", amount: 130, category: "TRANSPORT", date: "2025-06-17", currency: "USD" },
  { id: "4", title: "TeamLab Planets entry", amount: 30, category: "ACTIVITIES", date: "2025-06-16", currency: "USD" },
  { id: "5", title: "Akihabara shopping", amount: 220, category: "SHOPPING", date: "2025-06-18", currency: "USD" },
  { id: "6", title: "Ramen lunch", amount: 15, category: "FOOD", date: "2025-06-16", currency: "USD" },
  { id: "7", title: "IC Card (transit)", amount: 25, category: "TRANSPORT", date: "2025-06-15", currency: "USD" },
  { id: "8", title: "Japan visa fee", amount: 40, category: "VISA", date: "2025-06-10", currency: "USD" },
];

const categoryIcons: Record<string, React.ElementType> = {
  ACCOMMODATION: Home,
  FOOD: Utensils,
  TRANSPORT: Car,
  ACTIVITIES: TrendingUp,
  SHOPPING: ShoppingBag,
  HEALTH: Heart,
  COMMUNICATION: Wifi,
  VISA: FileText,
  INSURANCE: Shield,
  OTHER: Package,
};

const TOTAL_BUDGET = 3500;

export default function ExpensesPage() {
  const t = useTranslations("expenses");
  const locale = useLocale();
  const isRTL = locale === "ar";

  const [expenses, setExpenses] = useState(mockExpenses);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newExpense, setNewExpense] = useState({
    title: "",
    amount: "",
    category: "FOOD",
    date: new Date().toISOString().split("T")[0],
  });

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const remaining = TOTAL_BUDGET - totalSpent;
  const spentPercent = Math.round((totalSpent / TOTAL_BUDGET) * 100);

  const byCategory = Object.entries(
    expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {} as Record<string, number>)
  ).map(([category, amount]) => ({
    category,
    amount,
    percentage: Math.round((amount / totalSpent) * 100),
    color: EXPENSE_CATEGORY_COLORS[category],
  }));

  const handleAdd = () => {
    if (!newExpense.title || !newExpense.amount) return;
    setExpenses([
      {
        id: Date.now().toString(),
        title: newExpense.title,
        amount: Number(newExpense.amount),
        category: newExpense.category,
        date: newExpense.date,
        currency: "USD",
      },
      ...expenses,
    ]);
    setNewExpense({ title: "", amount: "", category: "FOOD", date: new Date().toISOString().split("T")[0] });
    setShowAddModal(false);
  };

  const handleDelete = (id: string) => {
    setExpenses(expenses.filter((e) => e.id !== id));
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
            {t("title")}
          </h1>
          <p className="text-gray-500 mt-1">{t("subtitle")}</p>
        </div>
        <Button variant="gradient" onClick={() => setShowAddModal(true)}>
          <Plus className="w-4 h-4" />
          {t("add")}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          {
            label: t("total"),
            value: formatCurrency(totalSpent),
            icon: TrendingUp,
            color: "text-[#2563EB]",
            bg: "bg-blue-50 dark:bg-blue-950/30",
            desc: `of ${formatCurrency(TOTAL_BUDGET)} budget`,
          },
          {
            label: t("remaining"),
            value: formatCurrency(remaining),
            icon: Wallet,
            color: remaining > 0 ? "text-[#14B8A6]" : "text-red-500",
            bg: remaining > 0 ? "bg-teal-50 dark:bg-teal-950/30" : "bg-red-50 dark:bg-red-950/30",
            desc: `${spentPercent}% used`,
          },
          {
            label: "Daily Average",
            value: formatCurrency(totalSpent / 7),
            icon: Calendar,
            color: "text-[#8B5CF6]",
            bg: "bg-violet-50 dark:bg-violet-950/30",
            desc: "Per day",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="p-5">
                <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
                <div className={`text-xs mt-1 font-medium ${stat.color}`}>{stat.desc}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Budget Progress */}
      <Card className="mb-6">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="font-semibold text-gray-900 dark:text-white">Budget Progress</div>
            <Badge variant={spentPercent > 90 ? "destructive" : spentPercent > 70 ? "warning" : "success"}>
              {spentPercent}% used
            </Badge>
          </div>
          <Progress value={spentPercent} className="h-3" />
          <div className="flex justify-between text-sm text-gray-500 mt-2">
            <span>{formatCurrency(totalSpent)} spent</span>
            <span>{formatCurrency(remaining)} left</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Pie Chart */}
        <Card>
          <CardHeader><CardTitle>Spending by Category</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={byCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="amount"
                >
                  {byCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Legend
                  formatter={(value) => String(value).replace("_", " ")}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Bar Chart */}
        <Card>
          <CardHeader><CardTitle>Category Breakdown</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={byCategory} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} />
                <YAxis type="category" dataKey="category" tick={{ fontSize: 11 }} width={100} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Bar dataKey="amount" radius={[0, 6, 6, 0]}>
                  {byCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Category Progress Bars */}
      <Card className="mb-6">
        <CardHeader><CardTitle>Category Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {byCategory.map(({ category, amount, percentage, color }) => {
            const Icon = categoryIcons[category] || Package;
            return (
              <div key={category}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
                      <Icon className="w-3.5 h-3.5" style={{ color }} />
                    </div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">
                      {category.replace("_", " ")}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-500">{percentage}%</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(amount)}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: color }}
                  />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Transaction List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border/50">
          {expenses.map((expense, index) => {
            const Icon = categoryIcons[expense.category] || Package;
            const color = EXPENSE_CATEGORY_COLORS[expense.category];
            return (
              <motion.div
                key={expense.id}
                initial={{ x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-4 py-3 group"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${color}20` }}
                >
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 dark:text-white text-sm truncate">
                    {expense.title}
                  </div>
                  <div className="text-xs text-gray-400 flex items-center gap-2 mt-0.5">
                    <Calendar className="w-3 h-3" />
                    {expense.date}
                    <span className="capitalize">
                      · {expense.category.replace("_", " ")}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bold text-gray-900 dark:text-white">
                    -{formatCurrency(expense.amount)}
                  </div>
                  <button
                    onClick={() => handleDelete(expense.id)}
                    className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 mt-0.5"
                  >
                    <Trash2 className="w-3.5 h-3.5 ml-auto" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </CardContent>
      </Card>

      {/* Add Expense Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-4"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 40, opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-gray-900 rounded-3xl p-6 w-full max-w-md shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-[#2563EB]" />
                  {t("add")}
                </h3>
                <button onClick={() => setShowAddModal(false)}>
                  <X className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                </button>
              </div>

              <div className="space-y-4">
                <Input
                  label="Description"
                  placeholder="e.g. Dinner at restaurant"
                  value={newExpense.title}
                  onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    type="number"
                    label="Amount (USD)"
                    placeholder="0.00"
                    value={newExpense.amount}
                    onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                  />
                  <Input
                    type="date"
                    label="Date"
                    value={newExpense.date}
                    onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    Category
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(categoryIcons).map(([cat, Icon]) => (
                      <button
                        key={cat}
                        onClick={() => setNewExpense({ ...newExpense, category: cat })}
                        className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-xs transition-all ${
                          newExpense.category === cat
                            ? "border-[#2563EB] bg-blue-50 dark:bg-blue-950/30 text-[#2563EB]"
                            : "border-border hover:border-gray-300 text-gray-500"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="capitalize text-center leading-tight">
                          {cat.replace("_", " ")}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button variant="outline" className="flex-1" onClick={() => setShowAddModal(false)}>
                  Cancel
                </Button>
                <Button variant="gradient" className="flex-1" onClick={handleAdd}>
                  Add Expense
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
