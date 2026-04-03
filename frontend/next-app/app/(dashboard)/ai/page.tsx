"use client"

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type ComponentType,
  type SVGProps,
} from "react"
import {
  Send,
  Bot,
  Cat,
  Sun,
  Moon,
  Plus,
  Activity,
  Mail,
  CloudSun,
  Lightbulb,
  Square,
  Cpu,
  ChevronDown,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useTheme } from "next-themes"
import { MessageBubble } from "@/components/ai/message-bubble"
import { Message } from "@/components/ai/types"

// ─── Constants ────────────────────────────────────────────────────────────────

const MAX_CHARS = 2000
const SCROLL_DEBOUNCE_MS = 60

const AVAILABLE_MODELS = [
  { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B", provider: "Meta", specs: "1K / 500K / 300K" },
  { id: "llama-3.1-8b-instant", name: "Llama 3.1 8B", provider: "Meta", specs: "1K / 500K / 250K" },
  { id: "allam-2-7b", name: "Allam 2 7B", provider: "IBM", specs: "300 / 60K / 60K" },
  { id: "canopylabs/orpheus-arabic-saudi", name: "Orpheus Arabic", provider: "Canopy", specs: "250 / 100K / 50K" },
  { id: "canopylabs/orpheus-v1-english", name: "Orpheus English", provider: "Canopy", specs: "250 / 100K / 50K" },
  { id: "groq/compound", name: "Compound", provider: "Groq", specs: "200 / 20K / 200K" },
  { id: "groq/compound-mini", name: "Compound Mini", provider: "Groq", specs: "200 / 20K / 200K" },
  { id: "meta-llama/llama-4-scout-17b-16e-instruct", name: "Llama 4 Scout", provider: "Meta", specs: "1K / 500K / 300K" },
  { id: "meta-llama/llama-prompt-guard-2-22m", name: "Prompt Guard 22M", provider: "Meta", specs: "100 / 50K / 30K" },
  { id: "meta-llama/llama-prompt-guard-2-86m", name: "Prompt Guard 86M", provider: "Meta", specs: "100 / 50K / 30K" },
  { id: "moonshotai/kimi-k2-instruct", name: "Kimi K2 Instruct", provider: "Moonshot", specs: "1K / 500K / 250K" },
  { id: "moonshotai/kimi-k2-instruct-0905", name: "Kimi K2 (0905)", provider: "Moonshot", specs: "1K / 500K / 250K" },
  { id: "openai/gpt-oss-120b", name: "GPT OSS 120B", provider: "OpenAI", specs: "1K / 500K / 250K" },
  { id: "openai/gpt-oss-20b", name: "GPT OSS 20B", provider: "OpenAI", specs: "1K / 500K / 250K" },
  { id: "openai/gpt-oss-safeguard-20b", name: "GPT OSS Safe", provider: "OpenAI", specs: "1K / 500K / 150K" },
  { id: "qwen/qwen3-32b", name: "Qwen 3 32B", provider: "Alibaba", specs: "1K / 500K / 300K" },
]

// ─── Prompt Suggestions ───────────────────────────────────────────────────────

type PromptSuggestion = {
  icon: ComponentType<SVGProps<SVGSVGElement>>
  text: string
  sub: string
}

const PROMPT_SUGGESTIONS: PromptSuggestion[] = [
  { icon: Activity,   text: "Calculate my BMI",            sub: "75 kg, 175 cm"              },
  { icon: Mail,       text: "Draft a professional email",  sub: "to reschedule a meeting"    },
  { icon: CloudSun,   text: "Weather in San Francisco",    sub: "current conditions"          },
  { icon: Lightbulb,  text: "Explain intermittent fasting", sub: "beginner-friendly"         },
]

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ onSelect }: { onSelect: (text: string) => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full py-12 px-6 text-center">
      <div className="max-w-sm w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* Logo mark */}
        <div className="flex flex-col items-center space-y-4">
          <div className="size-11 flex items-center justify-center rounded-2xl bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
            <Cat className="size-5 drop-shadow-sm" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground tracking-tight">
              How can I help you today?
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Ask about health, write emails, or chat freely.
            </p>
          </div>
        </div>

        {/* Suggestion grid — 2 cols on sm+ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PROMPT_SUGGESTIONS.map((s) => {
            const Icon = s.icon
            return (
              <button
                key={s.text}
                onClick={() => onSelect(s.text)}
                className={cn(
                  "group flex items-start gap-3 rounded-xl border border-border/60 bg-card/40 px-3.5 py-3 text-left transition-all duration-150",
                  "hover:bg-card/70 hover:border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                )}
              >
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-foreground/5 group-hover:bg-foreground/8 transition-colors">
                  <Icon className="size-3.5 text-foreground/70" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground leading-snug truncate">{s.text}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{s.sub}</p>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ─── Typing Indicator ─────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 px-4 py-3 animate-in fade-in duration-300">
      <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 border border-primary/30 text-primary mt-0.5 shadow-sm">
        <Bot className="size-3.5" />
      </div>
      <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-muted px-4 py-3">
        {[0, 180, 360].map((d) => (
          <span
            key={d}
            className="size-1.5 rounded-full bg-muted-foreground/50 animate-bounce"
            style={{ animationDelay: `${d}ms`, animationDuration: "1.1s" }}
          />
        ))}
      </div>
    </div>
  )
}

// ─── Keyboard hint — platform-aware ──────────────────────────────────────────

function KeyboardHint() {
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.platform)

  return (
    <span className="hidden sm:flex items-center gap-1 text-[10px] text-muted-foreground/40 font-medium select-none">
      <kbd className="font-sans">{isMac ? "⌘" : "Ctrl"}</kbd>
      <span>↵ send</span>
      <span className="mx-1 opacity-40">·</span>
      <span>⇧↵ newline</span>
    </span>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AiPage() {
  const [messages, setMessages]   = useState<Message[]>([])
  const [input, setInput]         = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const [threadId, setThreadId]   = useState<string | null>(null)
  const [mounted, setMounted]     = useState(false)
  const [selectedModel, setSelectedModel] = useState(AVAILABLE_MODELS[0].id)
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false)

  const { resolvedTheme, setTheme } = useTheme()
  const currentTheme = resolvedTheme ?? "light"

  const bottomRef    = useRef<HTMLDivElement>(null)
  const textareaRef  = useRef<HTMLTextAreaElement>(null)
  const readerRef    = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null)
  const scrollTimer  = useRef<ReturnType<typeof setTimeout> | null>(null)
  const accRef       = useRef("") // accumulate streamed text without re-renders per token

  // ── Initialise thread from session storage ────────────────────────────────
  useEffect(() => {
    setMounted(true)
    const saved = sessionStorage.getItem("bgc_thread_id")
    if (saved) {
      setThreadId(saved)
    } else {
      const id = crypto.randomUUID()
      setThreadId(id)
      sessionStorage.setItem("bgc_thread_id", id)
    }
  }, [])

  // ── Debounced scroll-to-bottom ────────────────────────────────────────────
  const scrollToBottom = useCallback(() => {
    if (scrollTimer.current) clearTimeout(scrollTimer.current)
    scrollTimer.current = setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }, SCROLL_DEBOUNCE_MS)
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages.length, isLoading, scrollToBottom])

  // ── Auto-resize textarea ──────────────────────────────────────────────────
  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = "auto"
    ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`
  }, [input])

  // ── Stop streaming ────────────────────────────────────────────────────────
  const stopStream = useCallback(() => {
    readerRef.current?.cancel().catch(() => {})
    readerRef.current = null
    setIsStreaming(false)
    setIsLoading(false)
  }, [])

  // ── Send message ──────────────────────────────────────────────────────────
  const sendMessage = useCallback(async (text?: string) => {
    const content = (text ?? input).trim()
    if (!content || isLoading || !threadId) return

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      timestamp: new Date(),
    }

    setMessages((p) => [...p, userMsg])
    setInput("")
    setIsLoading(true)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, thread_id: threadId, model: selectedModel }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error ?? "Request failed.")
      }

      const assistantId = crypto.randomUUID()
      accRef.current = ""

      setMessages((p) => [
        ...p,
        { id: assistantId, role: "assistant", content: "", timestamp: new Date() },
      ])

      const reader = response.body?.getReader()
      if (!reader) throw new Error("Stream unavailable")
      readerRef.current = reader

      const decoder = new TextDecoder()
      let buffer = ""
      setIsLoading(false)
      setIsStreaming(true)

      // Flush accumulated text to state at most every animation frame
      let rafPending = false
      const flush = () => {
        const val = accRef.current
        setMessages((p) =>
          p.map((m) => (m.id === assistantId ? { ...m, content: val } : m))
        )
        rafPending = false
      }

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split("\n\n")
        buffer = parts.pop() ?? ""

        for (const event of parts) {
          const line = event.trim()
          if (!line.startsWith("data: ")) continue
          try {
            const data = JSON.parse(line.slice(6))

            if (data.token) {
              accRef.current += data.token
              if (!rafPending) {
                rafPending = true
                requestAnimationFrame(flush)
              }
            }

            if (data.done) {
              // Ensure final content is committed
              flush()
              setMessages((p) =>
                p.map((m) =>
                  m.id === assistantId
                    ? {
                        ...m,
                        content:        data.content || m.content,
                        trace:          data.trace,
                        bmi_result:     data.bmi_result,
                        weather_result: data.weather_result,
                        email_result:   data.email_result,
                        math_result:    data.math_result,
                        web_search_result: data.web_search_result,
                        mcp_result:     data.mcp_result,
                      }
                    : m
                )
              )
            }
          } catch {
            // malformed SSE line — skip
          }
        }
      }
    } catch (error) {
      if ((error as Error).name === "AbortError") return // user cancelled

      setMessages((p) => [
        ...p,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: error instanceof Error ? error.message : "Something went wrong.",
          timestamp: new Date(),
          error: true,
        },
      ])
    } finally {
      readerRef.current = null
      setIsLoading(false)
      setIsStreaming(false)
      textareaRef.current?.focus()
    }
  }, [input, isLoading, threadId])

  // ── Keyboard handler ──────────────────────────────────────────────────────
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  // ── New chat ──────────────────────────────────────────────────────────────
  const handleNewChat = () => {
    stopStream()
    setMessages([])
    setInput("")
    const id = crypto.randomUUID()
    setThreadId(id)
    sessionStorage.setItem("bgc_thread_id", id)
  }

  const userCount = messages.filter((m) => m.role === "user").length
  const overLimit = input.length > MAX_CHARS
  const canSend   = input.trim().length > 0 && !isLoading && !overLimit

  return (
    <div className="flex h-svh flex-col bg-background">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-border bg-background/95 backdrop-blur-sm pl-14 pr-4 lg:px-4 h-14 sticky top-0 z-20">
        <div className="flex items-center gap-2.5">
          <div className="size-7 flex items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/30 shrink-0 shadow-sm">
            <Cat className="size-4" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-foreground">Blue Gray Cat</span>
            <div className="relative ml-2">
              <button
                onClick={() => setIsModelMenuOpen(!isModelMenuOpen)}
                className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-muted/50 hover:bg-muted border border-border/50 text-[11px] font-medium transition-colors"
                title="Select AI Model"
              >
                <Cpu className="size-3 text-muted-foreground" />
                <span className="text-muted-foreground truncate max-w-[100px] sm:max-w-[140px]">
                  {AVAILABLE_MODELS.find(m => m.id === selectedModel)?.name}
                </span>
                <ChevronDown className={cn("size-3 text-muted-foreground/60 transition-transform", isModelMenuOpen && "rotate-180")} />
              </button>

              {isModelMenuOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-30" 
                    onClick={() => setIsModelMenuOpen(false)} 
                  />
                  <div className="absolute top-full left-0 mt-2 w-64 bg-card border border-border shadow-xl rounded-xl z-40 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                    <div className="py-1 max-h-[350px] overflow-y-auto">
                      {AVAILABLE_MODELS.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => {
                            setSelectedModel(m.id)
                            setIsModelMenuOpen(false)
                          }}
                          className={cn(
                            "w-full flex flex-col items-start px-4 py-2 text-left hover:bg-muted/70 transition-colors",
                            selectedModel === m.id && "bg-muted shadow-inner"
                          )}
                        >
                          <div className="flex items-center gap-2 w-full">
                            <span className="text-[12px] font-semibold text-foreground">{m.name}</span>
                            {selectedModel === m.id && <div className="ml-auto size-1.5 rounded-full bg-primary" />}
                          </div>
                          <span className="text-[10px] text-muted-foreground/60">{m.provider} · {m.specs}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
            {userCount > 0 && (
              <span className="text-xs text-muted-foreground hidden sm:inline ml-1">
                · {userCount} message{userCount !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Theme toggle — only after mount to avoid hydration mismatch */}
          {mounted && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(currentTheme === "dark" ? "light" : "dark")}
              className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
              title={currentTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {currentTheme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={handleNewChat}
            disabled={isLoading}
            className="h-8 gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground rounded-lg px-3"
            title="Start a new conversation"
          >
            <Plus className="size-3.5" />
            <span className="hidden sm:inline">New chat</span>
          </Button>
        </div>
      </header>

      {/* ── Messages ───────────────────────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <EmptyState onSelect={(text) => { setInput(text); textareaRef.current?.focus() }} />
        ) : (
          <div className="max-w-3xl mx-auto py-6 px-4">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isLoading && <TypingIndicator />}
            <div ref={bottomRef} className="h-4" />
          </div>
        )}
      </main>

      {/* ── Input ──────────────────────────────────────────────────────────── */}
      <div className="shrink-0 border-t border-border bg-background/95 backdrop-blur-sm px-4 py-3">
        <div className="max-w-3xl mx-auto">
          <div
            className={cn(
              "relative flex flex-col rounded-xl border bg-background transition-all duration-200",
              "focus-within:ring-2 focus-within:ring-ring/50 focus-within:border-ring/50",
              overLimit
                ? "border-destructive focus-within:ring-destructive/30"
                : "border-border"
            )}
          >
            <textarea
              ref={textareaRef}
              id="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message Blue Gray Cat…"
              rows={1}
              disabled={isLoading}
              className="flex-1 resize-none bg-transparent px-4 pt-3.5 pb-12 text-sm leading-relaxed outline-none placeholder:text-muted-foreground/50 disabled:opacity-60 max-h-[200px]"
              aria-label="Chat input"
            />

            {/* Footer bar */}
            <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-3 pb-2.5">
              {/* Char counter — only visible when approaching limit */}
              <span
                className={cn(
                  "text-[10px] font-medium tabular-nums transition-colors",
                  input.length === 0
                    ? "opacity-0"
                    : overLimit
                    ? "text-destructive"
                    : input.length > MAX_CHARS * 0.9
                    ? "text-amber-500"
                    : "text-muted-foreground/40"
                )}
              >
                {input.length}/{MAX_CHARS}
              </span>

              <div className="flex items-center gap-2">
                <KeyboardHint />

                {/* Stop button while streaming */}
                {isStreaming ? (
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={stopStream}
                    className="size-7 rounded-full shrink-0 border-border"
                    aria-label="Stop generating"
                    title="Stop generating"
                  >
                    <Square className="size-3 fill-current" />
                  </Button>
                ) : (
                  <Button
                    size="icon"
                    onClick={() => sendMessage()}
                    disabled={!canSend}
                    className={cn(
                      "size-7 rounded-full shrink-0 transition-all duration-200",
                      canSend ? "opacity-100 shadow-sm" : "opacity-30"
                    )}
                    aria-label="Send message"
                  >
                    <Send className="size-3.5" />
                  </Button>
                )}
              </div>
            </div>
          </div>

          <p className="text-center text-[10px] text-muted-foreground/30 mt-2 font-medium">
            Blue Gray Cat can make mistakes. Verify important information.
          </p>
        </div>
      </div>
    </div>
  )
}
