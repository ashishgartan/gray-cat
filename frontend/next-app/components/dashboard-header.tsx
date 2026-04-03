"use client"

import { Cat, Sun, Moon } from "lucide-react"
import { useTheme } from "next-themes"

interface DashboardHeaderProps {
  title: string
  subtitle?: string
}

export function DashboardHeader({ title, subtitle }: DashboardHeaderProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const currentTheme = resolvedTheme ?? "light"

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-background/95 backdrop-blur-sm px-6 pl-14 lg:pl-6">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 border border-primary/20 text-primary shadow-sm">
          <Cat className="size-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground leading-none truncate">{title}</p>
          {subtitle && (
            <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{subtitle}</p>
          )}
        </div>
      </div>

      <button
        onClick={() => setTheme(currentTheme === "dark" ? "light" : "dark")}
        className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors shrink-0"
        title={currentTheme === "dark" ? "Light mode" : "Dark mode"}
        aria-label={currentTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      >
        {currentTheme === "dark"
          ? <Sun className="size-4" />
          : <Moon className="size-4" />}
      </button>
    </header>
  )
}