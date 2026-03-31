"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Send, Bot, Loader2, RotateCcw, ArrowRight, ChevronRight, Activity, Cat } from "lucide-react"
import { cn } from "@/lib/utils"
import Link from "next/link"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import type { Components } from "react-markdown"

// ─── Constants & Types ────────────────────────────────────────────────────────

type Role = "user" | "assistant"

type BmiResult = {
  bmi: number
  category: string
  insight: string
  weight_kg: number
  height_cm: number
}

type Message = {
  id: string
  role: Role
  content: string
  timestamp: Date
  error?: boolean
  bmi_result?: BmiResult
  trace?: string[]
}

const BMI_MIN = 10
const BMI_MAX = 45

const CATEGORIES = [
  { label: "Underweight", min: 0, max: 18.5, color: "#60a5fa", bg: "bg-blue-100 dark:bg-blue-950", text: "text-blue-700 dark:text-blue-300" },
  { label: "Normal weight", min: 18.5, max: 25, color: "#4ade80", bg: "bg-green-100 dark:bg-green-950", text: "text-green-700 dark:text-green-300" },
  { label: "Overweight", min: 25, max: 30, color: "#fb923c", bg: "bg-orange-100 dark:bg-orange-950", text: "text-orange-700 dark:text-orange-300" },
  { label: "Obese", min: 30, max: Infinity, color: "#f87171", bg: "bg-red-100 dark:bg-red-950", text: "text-red-700 dark:text-red-300" },
]

function getCategory(bmi: number) {
  return CATEGORIES.find((c) => bmi >= c.min && bmi < c.max) ?? CATEGORIES[3]
}

// ─── Gauge Helpers ────────────────────────────────────────────────────────────

function toPercent(bmi: number) {
  return Math.max(0, Math.min(1, (bmi - BMI_MIN) / (BMI_MAX - BMI_MIN)))
}

function gaugePoint(cx: number, cy: number, r: number, p: number) {
  const angle = Math.PI * (1 - p)
  return { x: cx + r * Math.cos(angle), y: cy - r * Math.sin(angle) }
}

