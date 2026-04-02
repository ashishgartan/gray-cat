"use client"

import { useState, useEffect } from "react"
import {
  User,
  Mail,
  Shield,
  Zap,
  Bell,
  LogOut,
  ShieldCheck,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { DashboardHeader } from "@/components/dashboard-header"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

export default function SettingsPage() {
  const router = useRouter()
  const [user, setUser] = useState<{ email: string } | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [confirmLogout, setConfirmLogout] = useState(false)

  useEffect(() => {
    if (confirmLogout) {
      const t = setTimeout(() => setConfirmLogout(false), 3000)
      return () => clearTimeout(t)
    }
  }, [confirmLogout])

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.ok ? r.json() : null)
      .then((d) => d && setUser(d.user))
      .catch(() => toast.error("Failed to fetch session"))
      .finally(() => setIsLoading(false))
  }, [])

  const handleLogout = async () => {
    if (!confirmLogout) { setConfirmLogout(true); return }
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" })
      if (res.ok) { toast.success("Signed out"); router.push("/"); router.refresh() }
    } catch { toast.error("Logout failed") }
  }

  const prefs = [
    { label: "High-Performance Mode", desc: "Active",      icon: Zap,    enabled: true  },
    { label: "Encrypted Backups",      desc: "System-wide", icon: Shield,  enabled: true  },
    { label: "Notification Stream",    desc: "Direct only", icon: Bell,    enabled: false },
  ]

  return (
    <div className="min-h-screen bg-background page-transition">
      <DashboardHeader title="Settings" subtitle="Identity & preferences" />

      <main className="mx-auto max-w-4xl p-6 lg:p-10 space-y-6">

        {/* ── Profile Card ── */}
        <div className="rounded-2xl border border-border/50 dark:border-border/30 bg-card/80 dark:bg-card/60 backdrop-blur-xl p-6 shadow-sm relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-600">
          <div className="absolute top-0 right-0 size-48 bg-primary/4 dark:bg-primary/6 blur-3xl -mr-20 -mt-20" />
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="absolute inset-0 bg-primary/15 blur-xl rounded-full opacity-0 hover:opacity-100 transition-opacity duration-500" />
              <div className="relative size-20 flex items-center justify-center rounded-2xl bg-muted border border-border/50 text-muted-foreground shadow-md">
                <User className="size-8" />
              </div>
            </div>
            {/* Info */}
            <div className="flex-1 min-w-0 space-y-2">
              <h2 className="text-xl font-bold tracking-tight text-foreground truncate">
                {isLoading ? "Loading…" : (user ? user.email.split("@")[0] : "Anonymous")}
              </h2>
              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted/60 border border-border/40 text-[10px] font-semibold text-muted-foreground">
                  <Mail className="size-3" />
                  {user ? user.email : "—"}
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/8 border border-emerald-500/20 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="size-3" />
                  Authenticated
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-5">

          {/* ── Terminal Preferences ── */}
          <section className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-600 delay-75">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-muted-foreground/50 px-1">Terminal Preferences</h3>
            <div className="rounded-2xl border border-border/50 dark:border-border/30 bg-card/80 dark:bg-card/60 backdrop-blur-xl overflow-hidden shadow-sm">
              {prefs.map((item, i) => (
                <div
                  key={item.label}
                  className={cn(
                    "flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors group",
                    i < prefs.length - 1 && "border-b border-border/40"
                  )}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="size-9 rounded-xl bg-muted/60 flex items-center justify-center text-muted-foreground group-hover:bg-primary/8 group-hover:text-foreground transition-all">
                      <item.icon className="size-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{item.label}</p>
                      <p className="text-[10px] text-muted-foreground/50">{item.desc}</p>
                    </div>
                  </div>
                  <div className={cn(
                    "size-8 rounded-lg flex items-center justify-center border text-xs font-bold transition-all",
                    item.enabled
                      ? "bg-primary/8 border-primary/15 text-primary"
                      : "bg-muted/40 border-border/40 text-muted-foreground/30"
                  )}>
                    <ChevronRight className="size-3.5" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ── Access Control ── */}
          <section className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-600 delay-150">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-muted-foreground/50 px-1">Access Control</h3>
            <div className="rounded-2xl border border-border/50 dark:border-border/30 bg-card/80 dark:bg-card/60 backdrop-blur-xl p-5 shadow-sm space-y-5">
              <div>
                <h4 className="text-sm font-bold text-foreground mb-1.5">Privacy Policy</h4>
                <p className="text-xs text-muted-foreground/70 leading-relaxed">
                  Blue Gray Cat operates as a zero-database terminal. Biometric data and drafts are volatile and
                  cleared when your session ends. Nothing is persisted.
                </p>
              </div>

              <div className="pt-3 border-t border-border/40 space-y-3">
                <Button
                  variant="destructive"
                  onClick={handleLogout}
                  className={cn(
                    "w-full h-11 rounded-xl text-xs font-bold gap-2.5 transition-all duration-300",
                    confirmLogout ? "scale-[1.02] animate-pulse" : "shadow-sm"
                  )}
                >
                  <LogOut className="size-4" />
                  {confirmLogout ? "Click again to confirm" : "Sign out of account"}
                </Button>
                <p className="text-center text-[10px] font-medium text-muted-foreground/30 uppercase tracking-widest">
                  {confirmLogout ? "This will end your session" : "Terminates active session"}
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
