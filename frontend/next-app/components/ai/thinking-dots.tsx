"use client"

import { Bot } from "lucide-react"

export function ThinkingDots() {
  return (
    <div className="flex gap-3 py-4 animate-in fade-in duration-300">
      <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 border border-primary/30 text-primary mt-0.5 shadow-sm">
        <Bot className="size-3.5" />
      </div>
      <div className="flex items-center gap-1.5 pt-1.5">
        <span className="size-1.5 rounded-full bg-muted-foreground/40 animate-pulse [animation-delay:0ms]" />
        <span className="size-1.5 rounded-full bg-muted-foreground/40 animate-pulse [animation-delay:150ms]" />
        <span className="size-1.5 rounded-full bg-muted-foreground/40 animate-pulse [animation-delay:300ms]" />
      </div>
    </div>
  )
}