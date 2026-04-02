"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Bot, Mail, Activity, Settings, User, Cat, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const NAV_ITEMS = [
  { label: "AI Assistant",    href: "/ai",    icon: Bot,      desc: "Chat & reason" },
  { label: "BMI Calculator",  href: "/bmi",   icon: Activity, desc: "Health metrics" },
  { label: "Email Assistant", href: "/email", icon: Mail,     desc: "Write & send" },
  { label: "Settings",        href: "/settings", icon: Settings, desc: "Account" },
]

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<{ email: string } | null>(null)
  const [confirmLogout, setConfirmLogout] = useState(false)

  useEffect(() => {
    if (!confirmLogout) return
    const t = setTimeout(() => setConfirmLogout(false), 3000)
    return () => clearTimeout(t)
  }, [confirmLogout])

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setUser(d.user))
      .catch(() => {})
  }, [])

  const handleLogout = async () => {
    if (!confirmLogout) { setConfirmLogout(true); return }
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" })
      if (res.ok) { toast.success("Signed out"); router.push("/"); router.refresh() }
    } catch { toast.error("Logout failed") }
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={cn(
        "fixed left-0 top-0 z-50 h-screen w-60 flex flex-col",
        "bg-card border-r border-border",
        "transition-transform duration-300 ease-in-out",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>

        {/* Brand */}
        <div className="flex items-center gap-2.5 px-4 h-14 border-b border-border shrink-0">
          <div className="size-7 flex items-center justify-center rounded-lg bg-foreground text-background">
            <Cat className="size-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground leading-none">Blue Gray Cat</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">AI Platform</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                )}
              >
                <div className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-md transition-colors",
                  isActive
                    ? "bg-foreground text-background"
                    : "bg-muted text-muted-foreground"
                )}>
                  <item.icon className="size-3.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="leading-none truncate">{item.label}</p>
                  <p className="text-[10px] font-normal text-muted-foreground/60 mt-0.5 truncate">
                    {item.desc}
                  </p>
                </div>
                {isActive && (
                  <span className="size-1.5 rounded-full bg-foreground/40 shrink-0" />
                )}
              </Link>
            )
          })}
        </nav>

        {/* User footer */}
        <div className="shrink-0 border-t border-border p-3">
          <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
            <div className="size-7 shrink-0 flex items-center justify-center rounded-full bg-muted text-muted-foreground border border-border">
              <User className="size-3.5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate text-foreground">
                {user ? user.email.split("@")[0] : "Loading…"}
              </p>
              <p className="text-[10px] text-muted-foreground/60 truncate">
                {user?.email ?? "—"}
              </p>
            </div>

            {/* Logout — expands to show "Confirm?" text on first click */}
            <button
              onClick={handleLogout}
              className={cn(
                "flex items-center gap-1.5 rounded-md text-xs font-medium transition-all duration-200 shrink-0",
                confirmLogout
                  ? "px-2 py-1 bg-destructive/10 text-destructive"
                  : "size-7 justify-center text-muted-foreground/60 hover:text-destructive hover:bg-destructive/10"
              )}
              title={confirmLogout ? "Click again to sign out" : "Sign out"}
            >
              <LogOut className="size-3.5 shrink-0" />
              {confirmLogout && <span>Confirm?</span>}
            </button>
          </div>
        </div>

      </aside>
    </>
  )
}
