"use client"

import { useMemo, useState } from "react"
import { Bot, User, Activity, Copy, Check, Cloud, Mail, Hash, Globe, MousePointer2, Server, ExternalLink, type LucideIcon } from "lucide-react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"
import { Message } from "./types"
import { WeatherCard } from "./weather-card"
import { EmailCard } from "./email-card"
import { BmiGauge } from "./bmi-gauge"
import { MessageContentTheme, RenderContent } from "./message-content"

type ToolChipConfig = {
  label: string
  icon: LucideIcon
  color: string
  bg: string
  iconClass?: string
  identifiers?: string[]
}

const TOOL_ICONS: Record<string, ToolChipConfig> = {
  "planner":    { label: "Thinking…", icon: MousePointer2, color: "text-muted-foreground/60", bg: "bg-muted/40 border-border" },
  "web_search": { label: "Search",     icon: Globe,         color: "text-primary",           bg: "bg-primary/10 border-primary/20", identifiers: ["web_search", "duckduckgo"] },
  "mcp":        { label: "Plugin",     icon: Server,        color: "text-violet-500",        bg: "bg-violet-500/10 border-violet-500/20", identifiers: ["mcp_"] },
  "weather":    { label: "Weather",    icon: Cloud,         color: "text-sky-500",           bg: "bg-sky-500/10 border-sky-500/20" },
  "bmi":        { label: "Health",     icon: Activity,      color: "text-primary",           bg: "bg-primary/10 border-primary/20" },
  "email":      { label: "Email",      icon: Mail,          iconClass: "size-3", color: "text-indigo-500", bg: "bg-indigo-500/10 border-indigo-500/20" },
  "math":       { label: "Math",       icon: Hash,          iconClass: "size-3", color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20", identifiers: ["math", "calc", "simple_calc"] },
}

function ToolChips({ trace }: { trace?: string[] }) {
  if (!trace || trace.length === 0) return null
  
  // Sort tools by their first appearance in the trace
  const chips = Object.keys(TOOL_ICONS)
    .map(key => {
      const config = TOOL_ICONS[key]
      const ids = config.identifiers || [key]
      const idx = trace.findIndex((t: string) => ids.some((id: string) => t.toLowerCase().includes(id)))
      return { key, idx }
    })
    .filter(c => c.idx !== -1)
    .sort((a, b) => a.idx - b.idx)

  return (
    <div className="flex flex-wrap gap-1.5 mb-2.5 animate-in fade-in slide-in-from-left-2 duration-500">
      {chips.map(({ key }) => {
        const tool = TOOL_ICONS[key]
        return (
          <div key={key} className={cn(
            "flex items-center gap-1.5 pl-1.5 pr-2 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wider transition-all hover:scale-105",
            tool.bg, tool.color
          )}>
            <tool.icon className={cn("size-2.5", tool.iconClass)} />
            {tool.label}
          </div>
        )
      })}
    </div>
  )
}

function getBmiCategory(bmi: number) {
  if (bmi < 18.5) return { bg: "bg-sky-50 dark:bg-sky-950",      text: "text-sky-600 dark:text-sky-400",      border: "border-sky-200 dark:border-sky-800" }
  if (bmi < 25)   return { bg: "bg-emerald-50 dark:bg-emerald-950", text: "text-emerald-600 dark:text-emerald-400", border: "border-emerald-200 dark:border-emerald-800" }
  if (bmi < 30)   return { bg: "bg-amber-50 dark:bg-amber-950",   text: "text-amber-600 dark:text-amber-400",   border: "border-amber-200 dark:border-amber-800" }
  return               { bg: "bg-red-50 dark:bg-red-950",         text: "text-red-600 dark:text-red-400",       border: "border-red-200 dark:border-red-800" }
}

const lightTheme: MessageContentTheme = {
  bullet:  "text-muted-foreground/80",
  number:  "text-muted-foreground/80",
  heading: "text-foreground font-semibold",
  bold:    "text-foreground font-semibold",
  code:    "font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-foreground/80",
  cursor:  "bg-foreground/70",
}

const darkTheme: MessageContentTheme = {
  bullet:  "text-muted-foreground/70",
  number:  "text-muted-foreground/70",
  heading: "text-muted-foreground font-semibold",
  bold:    "text-muted-foreground font-semibold",
  code:    "font-mono text-xs bg-muted/70 px-1.5 py-0.5 rounded text-muted-foreground",
  cursor:  "bg-foreground/40",
}

export function MessageBubble({ message, isStreaming = false }: { message: Message; isStreaming?: boolean }) {
  const isUser = message.role === "user"
  const cat = message.bmi_result ? getBmiCategory(message.bmi_result.bmi) : null
  const time = new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  const [copied, setCopied] = useState(false)
  const { resolvedTheme } = useTheme()
  const contentTheme = useMemo(
    () => (resolvedTheme === "dark" ? darkTheme : lightTheme),
    [resolvedTheme]
  )
  const showNewsCard = Boolean(
    message.web_search_result?.results?.some(
      (item) => item.source || item.published_at
    )
  )

  const copyText = () => {
    navigator.clipboard.writeText(message.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={cn(
      "group flex gap-3 py-3 animate-in fade-in slide-in-from-bottom-1 duration-200",
      isUser ? "flex-row-reverse" : "flex-row"
    )}>

      {/* Avatar */}
      <div className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full mt-0.5",
        isUser
          ? "bg-muted border border-border text-muted-foreground"
          : "bg-primary/10 border border-primary/30 text-primary shadow-[0_0_8px_rgba(16,185,129,0.15)]"
      )}>
        {isUser ? <User className="size-3.5" /> : <Bot className="size-3.5" />}
      </div>

      {/* Content */}
      <div className={cn(
        "flex max-w-[85%] flex-col gap-1 relative",
        isUser ? "items-end" : "items-start"
      )}>
        <span className="text-[10px] text-muted-foreground/40 px-0.5">{time}</span>

        {/* Outer wrapper to allow side-buttons */}
        <div className={cn(
          "flex items-start gap-2 group max-w-full",
          isUser ? "flex-row-reverse" : "flex-row"
        )}>
          {/* Message Box */}
          <div className={cn(
            "relative rounded-2xl text-sm leading-relaxed",
            isUser 
              ? "rounded-tr-sm bg-accent border border-border text-accent-foreground px-4 py-2.5" 
              : "w-full"
          )}>
            {isUser ? (
              <RenderContent text={message.content} theme={contentTheme} />
            ) : (
              <div className={message.error ? "text-destructive" : ""}>
                <ToolChips trace={message.trace} />
                {message.error ? (
                  <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3">
                    <RenderContent text={message.content} theme={contentTheme} />
                  </div>
                ) : (
                  <RenderContent
                    text={message.content}
                    isStreaming={isStreaming && message.content.length > 0 && message.content.slice(-1) !== " "}
                    theme={contentTheme}
                  />
                )}
              </div>
            )}
          </div>

          {/* External Copy Button */}
          {!message.error && message.content && (
            <button
              onClick={copyText}
              className={cn(
                "size-7 flex items-center justify-center rounded-lg transition-all opacity-0 group-hover:opacity-100 hover:bg-muted border border-transparent hover:border-border mt-1 shrink-0",
                isUser ? "mr-1" : "ml-1"
              )}
              title="Copy"
            >
              {copied ? <Check className="size-3.5 text-primary" /> : <Copy className="size-3.5 text-muted-foreground" />}
            </button>
          )}
        </div>

        {/* Tool results (Assistant only) */}
        {!isUser && (message.bmi_result || message.weather_result || message.email_result || message.math_result || showNewsCard) && (
          <div className="mt-3 flex flex-col gap-3 w-full">
            {showNewsCard && message.web_search_result && message.web_search_result.results.length > 0 && (
              <div className="w-full rounded-xl border border-border bg-card p-4 shadow-sm animate-in fade-in duration-300">
                <div className="flex items-center gap-2 mb-3">
                  <div className="size-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                    <Globe className="size-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Web Search</p>
                    <p className="text-sm font-semibold text-foreground">{message.web_search_result.query}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {message.web_search_result.results.map((item, idx) => (
                    <a
                      key={`${item.url}-${idx}`}
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-start justify-between gap-3 rounded-lg border border-border/70 bg-background/70 px-3 py-2 transition-colors hover:bg-muted/40"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground line-clamp-2">{item.title}</p>
                        {(item.source || item.published_at) && (
                          <p className="text-[11px] text-muted-foreground mt-1">
                            {[item.source, item.published_at ? new Date(item.published_at).toLocaleString() : ""]
                              .filter(Boolean)
                              .join(" | ")}
                          </p>
                        )}
                        {item.snippet && (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-3">{item.snippet}</p>
                        )}
                        <p className="text-xs text-muted-foreground truncate">{item.url}</p>
                      </div>
                      <ExternalLink className="size-3.5 shrink-0 text-muted-foreground mt-0.5" />
                    </a>
                  ))}
                </div>
              </div>
            )}
            {message.bmi_result && (
              <div className="w-full sm:max-w-[450px] rounded-xl border border-border bg-card p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-sm animate-in fade-in duration-300">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className={cn(
                    "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border shrink-0",
                    cat?.bg, cat?.text, cat?.border
                  )}>
                    <Activity className="size-3" />
                    {message.bmi_result.category}
                  </div>
                  <div className="h-6 w-px bg-border/60 shrink-0" />
                  <div className="shrink-0 flex items-baseline gap-1">
                    <span className="text-2xl font-bold tabular-nums text-foreground tracking-tight">{message.bmi_result.bmi}</span>
                    <span className="text-[10px] text-muted-foreground font-medium uppercase">kg/m²</span>
                  </div>
                </div>
                <div className="hidden sm:block h-8 w-px bg-border shrink-0" />
                <div className="block sm:hidden w-full h-px bg-border/60 my-0.5" />
                <div className="w-full sm:flex-1 sm:min-w-[140px] pt-1 sm:pt-0">
                  <BmiGauge bmi={message.bmi_result.bmi} />
                </div>
              </div>
            )}
            {message.weather_result && <WeatherCard weather={message.weather_result} />}
            {message.email_result   && <EmailCard   email={message.email_result}   />}
            {message.math_result    && (
              <div className="w-full sm:max-w-[400px] rounded-xl border border-border bg-card p-4 flex items-center justify-between shadow-sm animate-in fade-in duration-300">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
                    <Hash className="size-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Calculation</p>
                    <p className="text-sm font-semibold text-foreground">{message.math_result.expression}</p>
                  </div>
                </div>
                <div className="h-8 w-px bg-border mx-1" />
                <div className="text-right">
                  <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Result</p>
                  <p className="text-lg font-bold text-foreground tabular-nums">{message.math_result.result}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
