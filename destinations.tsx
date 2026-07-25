"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  MapPin,
  Calendar,
  Users,
  DollarSign,
  Sparkles,
  Check,
  ChevronRight,
  ChevronLeft,
  Globe,
  Plane,
} from "lucide-react";

const travelStyles = [
  { value: "LUXURY", emoji: "💎", label: "Luxury", desc: "5-star hotels, fine dining" },
  { value: "BUDGET", emoji: "💰", label: "Budget", desc: "Save money, see more" },
  { value: "BACKPACKER", emoji: "🎒", label: "Backpacker", desc: "Hostels & local eats" },
  { value: "FAMILY", emoji: "👨‍👩‍👧‍👦", label: "Family", desc: "Kid-friendly activities" },
  { value: "ROMANTIC", emoji: "💑", label: "Romantic", desc: "Couples retreat" },
  { value: "ADVENTURE", emoji: "🏔️", label: "Adventure", desc: "Thrills & exploration" },
  { value: "CULTURAL", emoji: "🏛️", label: "Cultural", desc: "History & local life" },
  { value: "SOLO", emoji: "🧍", label: "Solo", desc: "Your own pace" },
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

const steps = [
  { id: 1, label: "Destination", icon: Globe },
  { id: 2, label: "Dates & People", icon: Calendar },
  { id: 3, label: "Budget", icon: DollarSign },
  { id: 4, label: "Style", icon: Sparkles },
];

export default function NewTripPage() {
  const locale = useLocale();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState("ADVENTURE");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  const [form, setForm] = useState({
    title: "",
    destination: "",
    country: "",
    startDate: "",
    endDate: "",
    numberOfTravelers: 2,
    budget: 2000,
    currency: "USD",
    notes: "",
  });

  const toggleInterest = (v: string) =>
    setSelectedInterests((p) => (p.includes(v) ? p.filter((i) => i !== v) : [...p, v]));

  const canNext = () => {
    if (step === 1) return form.destination.length > 0 && form.country.length > 0;
    if (step === 2) return form.startDate && form.endDate && form.numberOfTravelers > 0;
    if (step === 3) return form.budget > 0;
    return true;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          travelStyle: selectedStyle,
          interests: selectedInterests,
          title: form.title || `${form.destination} Trip`,
        }),
      });
      const data = await res.json();
      if (data.trip) {
        router.push(`/trips/${data.trip.id}`);
      }
    } catch {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-6 lg:p-8 flex items-start justify-center">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <motion.div
          initial={{ y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="w-14 h-14 rounded-2xl gradient-brand flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Plane className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Plan New Trip</h1>
          <p className="text-gray-500 mt-1">Tell us about your journey</p>
        </motion.div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          {steps.map((s, index) => {
            const Icon = s.icon;
            const isCompleted = step > s.id;
            const isActive = step === s.id;
            return (
              <div key={s.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      isCompleted
                        ? "gradient-brand"
                        : isActive
                        ? "border-2 border-[#2563EB] bg-blue-50 dark:bg-blue-950/30"
                        : "border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-5 h-5 text-white" />
                    ) : (
                      <Icon className={`w-5 h-5 ${isActive ? "text-[#2563EB]" : "text-gray-400"}`} />
                    )}
                  </div>
                  <span
                    className={`text-xs mt-1 font-medium ${
                      isActive ? "text-[#2563EB]" : isCompleted ? "text-gray-900 dark:text-white" : "text-gray-400"
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-16 h-0.5 mx-2 mb-4 transition-all ${
                      step > s.id ? "bg-[#2563EB]" : "bg-gray-200 dark:bg-gray-700"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <Card>
              <CardContent className="p-6">
                {step === 1 && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                      Where are you going?
                    </h2>
                    <Input
                      label="Trip Name (optional)"
                      placeholder="e.g. Tokyo Adventure 2025"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        label="City / Destination"
                        placeholder="Tokyo"
                        value={form.destination}
                        onChange={(e) => setForm({ ...form, destination: e.target.value })}
                        icon={<MapPin className="w-4 h-4" />}
                        required
                      />
                      <Input
                        label="Country"
                        placeholder="Japan"
                        value={form.country}
                        onChange={(e) => setForm({ ...form, country: e.target.value })}
                        icon={<Globe className="w-4 h-4" />}
                        required
                      />
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                      When & who?
                    </h2>
                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        type="date"
                        label="Start Date"
                        value={form.startDate}
                        onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                        icon={<Calendar className="w-4 h-4" />}
                      />
                      <Input
                        type="date"
                        label="End Date"
                        value={form.endDate}
                        onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                        icon={<Calendar className="w-4 h-4" />}
                      />
                    </div>
                    <Input
                      type="number"
                      label="Number of Travelers"
                      value={form.numberOfTravelers}
                      onChange={(e) => setForm({ ...form, numberOfTravelers: Number(e.target.value) })}
                      icon={<Users className="w-4 h-4" />}
                      min={1}
                      max={20}
                    />
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                      What&apos;s your budget?
                    </h2>
                    <Input
                      type="number"
                      label="Total Budget"
                      value={form.budget}
                      onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })}
                      icon={<DollarSign className="w-4 h-4" />}
                    />
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Currency</label>
                      <div className="flex gap-2 flex-wrap">
                        {["USD", "EUR", "GBP", "AED", "SAR", "JPY"].map((c) => (
                          <button
                            key={c}
                            onClick={() => setForm({ ...form, currency: c })}
                            className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                              form.currency === c
                                ? "gradient-brand text-white border-transparent"
                                : "border-border text-gray-600 hover:border-[#2563EB]"
                            }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                        Travel Style
                      </h2>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {travelStyles.map((style) => (
                          <button
                            key={style.value}
                            onClick={() => setSelectedStyle(style.value)}
                            className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 transition-all ${
                              selectedStyle === style.value
                                ? "border-[#2563EB] bg-blue-50 dark:bg-blue-950/30"
                                : "border-border hover:border-gray-300"
                            }`}
                          >
                            <span className="text-2xl">{style.emoji}</span>
                            <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{style.label}</span>
                            <span className="text-xs text-gray-400 text-center leading-tight">{style.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">
                        Interests
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {interests.map((interest) => (
                          <button
                            key={interest.value}
                            onClick={() => toggleInterest(interest.value)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                              selectedInterests.includes(interest.value)
                                ? "gradient-brand text-white border-transparent"
                                : "border-border text-gray-600 hover:border-[#2563EB]"
                            }`}
                          >
                            {interest.emoji} {interest.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <Button
            variant="outline"
            onClick={() => setStep(step - 1)}
            disabled={step === 1}
            className="rounded-xl"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </Button>

          {step < 4 ? (
            <Button
              variant="gradient"
              onClick={() => setStep(step + 1)}
              disabled={!canNext()}
              className="rounded-xl"
            >
              Continue
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              variant="gradient"
              onClick={handleSubmit}
              loading={loading}
              className="rounded-xl px-8"
            >
              <Sparkles className="w-4 h-4" />
              Create Trip
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
