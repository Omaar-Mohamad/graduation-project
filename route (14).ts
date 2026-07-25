"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Brain,
  Send,
  User,
  Sparkles,
  Globe,
  MapPin,
  DollarSign,
  Calendar,
  Plane,
  RefreshCw,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  liked?: boolean;
}

const suggestedPrompts = {
  en: [
    { icon: MapPin, text: "What are the best hidden gems in Tokyo?" },
    { icon: DollarSign, text: "How can I travel Europe on $50/day?" },
    { icon: Calendar, text: "Best time to visit Bali for good weather?" },
    { icon: Globe, text: "Do I need a visa to visit Japan from the US?" },
    { icon: Plane, text: "Tips for surviving a 14-hour flight comfortably" },
    { icon: MapPin, text: "Safest neighborhoods to stay in Istanbul" },
  ],
  ar: [
    { icon: MapPin, text: "ما هي أفضل الأماكن الخفية في طوكيو؟" },
    { icon: DollarSign, text: "كيف أسافر أوروبا بميزانية محدودة؟" },
    { icon: Calendar, text: "أفضل وقت لزيارة بالي؟" },
    { icon: Globe, text: "هل أحتاج تأشيرة لزيارة اليابان؟" },
    { icon: Plane, text: "نصائح للرحلات الطويلة" },
    { icon: MapPin, text: "أأمن أحياء إسطنبول للسياح" },
  ],
};

const initialMessages: Message[] = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "👋 Hello! I'm your AI Travel Assistant powered by Google Gemini. I can help you with:\n\n• **Destination recommendations** — where to go based on your preferences\n• **Visa & entry requirements** — for any country\n• **Budget planning** — how to travel smart\n• **Local tips** — hidden gems, food, culture\n• **Safety advice** — staying safe abroad\n• **Itinerary suggestions** — day-by-day plans\n\nAsk me anything about travel! I speak both English and Arabic 🌍",
    timestamp: new Date(),
  },
];

function MessageBubble({ message, onCopy, onLike }: {
  message: Message;
  onCopy: (text: string) => void;
  onLike: (id: string, liked: boolean) => void;
}) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopy(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatContent = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/\n/g, "<br/>");
  };

  return (
    <motion.div
      initial={{ y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn("flex gap-3 group", isUser ? "flex-row-reverse" : "flex-row")}
    >
      {/* Avatar */}
      <div
        className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1",
          isUser
            ? "gradient-brand"
            : "bg-gradient-to-br from-[#8B5CF6] to-[#6366F1]"
        )}
      >
        {isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : (
          <Brain className="w-4 h-4 text-white" />
        )}
      </div>

      <div className={cn("flex flex-col max-w-[75%]", isUser ? "items-end" : "items-start")}>
        {/* Bubble */}
        <div
          className={cn(
            "rounded-2xl px-4 py-3 text-sm leading-relaxed",
            isUser
              ? "gradient-brand text-white rounded-tr-none"
              : "bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-none shadow-sm border border-border/50"
          )}
          dangerouslySetInnerHTML={{ __html: formatContent(message.content) }}
        />

        {/* Actions */}
        <div
          className={cn(
            "flex items-center gap-1 mt-1 opacity-0 group-hover:opacity-100 transition-opacity",
            isUser ? "flex-row-reverse" : "flex-row"
          )}
        >
          <span className="text-xs text-gray-400">
            {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
          {!isUser && (
            <>
              <button
                onClick={handleCopy}
                className="p-1 rounded text-gray-400 hover:text-gray-600 transition-colors"
              >
                <Copy className="w-3 h-3" />
              </button>
              <button
                onClick={() => onLike(message.id, true)}
                className={cn(
                  "p-1 rounded transition-colors",
                  message.liked === true ? "text-green-500" : "text-gray-400 hover:text-green-500"
                )}
              >
                <ThumbsUp className="w-3 h-3" />
              </button>
              <button
                onClick={() => onLike(message.id, false)}
                className={cn(
                  "p-1 rounded transition-colors",
                  message.liked === false ? "text-red-500" : "text-gray-400 hover:text-red-400"
                )}
              >
                <ThumbsDown className="w-3 h-3" />
              </button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex gap-3"
    >
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] flex items-center justify-center shrink-0">
        <Brain className="w-4 h-4 text-white" />
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm border border-border/50 flex items-center gap-1">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full bg-gray-400"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </div>
    </motion.div>
  );
}

