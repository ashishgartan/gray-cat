"use client"

import { Cat } from "lucide-react"

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-5 animate-in fade-in duration-500">

      <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-[0_0_15px_rgba(16,185,129,0.15)]">
        <Cat className="size-5 drop-shadow-sm" />
      </div>

      <div className="text-center space-y-1">
        <p className="text-sm font-medium text-foreground">How can I help?</p>
        <p className="text-xs text-muted-foreground max-w-[240px] leading-relaxed">
          Ask me anything — weather, email drafts, BMI, or just chat.
        </p>
      </div>

    </div>
  )
}