"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Mobile hamburger — only shown on small screens */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsSidebarOpen(true)}
        className="fixed top-3 left-3 z-40 size-8 lg:hidden rounded-lg border border-border bg-background/90 backdrop-blur-sm"
        aria-label="Open navigation"
      >
        <Menu className="size-4" />
      </Button>

      {/* Main content — offset by sidebar width on lg+ */}
      <div className="flex-1 flex flex-col overflow-hidden lg:pl-60">
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