export default function ChatPage() {
  const locale = useLocale() as "en" | "ar";
  const isRTL = locale === "ar";
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [selectedTrip] = useState<string | null>(null);
  const msgIdRef = useRef(1000);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const prompts = suggestedPrompts[locale];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const nextId = useCallback(() => {
    msgIdRef.current += 1;
    return String(msgIdRef.current);
  }, []);

  const sendMessage = async (text?: string) => {
    const content = text || input.trim();
    if (!content) return;

    const userMsg: Message = {
      id: nextId(),
      role: "user",
      content,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: content,
          tripId: selectedTrip,
          language: locale,
        }),
      });

      const data = await res.json();
      const assistantMsg: Message = {
        id: nextId(),
        role: "assistant",
        content: data.response || "Sorry, I couldn't process your request. Please try again.",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      const errorMsg: Message = {
        id: nextId(),
        role: "assistant",
        content: "Sorry, I&apos;m having trouble connecting right now. Please check your internet connection and try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
  };

  const handleLike = (id: string, liked: boolean) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, liked } : m))
    );
  };

  const clearChat = () => {
    setMessages(initialMessages);
  };

  return (
    <div
      className="flex flex-col h-[calc(100vh-0px)] bg-gray-50 dark:bg-gray-950"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-border/50 px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] flex items-center justify-center shadow-sm">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-gray-900 dark:text-white">
              {locale === "ar" ? "المساعد الذكي للسفر" : "AI Travel Assistant"}
            </h1>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-gray-400">
                {locale === "ar" ? "متاح الآن • مدعوم بـ Gemini" : "Online • Powered by Gemini"}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="ghost" className="hidden sm:flex">
            <Sparkles className="w-3 h-3 mr-1" />
            {locale === "ar" ? "ذكاء اصطناعي" : "AI Powered"}
          </Badge>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-xl"
            onClick={clearChat}
            title="Clear chat"
          >
            <RotateCcw className="w-4 h-4 text-gray-400" />
          </Button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-4">
        {messages.length === 1 && (
          <motion.div
            initial={{ y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            {/* First message + prompts */}
            <MessageBubble
              message={messages[0]}
              onCopy={handleCopy}
              onLike={handleLike}
            />
            <div className="mt-6">
              <p className="text-xs text-gray-400 mb-3 px-1 font-medium uppercase tracking-wide">
                {locale === "ar" ? "اقتراحات للبدء" : "Try asking"}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {prompts.map((prompt, i) => {
                  const Icon = prompt.icon;
                  return (
                    <motion.button
                      key={i}
                      initial={{ y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08 }}
                      onClick={() => sendMessage(prompt.text)}
                      className="flex items-center gap-2.5 text-left p-3 rounded-xl bg-white dark:bg-gray-800 border border-border/50 hover:border-[#2563EB] hover:shadow-sm transition-all text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white group"
                    >
                      <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center shrink-0 group-hover:gradient-brand group-hover:text-white transition-all">
                        <Icon className="w-3.5 h-3.5 text-[#2563EB] group-hover:text-white" />
                      </div>
                      <span className="text-xs leading-relaxed">{prompt.text}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {messages.length > 1 && messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            onCopy={handleCopy}
            onLike={handleLike}
          />
        ))}

        <AnimatePresence>
          {isTyping && <TypingIndicator />}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white dark:bg-gray-900 border-t border-border/50 p-4 shrink-0">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-3 items-end">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  locale === "ar"
                    ? "اسألني أي شيء عن السفر... (Enter للإرسال)"
                    : "Ask me anything about travel... (Enter to send)"
                }
                rows={1}
                style={{ resize: "none" }}
                className="w-full px-4 py-3 rounded-2xl border border-border bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-all max-h-32 overflow-y-auto"
                onInput={(e) => {
                  const el = e.currentTarget;
                  el.style.height = "auto";
                  el.style.height = Math.min(el.scrollHeight, 128) + "px";
                }}
              />
            </div>
            <Button
              variant="gradient"
              size="icon"
              className="w-12 h-12 rounded-2xl shrink-0"
              onClick={() => sendMessage()}
              disabled={!input.trim() || isTyping}
            >
              {isTyping ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <Send className={cn("w-5 h-5", isRTL && "rotate-180")} />
              )}
            </Button>
          </div>
          <p className="text-xs text-gray-400 text-center mt-2">
            {locale === "ar"
              ? "VoyageAI AI قد يرتكب أخطاء. تحقق من المعلومات المهمة."
              : "VoyageAI AI may make mistakes. Verify important information."}
          </p>
        </div>
      </div>
    </div>
  );
}