function arcPath(cx: number, cy: number, r: number, p1: number, p2: number) {
  const s = gaugePoint(cx, cy, r, p1)
  const e = gaugePoint(cx, cy, r, p2)
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${r} ${r} 0 0 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`
}

function formatTime(date: Date) {
  return new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

// ─── Sub-components ───────────────────────────────────────────────────────────


function BmiGauge({ bmi }: { bmi: number }) {
  const cx = 160
  const cy = 165
  const r = 115
  const sw = 20

  const category = getCategory(bmi)
  const needleP = toPercent(bmi)

  const needleAngle = Math.PI * (1 - needleP)
  const tipR = r - sw / 2 - 3
  const tipX = cx + tipR * Math.cos(needleAngle)
  const tipY = cy - tipR * Math.sin(needleAngle)
  const perpAngle = needleAngle + Math.PI / 2
  const baseR = 10
  const b1x = cx + baseR * Math.cos(perpAngle)
  const b1y = cy - baseR * Math.sin(perpAngle)
  const b2x = cx - baseR * Math.cos(perpAngle)
  const b2y = cy + baseR * Math.sin(perpAngle)

  const dividers = [18.5, 25, 30].map((val) => {
    const p = toPercent(val)
    const a = Math.PI * (1 - p)
    const innerR = r - sw / 2 - 1
    const outerR = r + sw / 2 + 1
    return {
      x1: cx + innerR * Math.cos(a),
      y1: cy - innerR * Math.sin(a),
      x2: cx + outerR * Math.cos(a),
      y2: cy - outerR * Math.sin(a),
    }
  })

  return (
    <svg viewBox="0 0 320 200" className="w-full max-w-[240px] mx-auto">
      <path d={arcPath(cx, cy, r, 0, 1)} fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" className="text-foreground" opacity={0.1} />
      {needleP > 0 && <path d={arcPath(cx, cy, r, 0, needleP)} fill="none" stroke={category.color} strokeWidth={sw} strokeLinecap="round" opacity={0.88} />}
      {dividers.map((d, i) => (
        <line key={i} x1={d.x1.toFixed(2)} y1={d.y1.toFixed(2)} x2={d.x2.toFixed(2)} y2={d.y2.toFixed(2)} stroke="currentColor" strokeWidth={2} className="text-background" opacity={0.6} />
      ))}
      <polygon points={`${tipX.toFixed(2)},${tipY.toFixed(2)} ${b1x.toFixed(2)},${b1y.toFixed(2)} ${b2x.toFixed(2)},${b2y.toFixed(2)}`} fill="currentColor" className="text-foreground" />
      <circle cx={cx} cy={cy} r={9} fill="currentColor" className="text-foreground" />
      <circle cx={cx} cy={cy} r={4.5} fill={category.color} />
      {[BMI_MIN, 18.5, 25, 30, BMI_MAX].map((val) => {
        const pt = gaugePoint(cx, cy, r + sw + 13, toPercent(val))
        return (
          <text key={val} x={pt.x.toFixed(2)} y={pt.y.toFixed(2)} textAnchor="middle" dominantBaseline="central" fontSize="10" fill="currentColor" className="text-foreground" opacity={0.45}>
            {val}
          </text>
        )
      })}
    </svg>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 select-none py-20 animate-in fade-in zoom-in-95 duration-700">
      <div className="relative">
        <div className="relative flex size-16 items-center justify-center rounded-sm border border-white/10 bg-card/50 backdrop-blur-xl shadow-xl">
          <Cat className="size-8 text-primary/80" />
        </div>
      </div>
      <div className="text-center space-y-2">
        <h2 className="text-lg font-bold text-foreground tracking-tight">How can I assist you today?</h2>
        <p className="text-xs text-muted-foreground max-w-[260px] leading-relaxed">
          Ask about health metrics, draft a professional email, or explore AI-powered insights.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2 max-w-md pt-4">
        {["Calculate BMI", "Health Tips", "Write Email"].map((btn) => (
          <button key={btn} className="px-3 py-1.5 rounded-md border border-white/5 bg-white/5 text-[10px] font-bold text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all">
            {btn}
          </button>
        ))}
      </div>
    </div>
  )
}

function ThinkingDots() {
  return (
    <div className="flex items-end gap-3 px-4 py-2">
      <div className="flex size-7 shrink-0 items-center justify-center rounded-sm border border-border bg-muted">
        <Bot className="size-3.5 text-muted-foreground" />
      </div>
      <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-border bg-muted px-4 py-3">
        {[0, 150, 300].map((delay) => (
          <span key={delay} className="size-1.5 rounded-full bg-muted-foreground opacity-60 animate-bounce" style={{ animationDelay: `${delay}ms`, animationDuration: "1s" }} />
        ))}
      </div>
    </div>
  )
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user"
  const cat = message.bmi_result ? getCategory(message.bmi_result.bmi) : null

  return (
    <div className={`flex items-end gap-3 px-6 py-3 animate-in fade-in slide-in-from-bottom-2 duration-500 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      <div className={`flex size-8 shrink-0 items-center justify-center rounded-lg border text-[10px] font-bold ${isUser ? "border-primary/30 bg-primary text-primary-foreground shadow-[0_0_15px_rgba(var(--primary),0.3)]" : "border-white/10 bg-white/5 text-primary backdrop-blur-md"}`}>
        {isUser ? "You" : <Bot className="size-4" />}
      </div>

      <div className={`flex max-w-[80%] flex-col gap-2 ${isUser ? "items-end" : "items-start"}`}>

        {/* Text Bubble */}
        <div className={cn(
          "relative rounded-xl px-5 py-3.5 text-[14px] leading-relaxed shadow-sm transition-all",
          isUser 
            ? "rounded-tr-none bg-primary text-primary-foreground shadow-lg shadow-primary/10" 
            : message.error 
              ? "rounded-tl-none border border-destructive/20 bg-destructive/5 text-destructive" 
              : "rounded-tl-none border border-white/10 bg-card/60 backdrop-blur-md text-foreground/90"
        )}>
           {!isUser && (
             <div className="absolute -left-2 top-0 size-4 bg-inherit border-l border-t border-inherit rotate-[-45deg] z-[-1]" />
           )}
           
           {isUser ? (
             <div className="whitespace-pre-wrap">{message.content}</div>
           ) : (
             <div className="markdown-content">
               <ReactMarkdown 
                 remarkPlugins={[remarkGfm]}
                 components={{
                   p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                   strong: ({ children }) => <strong className="font-bold text-foreground">{children}</strong>,
                   ul: ({ children }) => <ul className="mb-4 list-disc pl-4 space-y-1">{children}</ul>,
                   ol: ({ children }) => <ol className="mb-4 list-decimal pl-4 space-y-1">{children}</ol>,
                   a: ({ ...props }) => <a {...props} className="text-primary underline hover:opacity-80" target="_blank" rel="noopener noreferrer" />,
                   h1: ({ children }) => <h1 className="text-lg font-bold mb-3 mt-4 first:mt-0">{children}</h1>,
                   h2: ({ children }) => <h2 className="text-md font-bold mb-2 mt-3 first:mt-0">{children}</h2>,
                   h3: ({ children }) => <h3 className="text-sm font-bold mb-2 mt-3 first:mt-0">{children}</h3>,
                   code: ({ children }) => <code className="bg-muted px-1.5 py-0.5 rounded text-[12px] font-mono">{children}</code>,
                 } as Components}
               >
                 {message.content}
               </ReactMarkdown>
             </div>
           )}
        </div>

        {/* BMI Artifact */}
        {message.bmi_result && (
          <div className="mx-auto max-w-4xl p-6 relative z-10 rounded-sm border border-white/5 bg-background/50 backdrop-blur-xl mb-4 shadow-2xl animate-in zoom-in-95 duration-500 relative overflow-hidden group">
            <div className="absolute top-0 right-0 size-24 bg-primary/10 blur-3xl -mr-12 -mt-12 group-hover:bg-primary/20 transition-colors" />
            <BmiGauge bmi={message.bmi_result.bmi} />
            <div className="mt-4 text-center">
              <p className="text-3xl font-bold text-foreground tracking-tighter">{message.bmi_result.bmi}</p>
              <div className={cn("mt-2 inline-flex items-center gap-1.5 rounded-sm px-3 py-1 text-[10px] font-bold shadow-sm", cat?.bg, cat?.text)}>
                <Activity className="size-3" />
                {message.bmi_result.category}
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 px-1 opacity-50">
          <span className="text-[9px] text-muted-foreground font-bold tracking-wider">
            {isUser ? "You" : "Aurelius AI"}
          </span>
          <span className="size-1 rounded-sm bg-muted-foreground/30" />
          <span className="text-[9px] text-muted-foreground font-medium">
            {formatTime(message.timestamp)}
          </span>
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AiPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [threadId, setThreadId] = useState<string>("")

  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Initialize Thread ID on mount
  useEffect(() => {
    const saved = sessionStorage.getItem("bgc_thread_id")
    if (saved) {
      setThreadId(saved)
    } else {
      const newId = crypto.randomUUID()
      setThreadId(newId)
      sessionStorage.setItem("bgc_thread_id", newId)
    }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isLoading])

  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = "auto"
    ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`
  }, [input])

  const sendMessage = useCallback(async () => {
    const content = input.trim()
    if (!content || isLoading) return

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setIsLoading(true)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          content,
          thread_id: threadId
        }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error ?? "Something went wrong.")
      }

      // Initialize assistant message placeholder
      const assistantId = crypto.randomUUID()
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: "assistant",
          content: "",
          timestamp: new Date(),
        },
      ])

      const reader = response.body?.getReader()
      if (!reader) throw new Error("No reader available")

      const decoder = new TextDecoder()
      let accumulatedContent = ""
      let buffer = ""
      
      // Stop showing global loader once we start receiving stream
      setIsLoading(false)

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split("\n\n")
        buffer = parts.pop() || "" // Keep incomplete event in buffer

        for (const event of parts) {
          const line = event.trim()
          if (!line.startsWith("data: ")) continue
          
          try {
            const jsonStr = line.replace("data: ", "").trim()
            const data = JSON.parse(jsonStr)

            if (data.token) {
              accumulatedContent += data.token
              setMessages((prev) => 
                prev.map((msg) => 
                  msg.id === assistantId ? { ...msg, content: accumulatedContent } : msg
                )
              )
            }

            if (data.done) {
              setMessages((prev) => 
                prev.map((msg) => 
                  msg.id === assistantId ? { 
                    ...msg, 
                    trace: data.trace,
                    bmi_result: data.bmi_result // NEW: Capture structured BMI result
                  } : msg
                )
              )
            }

            if (data.error) {
              throw new Error(data.error)
            }
          } catch (e) {
            console.error("Malformed SSE event:", line, e)
          }
        }
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: error instanceof Error ? error.message : "Something went wrong.",
          timestamp: new Date(),
          error: true,
        },
      ])
    } finally {
      setIsLoading(false)
      textareaRef.current?.focus()
    }
  }, [input, isLoading, threadId])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex h-svh flex-col bg-background/50 backdrop-blur-3xl">
      <header className="flex shrink-0 items-center justify-between border-b border-white/5 px-6 py-4 bg-background/50 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-primary text-primary-foreground order-last">
            <Cat className="size-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold tracking-tight text-foreground">Blue Gray Cat</p>
              <div className="flex items-center gap-1 rounded-sm bg-foreground/10 px-2 py-0.5 border border-foreground/10">
                <span className="text-[8px] font-bold text-foreground tracking-tighter">Active</span>
              </div>
            </div>
            <p className="text-[9px] font-bold text-muted-foreground opacity-40">System v1.0</p>
          </div>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" 
            onClick={() => {
              setMessages([])
              const newId = crypto.randomUUID()
              setThreadId(newId)
              sessionStorage.setItem("bgc_thread_id", newId)
            }} 
            disabled={isLoading} 
            className="h-8 text-[9px] font-bold text-muted-foreground hover:text-foreground rounded-sm"
          >
            <RotateCcw className="size-3 mr-1.5" />
            Reset
          </Button>
        )}
      </header>

      <main className="flex flex-1 flex-col overflow-y-auto py-4">
        {messages.length === 0 ? <EmptyState /> : messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)}
        {isLoading && <ThinkingDots />}
        <div ref={bottomRef} />
      </main>

      <footer className="shrink-0 border-t border-white/5 bg-background/50 backdrop-blur-xl px-6 py-5">
        <div className="mx-auto max-w-3xl flex items-end gap-3 rounded-sm border border-white/10 bg-card/60 p-2 shadow-2xl focus-within:border-primary/30 focus-within:ring-4 focus-within:ring-primary/5 transition-all duration-300">
          <textarea
            ref={textareaRef}
            id="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe your health stats or just chat..."
            rows={1}
            disabled={isLoading}
            className="flex-1 resize-none bg-transparent px-3 py-3 text-sm font-medium outline-none placeholder:text-muted-foreground/50 disabled:opacity-50"
          />
          <Button size="icon" onClick={sendMessage} disabled={!input.trim() || isLoading} className="size-11 shrink-0 rounded-sm transition-all duration-300 active:scale-90 bg-primary hover:shadow-[0_0_20px_rgba(var(--primary),0.4)] disabled:opacity-20 translate-y-[-2px]">
            <Send className="size-5" />
          </Button>
        </div>
        <p className="mt-3 text-center text-[10px] font-medium text-muted-foreground/40 tracking-widest">
           AI responses may contain errors. Please consult a professional.
        </p>
      </footer>
    </div>
  )
}
