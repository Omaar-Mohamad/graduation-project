@import "tailwindcss";

/* Class-based dark mode for Tailwind v4 */
@custom-variant dark (&:where(.dark, .dark *));

/* ─── Tailwind v4 theme tokens ─── */
@theme {
  --color-background: hsl(0 0% 100%);
  --color-foreground: hsl(222.2 84% 4.9%);
  --color-card: hsl(0 0% 100%);
  --color-card-foreground: hsl(222.2 84% 4.9%);
  --color-popover: hsl(0 0% 100%);
  --color-popover-foreground: hsl(222.2 84% 4.9%);
  --color-primary: hsl(221.2 83.2% 53.3%);
  --color-primary-foreground: hsl(210 40% 98%);
  --color-secondary: hsl(199.4 89.2% 48%);
  --color-secondary-foreground: hsl(222.2 47.4% 11.2%);
  --color-accent: hsl(173.4 80.4% 40%);
  --color-accent-foreground: hsl(210 40% 98%);
  --color-muted: hsl(210 40% 96.1%);
  --color-muted-foreground: hsl(215.4 16.3% 46.9%);
  --color-destructive: hsl(0 84.2% 60.2%);
  --color-destructive-foreground: hsl(210 40% 98%);
  --color-border: hsl(214.3 31.8% 91.4%);
  --color-input: hsl(214.3 31.8% 91.4%);
  --color-ring: hsl(221.2 83.2% 53.3%);
  --radius: 0.75rem;

  /* Brand */
  --color-brand: #2563EB;
  --color-brand-secondary: #0EA5E9;
  --color-brand-accent: #14B8A6;

  /* Font families */
  --font-sans: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-arabic: 'Cairo', 'IBM Plex Sans Arabic', ui-sans-serif, sans-serif;
}

/* ─── Dark mode overrides ─── */
.dark {
  --color-background: hsl(222.2 84% 4.9%);
  --color-foreground: hsl(210 40% 98%);
  --color-card: hsl(222.2 84% 4.9%);
  --color-card-foreground: hsl(210 40% 98%);
  --color-popover: hsl(222.2 84% 4.9%);
  --color-popover-foreground: hsl(210 40% 98%);
  --color-primary: hsl(217.2 91.2% 59.8%);
  --color-primary-foreground: hsl(222.2 47.4% 11.2%);
  --color-secondary: hsl(199.4 89.2% 48%);
  --color-secondary-foreground: hsl(210 40% 98%);
  --color-accent: hsl(173.4 80.4% 40%);
  --color-accent-foreground: hsl(210 40% 98%);
  --color-muted: hsl(217.2 32.6% 17.5%);
  --color-muted-foreground: hsl(215 20.2% 65.1%);
  --color-destructive: hsl(0 62.8% 30.6%);
  --color-destructive-foreground: hsl(210 40% 98%);
  --color-border: hsl(217.2 32.6% 17.5%);
  --color-input: hsl(217.2 32.6% 17.5%);
  --color-ring: hsl(224.3 76.3% 48%);
}

/* ─── Base styles ─── */
@layer base {
  * {
    border-color: var(--color-border);
    box-sizing: border-box;
  }

  body {
    background-color: var(--color-background);
    color: var(--color-foreground);
    font-feature-settings: "rlig" 1, "calt" 1;
    font-family: var(--font-sans);
  }

  html[lang="ar"] {
    direction: rtl;
    font-family: var(--font-arabic);
  }

  html[lang="en"] {
    direction: ltr;
    font-family: var(--font-sans);
  }

  [dir="rtl"] .rtl-flip {
    transform: scaleX(-1);
  }

  html {
    scroll-behavior: smooth;
  }

  ::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  ::-webkit-scrollbar-track {
    background: transparent;
  }

  ::-webkit-scrollbar-thumb {
    background: hsl(215.4 16.3% 46.9% / 0.3);
    border-radius: 100px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: hsl(215.4 16.3% 46.9% / 0.5);
  }
}

/* ─── Utility classes ─── */
@layer utilities {
  .glass {
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
  }

  .glass-dark {
    background: rgba(0, 0, 0, 0.2);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .gradient-brand {
    background: linear-gradient(135deg, #2563EB 0%, #0EA5E9 100%);
  }

  .gradient-brand-text {
    background: linear-gradient(135deg, #2563EB 0%, #0EA5E9 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .gradient-accent {
    background: linear-gradient(135deg, #0EA5E9 0%, #14B8A6 100%);
  }

  .gradient-hero {
    background: linear-gradient(
      135deg,
      rgba(37, 99, 235, 0.9) 0%,
      rgba(14, 165, 233, 0.8) 50%,
      rgba(20, 184, 166, 0.7) 100%
    );
  }

  .shadow-premium {
    box-shadow: 0 4px 6px -1px rgba(37, 99, 235, 0.1),
      0 2px 4px -1px rgba(37, 99, 235, 0.06);
  }

  .shadow-premium-lg {
    box-shadow: 0 20px 25px -5px rgba(37, 99, 235, 0.1),
      0 10px 10px -5px rgba(37, 99, 235, 0.04);
  }

  .animate-float {
    animation: float 6s ease-in-out infinite;
  }

  .animate-pulse-slow {
    animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  .text-balance {
    text-wrap: balance;
  }

  .font-sans {
    font-family: var(--font-sans);
  }

  .font-arabic {
    font-family: var(--font-arabic);
  }
}

/* ─── Keyframes ─── */
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

@keyframes hero-particle-float {
  0%, 100% { transform: translateY(0px); opacity: 0.25; }
  50% { transform: translateY(-25px); opacity: 0.7; }
}

@keyframes hero-scroll-bounce {
  0%, 100% { transform: translateX(-50%) translateY(0px); }
  50% { transform: translateX(-50%) translateY(10px); }
}

.hero-particle {
  position: absolute;
  border-radius: 9999px;
  background-color: rgba(255, 255, 255, 0.25);
  animation: hero-particle-float linear infinite;
}

.hero-scroll-indicator {
  animation: hero-scroll-bounce 2s ease-in-out infinite;
}

/* Framer Motion SSR fix for Next.js 16 + React 19:
   Elements stuck at opacity:0 from initial animation state become visible */
@keyframes framer-appear {
  to { opacity: 1; transform: none; }
}

[data-framer-appear-id] {
  animation: framer-appear 0.4s ease forwards;
}
