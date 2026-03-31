"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  Bot, 
  Mail, 
  Activity, 
  Settings, 
  User, 
  Cat
} from "lucide-react"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { label: "AI Assistant", href: "/ai", icon: Bot },
  { label: "BMI Calculator", href: "/bmi", icon: Activity },
  { label: "Email Assistant", href: "/email", icon: Mail },
  { label: "Settings", href: "/settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 z-50 h-screen w-64 border-r border-white/5 bg-card/40 backdrop-blur-xl transition-all duration-500 lg:translate-x-0 -translate-x-full shadow-[20px_0_50px_-20px_rgba(0,0,0,0.3)]">
      <div className="flex h-full flex-col px-4 py-6">
        {/* Logo / Header */}
        <div className="mb-10 flex items-center px-2 group">
          <div className="mr-3 flex size-10 items-center justify-center rounded-sm bg-primary shadow-[0_0_20px_rgba(var(--primary),0.3)] group-hover:scale-110 transition-transform duration-500 floating">
            <Cat className="size-6 text-primary-foreground" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-sm font-black tracking-tight text-foreground uppercase leading-tight">Blue Gray Cat</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">System v1.0</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex items-center rounded-sm px-4 py-3 text-sm font-semibold transition-all duration-300",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                )}
              >
                {/* Active Indicator Glow */}
                {isActive && (
                  <div className="absolute left-0 h-6 w-1 rounded-r-full bg-primary shadow-[4px_0_12px_rgba(var(--primary),0.5)]" />
                )}
                
                <item.icon
                  className={cn(
                    "mr-3 size-5 transition-transform duration-300 group-hover:scale-110",
                    isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
                {item.label}
                
                {isActive && (
                  <div className="ml-auto size-1.5 rounded-sm bg-primary animate-pulse" />
                )}
              </Link>
            )
          })}
        </nav>

        {/* Footer Info */}
        <div className="mt-auto border-t border-white/5 pt-6 px-1">
          <div className="flex items-center gap-3 rounded-sm bg-white/5 p-3 hover:bg-white/10 transition-colors cursor-pointer group">
            <div className="size-10 rounded-sm bg-gradient-to-br from-primary/20 to-primary/40 border border-white/10 flex items-center justify-center overflow-hidden">
               <User className="size-5 text-primary opacity-70 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="flex flex-col flex-1">
              <span className="text-sm font-bold text-foreground">Aurelius User</span>
              <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Premium Access</span>
            </div>
            <Settings className="size-4 text-muted-foreground hover:rotate-90 transition-transform duration-500" />
          </div>
        </div>
      </div>
    </aside>
  )
}
