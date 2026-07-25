import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "VoyageAI – Smart Travel Assistant",
    template: "%s | VoyageAI",
  },
  description:
    "AI-powered travel planning platform. Create personalized itineraries, track expenses, and explore the world smarter.",
  keywords: ["travel", "AI", "trip planner", "itinerary", "travel assistant", "رحلة", "سفر"],
  authors: [{ name: "VoyageAI" }],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "VoyageAI",
  },
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://voyageai.app",
    title: "VoyageAI – Smart Travel Assistant",
    description: "AI-powered travel planning platform",
    siteName: "VoyageAI",
  },
  twitter: {
    card: "summary_large_image",
    title: "VoyageAI – Smart Travel Assistant",
    description: "AI-powered travel planning platform",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2563EB" },
    { media: "(prefers-color-scheme: dark)", color: "#1d4ed8" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Cairo:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" href="/icons/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-TileColor" content="#2563EB" />
      </head>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
