"use client"

import { useMemo } from "react"
import { cn } from "@/lib/utils"

export type MessageContentTheme = {
  bullet?: string
  number?: string
  heading?: string
  bold?: string
  code?: string
  cursor?: string
}

const defaultTheme: MessageContentTheme = {
  bullet: "text-muted-foreground",
  number: "text-muted-foreground",
  heading: "font-semibold text-base",
  bold: "font-semibold",
  code: "font-mono text-xs bg-[#1e1e1e] border border-[#333333] px-2 py-1 rounded text-[#dcdcdc] shadow-[0_0_10px_rgba(0,0,0,0.4)]",
  cursor: "bg-foreground/50",
}

function StreamCursor({ className }: { className?: string }) {
  return <span className={cn("inline-block w-[2px] h-[1em] align-middle ml-0.5 animate-pulse", className)} />
}

// ✅ Reusable inline parser — handles **bold** and `code` inside any line type
function parseInline(text: string, theme: MessageContentTheme) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, j) => {
    if (part.startsWith("**") && part.endsWith("**"))
      return (
        <strong key={j} className={cn("font-semibold", theme.bold)}>
          {part.slice(2, -2)}
        </strong>
      )
    if (part.startsWith("`") && part.endsWith("`"))
      return (
        <code key={j} className={cn("font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-foreground/80", theme.code)}>
          {part.slice(1, -1)}
        </code>
      )
    return part
  })
}

function renderLine(line: string, index: number, theme: MessageContentTheme) {
  if (line.startsWith("```") || line.endsWith("```"))
    return (
      <div key={index} className="font-mono text-xs bg-muted px-2 py-0.5 rounded text-muted-foreground">
        {line.replace(/```/g, "")}
      </div>
    )

  if (line.startsWith("- ") || line.startsWith("• "))
    return (
      <div key={index} className="flex gap-2">
        <span className={cn("mt-0.5 shrink-0", theme.bullet)}>•</span>
        {/* ✅ Fixed: was <span>{line.slice(2)}</span> — bold/code were not parsed */}
        <span>{parseInline(line.slice(2), theme)}</span>
      </div>
    )

  if (/^\d+\.\s/.test(line)) {
    const match = line.match(/^(\d+)\.\s(.*)/)
    if (match)
      return (
        <div key={index} className="flex gap-2">
          <span className={cn("shrink-0 tabular-nums", theme.number)}>{match[1]}.</span>
          {/* ✅ Fixed: was <span>{match[2]}</span> — bold/code were not parsed */}
          <span>{parseInline(match[2], theme)}</span>
        </div>
      )
  }

  if (line.startsWith("## ")) return <p key={index} className={cn("text-base font-semibold", theme.heading)}>{line.slice(3)}</p>
  if (line.startsWith("# "))  return <p key={index} className={cn("text-lg font-semibold",  theme.heading)}>{line.slice(2)}</p>
  if (line.trim() === "")     return <div key={index} className="h-1" />

  return (
    <p key={index} className="leading-relaxed">
      {parseInline(line, theme)}
    </p>
  )
}

interface RenderContentProps {
  text: string
  isStreaming?: boolean
  theme?: Partial<MessageContentTheme>
}

export function RenderContent({ text, isStreaming, theme }: RenderContentProps) {
  const mergedTheme = useMemo(() => ({ ...defaultTheme, ...theme }), [theme])
  const lines = useMemo(() => text.split("\n"), [text])

  if (!text && !isStreaming) return null
  if (!text && isStreaming) return <StreamCursor className={mergedTheme.cursor} />

  return (
    <div className="space-y-1.5">
      {lines.map((line, index) => renderLine(line, index, mergedTheme))}
      {isStreaming && <StreamCursor className={mergedTheme.cursor} />}
    </div>
  )
}