"use client"

import { useState, useEffect } from "react"
import { 
  Loader2, 
  Send, 
  RefreshCw, 
  ChevronRight, 
  User, 
  CheckCircle2, 
  Sparkles,
  AlertCircle,
  RotateCcw,
  Cat
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import ReactMarkdown from "react-markdown"
import type { Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import { toast } from "sonner"

// ─── Sub-components ───────────────────────────────────────────────────────────


// ─── Types ────────────────────────────────────────────────────────────────────

type EmailDraft = {
  subject: string
  body: string
  recipient: string
  status: "drafting" | "awaiting_approval" | "sent"
  trace: string[]
}

const STORAGE_KEY = "bgc_email_draft"

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function EmailPage() {
  const [prompt, setPrompt] = useState("")
  const [feedback, setFeedback] = useState("")
  const [draft, setDraft] = useState<EmailDraft | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        setDraft(JSON.parse(saved))
      } catch (e) {
        localStorage.removeItem(STORAGE_KEY)
      }
    }
  }, [])

  // Save to localStorage
  useEffect(() => {
    if (draft) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [draft])

  const handleDraft = async (isRefining = false) => {
    if (!isRefining && !prompt.trim()) return
    if (isRefining && !feedback.trim()) return

    setError(null)
    setIsLoading(true)

    const payload = {
      prompt: isRefining ? "" : prompt,
      feedback: isRefining ? feedback : "",
      subject: draft?.subject,
      body: draft?.body,
      recipient: draft?.recipient,
      approved: false
    }

    try {
      const response = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error ?? "Failed to generate draft.")

      setDraft({
        subject: data.subject,
        body: data.body,
        recipient: draft?.recipient || "",
        status: "awaiting_approval",
        trace: data.trace
      })
      if (isRefining) {
        setFeedback("")
        toast.success("AI Refinement applied.")
      } else {
        setPrompt("")
        toast.success("Draft generated successfully.")
      }
    } catch (err: any) {
      setError(err.message)
      toast.error(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSend = async () => {
    if (!draft?.recipient) {
      setError("Please provide a recipient email.")
      toast.error("Missing recipient address.")
      return
    }

    setError(null)
    setIsLoading(true)

    const payload = {
      prompt: "",
      feedback: "",
      subject: draft.subject,
      body: draft.body,
      recipient: draft.recipient,
      approved: true
    }

    try {
      const response = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error ?? "Failed to send email.")

      setDraft({
        ...draft,
        status: "sent",
        trace: data.trace
      })
      toast.success("Email dispatched successfully!")
    } catch (err: any) {
      setError(err.message)
      toast.error(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setDraft(null)
    setError(null)
    setPrompt("")
    setFeedback("")
    localStorage.removeItem(STORAGE_KEY)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between border-b border-white/5 px-6 py-4 bg-background/50 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-sm bg-primary/10 text-primary">
            <Cat className="size-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold tracking-tight text-foreground">Blue Gray Cat</p>
              <div className="flex items-center gap-1 rounded-sm bg-foreground/10 px-2 py-0.5 border border-foreground/10">
                <span className="text-[8px] font-bold text-foreground tracking-tighter">Active</span>
              </div>
            </div>
            <p className="text-[9px] font-bold text-muted-foreground opacity-40">Communication studio</p>
          </div>
        </div>
        {draft && (
          <Button variant="ghost" size="sm" onClick={handleReset} className="text-[10px] font-bold text-muted-foreground hover:text-foreground">
            <RotateCcw className="size-3.5 mr-2" />
            Reset
          </Button>
        )}
      </header>

      <main className="mx-auto max-w-5xl p-6 lg:p-12">
        {!draft ? (
          /* Drafting Phase */
          <div className="mx-auto max-w-xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="glass-card rounded-sm p-8 border border-white/10">
              <div className="mb-8 space-y-2">
                <h2 className="text-xl font-bold tracking-tight text-foreground">Draft message</h2>
                <p className="text-xs text-muted-foreground leading-relaxed">Provide your objective and the recipient. Our system will handle the professional tone and structure.</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                   <div className="flex items-center justify-between ml-1 text-[10px] font-bold text-muted-foreground">
                      <span>Objective</span>
                      <Sparkles className="size-3 opacity-50" />
                   </div>
                   <textarea
                    placeholder="e.g. Write a professional follow-up to Sarah from the marketing team about the budget proposal..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="h-40 w-full resize-none rounded-sm border border-white/5 bg-white/5 px-5 py-4 text-sm font-medium leading-relaxed outline-none focus:bg-white/10 focus:ring-4 focus:ring-primary/5 transition-all"
                  />
                </div>

                {error && (
                  <div className="flex items-center gap-2 rounded-sm bg-destructive/10 p-4 text-xs font-semibold text-destructive border border-destructive/20">
                    <AlertCircle className="size-4" />
                    {error}
                  </div>
                )}

                <Button 
                  size="lg" 
                  onClick={() => handleDraft(false)} 
                  disabled={isLoading || !prompt.trim()}
                  className="h-14 w-full rounded-sm text-sm font-bold shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]"
                >
                  {isLoading ? <Loader2 className="size-5 animate-spin mr-2" /> : <ChevronRight className="size-5 mr-2" />}
                  {isLoading ? "Processing..." : "Generate AI draft"}
                </Button>
              </div>
            </div>
          </div>
        ) : draft.status === "sent" ? (
          /* Sent Phase */
          <div className="mx-auto max-w-xl space-y-8 animate-in zoom-in-95 duration-500">
            <div className="flex flex-col items-center gap-8 rounded-sm border border-white/10 bg-card p-12 text-center shadow-2xl">
              <div className="relative">
                 <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-sm scale-150 animate-pulse" />
                 <div className="relative flex size-20 items-center justify-center rounded-sm bg-primary text-primary-foreground">
                    <CheckCircle2 className="size-10" />
                 </div>
              </div>
              <div className="space-y-3">
                <h2 className="text-2xl font-bold text-foreground">Email dispatched</h2>
                <p className="text-sm text-muted-foreground">Successfully sent to <span className="font-bold text-foreground">{draft.recipient}</span></p>
              </div>
              

              <Button onClick={handleReset} variant="outline" className="h-14 w-full rounded-sm text-[9px] font-bold gap-2">
                <RotateCcw className="size-4" />
                New session
              </Button>
            </div>
          </div>
        ) : (
          /* Approval & Refinement Phase */
          <div className="grid gap-8 lg:grid-cols-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="glass-card rounded-sm p-10 border border-white/10">
                <div className="mb-8 flex items-center justify-between">
                  <h2 className="text-base font-bold">Review transcript</h2>
                  <div className="flex items-center gap-1.5 rounded-sm bg-foreground/5 px-3 py-1 border border-foreground/10">
                    <div className="size-1.5 rounded-sm bg-foreground/40" />
                    <span className="text-[9px] font-bold text-foreground/60 tracking-wider">Awaiting confirmation</span>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="space-y-3">
                    <span className="text-[10px] font-bold text-muted-foreground ml-1">Recipient address</span>
                    <div className="relative group">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                      <input
                        type="email"
                        placeholder="email@example.com"
                        value={draft.recipient}
                        onChange={(e) => setDraft({ ...draft, recipient: e.target.value })}
                        className="h-12 w-full rounded-sm border border-white/5 bg-white/5 pl-12 pr-4 text-sm font-semibold outline-none focus:bg-white/10 transition-all shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-[10px] font-bold text-muted-foreground ml-1">Subject header</span>
                    <div className="rounded-sm border border-white/5 bg-white/5 px-5 py-3 shadow-inner">
                      <input
                        value={draft.subject}
                        onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                        className="w-full bg-transparent text-sm font-bold text-foreground outline-none border-none p-0"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-[10px] font-bold text-muted-foreground tracking-[0.2em] ml-1">Content Block</span>
                    <div className="min-h-[300px] rounded-sm border border-white/5 bg-white/5 p-8 text-[14px] leading-relaxed text-foreground/90 font-medium border-t-4 border-t-primary/20 shadow-inner">
                      <textarea
                        value={draft.body}
                        onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                        className="w-full min-h-[300px] bg-transparent outline-none border-none font-mono text-sm leading-relaxed"
                        placeholder="Edit your message here..."
                      />
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="glass-card rounded-sm p-8 border border-white/10 space-y-6">
                <h3 className="text-xs font-bold text-foreground">Controls</h3>
                
                <div className="space-y-4">
                  <Button 
                    size="lg" 
                    onClick={handleSend}
                    disabled={isLoading}
                    className="h-14 w-full rounded-sm text-sm font-bold shadow-xl shadow-primary/20"
                  >
                    {isLoading ? <Loader2 className="size-5 animate-spin mr-2" /> : <Send className="size-5 mr-3" />}
                    Authenticate & send
                  </Button>

                  <div className="relative py-2">
                    <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/5" /></div>
                    <div className="relative flex justify-center text-[9px] font-bold text-muted-foreground"><span className="bg-card px-3">Adjust</span></div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                       <span className="text-[10px] font-bold text-muted-foreground ml-1">Refinement Input</span>
                       <textarea
                        placeholder="e.g. Make it more casual, or add a line about tomorrow's lunch..."
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        className="h-28 w-full resize-none rounded-sm border border-white/5 bg-white/5 p-4 text-xs font-medium outline-none focus:bg-white/10 focus:ring-4 focus:ring-primary/5 transition-all"
                      />
                    </div>
                    <Button 
                      variant="outline" 
                      onClick={() => handleDraft(true)}
                      disabled={isLoading || !feedback.trim()}
                      className="h-12 w-full rounded-sm gap-2 text-[10px] font-bold group"
                    >
                      <RefreshCw className={cn("size-4 group-hover:rotate-180 transition-transform duration-500", isLoading && "animate-spin")} />
                      Execute refinement
                    </Button>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-6 text-center">
                  <Button variant="ghost" onClick={handleReset} className="text-[9px] font-bold text-muted-foreground hover:text-destructive">
                    Purge workflow
                  </Button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-3 rounded-sm bg-destructive/10 p-5 text-xs font-semibold text-destructive border border-destructive/20 animate-in shake-1">
                  <AlertCircle className="size-4 shrink-0" />
                  {error}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
