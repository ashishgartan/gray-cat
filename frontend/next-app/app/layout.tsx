import type { Metadata, Viewport } from "next"
import { Inter, Geist_Mono } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "sonner"
import { cn } from "@/lib/utils"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "Blue Gray Cat — AI Wellness Assistant",
    template: "%s | Blue Gray Cat",
  },
  description:
    "AI-powered wellness tracking, professional email, and intelligent chat. Your personal AI companion.",
  keywords: ["AI assistant", "wellness", "BMI tracker", "email assistant", "health AI"],
  authors: [{ name: "Blue Gray Cat" }],
  robots: "index, follow",
  openGraph: {
    title: "Blue Gray Cat",
    description: "AI-powered wellness & productivity platform",
    type: "website",
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)",  color: "#1a1a1a" },
  ],
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(inter.variable, fontMono.variable)}
    >
      <body className="font-sans antialiased bg-background text-foreground min-h-screen">
        <ThemeProvider>
          {/* Subtle background mesh — very low opacity in both modes */}
          <div className="aura-mesh" aria-hidden="true" />

          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              classNames: {
                toast: "rounded-xl border border-border bg-card text-foreground shadow-lg",
                title: "text-sm font-semibold",
                description: "text-xs text-muted-foreground",
                closeButton: "rounded-lg",
              },
            }}
          />

          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
