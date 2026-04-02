"use client"

import { Cloud, Droplets, Wind, Eye, Sun, MapPin } from "lucide-react"
import { cn } from "@/lib/utils"
import { WeatherResult } from "./types"

export function WeatherCard({ weather }: { weather: WeatherResult }) {
  return (
    <div className="w-full rounded-xl border border-border bg-card p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-sm hover:shadow-md transition-shadow duration-300">

      {/* Location + condition */}
      <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto">
        <div className="size-8 flex items-center justify-center rounded-lg bg-sky-50 dark:bg-sky-950 shrink-0">
           <Cloud className="size-4 text-sky-500" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1 mb-0.5">
            <MapPin className="size-3 text-muted-foreground/40 shrink-0" />
            <p className="text-[10px] text-muted-foreground truncate uppercase tracking-wider">{weather.location}</p>
          </div>
          <p className="text-sm font-semibold text-foreground truncate capitalize">{weather.condition}</p>
        </div>
      </div>

      <div className="hidden sm:block h-8 w-px bg-border shrink-0" />

      {/* Temperature */}
      <div className="shrink-0 flex items-baseline gap-1.5 py-1 sm:py-0 border-t border-border sm:border-0 w-full sm:w-auto mt-1 sm:mt-0 pt-3 sm:pt-0">
        <span className="text-3xl font-bold tabular-nums text-foreground tracking-tight">{weather.temp}°</span>
        <span className="text-xs text-muted-foreground/60 font-medium">/ {weather.feels_like}°</span>
      </div>

      <div className="hidden sm:block h-8 w-px bg-border shrink-0" />

      {/* Metrics */}
      <div className="grid grid-cols-2 sm:flex sm:items-center gap-x-6 gap-y-3 sm:gap-4 flex-1 min-w-0 w-full">
        {[
          { icon: Droplets, value: `${weather.humidity}%`,      color: "text-blue-500",      bg: "bg-blue-50/50 dark:bg-blue-950/20" },
          { icon: Wind,     value: `${weather.wind} km/h`,      color: "text-emerald-500",   bg: "bg-emerald-50/50 dark:bg-emerald-950/20" },
          { icon: Sun,      value: `UV ${weather.uv}`,          color: "text-amber-500",     bg: "bg-amber-50/50 dark:bg-amber-950/20" },
          { icon: Eye,      value: `${weather.visibility} km`,  color: "text-indigo-500",    bg: "bg-indigo-50/50 dark:bg-indigo-950/20" },
        ].map((m, i) => (
          <div key={i} className="flex items-center gap-2 shrink-0">
            <div className={cn("size-6 flex items-center justify-center rounded-md shrink-0", m.bg)}>
              <m.icon className={cn("size-3", m.color)} />
            </div>
            <span className="text-[11px] text-muted-foreground font-medium tabular-nums">{m.value}</span>
          </div>
        ))}
      </div>

      {/* Live indicator */}
      <div className="flex items-center gap-1 shrink-0">
        <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-[10px] text-muted-foreground">Live</span>
      </div>

    </div>
  )
}