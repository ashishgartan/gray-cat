"use client"

import { Cat, LogOut, Moon, Sun } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { useTheme } from "next-themes"
import { useState, useEffect } from "react"

interface DashboardHeaderProps {
  title: string
  subtitle: string
}

export function DashboardHeader({ title, subtitle }: DashboardHeaderProps) {
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (!confirmLogout) return
    const t = setTimeout(() => setConfirmLogout(false), 3000)
    return () => clearTimeout(t)
  }, [confirmLogout])

  const handleLogout = async () => {
    if (!confirmLogout) { setConfirmLogout(true); return }
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" })
      if (!res.ok) throw new Error("Logout failed")
      toast.success("Signed out.")
      router.push("/")
      router.refresh()
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Logout failed")
    }
  }

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-sm px-4 py-2.5">
      <div className="mx-auto flex max-w-7xl items-center justify-between">

        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 border border-primary/20 text-primary shadow-sm">
            <Cat className="size-3.5" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-none text-foreground">{title}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">{subtitle}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          {mounted && (
            <button
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              aria-label="Toggle theme"
            >
              {resolvedTheme === "dark"
                ? <Sun className="size-3.5" />
                : <Moon className="size-3.5" />
              }
            </button>
          )}

          <button
            onClick={handleLogout}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              confirmLogout
                ? "bg-destructive/10 text-destructive hover:bg-destructive/20"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <LogOut className="size-3" />
            {confirmLogout ? "Confirm?" : "Sign out"}
          </button>
        </div>

      </div>
    </header>
  )
}