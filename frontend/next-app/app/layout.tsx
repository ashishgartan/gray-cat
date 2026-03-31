import { Geist_Mono, Inter } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils";

const inter = Inter({subsets:['latin'],variable:'--font-sans'})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

import { Sidebar } from "@/components/sidebar"
import { Toaster } from "sonner"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, inter.variable)}
    >
      <body className="bg-background text-foreground">
        <ThemeProvider>
          <Toaster position="top-right" expand={false} richColors closeButton />
          <div className="flex h-screen overflow-hidden relative">
            {/* Background Aura Mesh */}
            <div className="aura-mesh opacity-50 dark:opacity-30 pointer-events-none" aria-hidden="true" />
            
            <Sidebar />
            <main className="flex-1 overflow-y-auto lg:pl-64 transition-all duration-300 relative z-10">
              {children}
            </main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
