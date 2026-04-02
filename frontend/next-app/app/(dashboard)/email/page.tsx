"use client"

import { useState, useEffect } from "react"
import {
  Loader2,
  Send,
  RefreshCw,
  User,
  CheckCircle2,
  Sparkles,
  AlertCircle,
  RotateCcw,
  ArrowLeft,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { DashboardHeader } from "@/components/dashboard-header"

type EmailDraft = {
  subject: string
  body: string
  recipient: string
  status: "drafting" | "awaiting_approval" | "sent"
  trace: string[]
}

const STORAGE_KEY = "bgc_email_draft"

export default function EmailPage() {
  const [prompt,    setPrompt]    = useState("")
  const [feedback,  setFeedback]  = useState("")
  const [draft,     setDraft]     = useState<EmailDraft | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error,     setError]     = useState<string | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) { try { setDraft(JSON.parse(saved)) } catch { localStorage.removeItem(STORAGE_KEY) } }
  }, [])

  useEffect(() => {
    if (draft) localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
    else localStorage.removeItem(STORAGE_KEY)
  }, [draft])

  const handleDraft = async (isRefining = false) => {
    if (!isRefining && !prompt.trim()) return
    if (isRefining && !feedback.trim()) return
    setError(null)
    setIsLoading(true)

    try {
      const res = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: isRefining ? "" : prompt,
          feedback: isRefining ? feedback : "",
          subject: draft?.subject,
          body: draft?.body,
          recipient: draft?.recipient,
          approved: false,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Failed to generate draft.")
      setDraft({ subject: data.subject, body: data.body, recipient: draft?.recipient || "", status: "awaiting_approval", trace: data.trace })
      if (isRefining) { setFeedback(""); toast.success("Refinement applied") }
      else { setPrompt(""); toast.success("Draft ready") }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed."
      setError(msg); toast.error(msg)
    } finally { setIsLoading(false) }
  }

  const handleSend = async () => {
    if (!draft?.recipient) { toast.error("Add a recipient address first."); return }
    setError(null)
    setIsLoading(true)
    try {
      const res = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: "", feedback: "", subject: draft.subject, body: draft.body, recipient: draft.recipient, approved: true }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Failed to send.")
      setDraft({ ...draft, status: "sent", trace: data.trace })
      toast.success("Email sent!")
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed."
      setError(msg); toast.error(msg)
    } finally { setIsLoading(false) }
  }

  const handleReset = () => {
    setDraft(null); setError(null); setPrompt(""); setFeedback("")
    localStorage.removeItem(STORAGE_KEY)
  }

  // ── Sent state ─────────────────────────────────────────────────────────────
  if (draft?.status === "sent") {
    return (
      <div className="min-h-screen bg-background page-transition">
        <DashboardHeader title="Email Studio" subtitle="Communication assistant" />
        <div className="flex items-center justify-center min-h-[calc(100vh-57px)] p-6">
          <div className="max-w-sm w-full text-center space-y-6 animate-in zoom-in-95 duration-500">
            <div className="size-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto">
              <CheckCircle2 className="size-8 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground">Email sent!</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Delivered to <span className="font-medium text-foreground">{draft.recipient}</span>
              </p>
            </div>
            <Button variant="outline" onClick={handleReset} className="gap-2 rounded-xl">
              <RotateCcw className="size-4" />
              Start new email
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // ── Draft compose ──────────────────────────────────────────────────────────
  if (!draft) {
    return (
      <div className="min-h-screen bg-background page-transition">
        <DashboardHeader title="Email Studio" subtitle="Communication assistant" />
        <div className="flex items-center justify-center min-h-[calc(100vh-57px)] p-6">
          <div className="max-w-xl w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-600">
            <div>
              <h2 className="text-2xl font-semibold text-foreground">Compose an email</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Describe what you want to write — the AI will handle tone and structure.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Your goal</label>
                <Sparkles className="size-3.5 text-muted-foreground/40" />
              </div>
              <textarea
                placeholder="e.g. Write a professional follow-up to Sarah about the Q3 budget proposal. Keep it concise and friendly."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className={cn(
                  "h-36 w-full resize-none rounded-xl border border-border bg-card px-4 py-3.5",
                  "text-sm leading-relaxed outline-none",
                  "focus:ring-2 focus:ring-ring/50 focus:border-ring/50",
                  "placeholder:text-muted-foreground/40 transition-all"
                )}
              />
            </div>

            {error && (
              <div className="flex items-center gap-2.5 rounded-xl bg-destructive/8 border border-destructive/25 px-4 py-3 text-sm text-destructive">
                <AlertCircle className="size-4 shrink-0" />
                {error}
              </div>
            )}

            <Button
              onClick={() => handleDraft(false)}
              disabled={isLoading || !prompt.trim()}
              className="h-11 w-full rounded-xl gap-2 font-medium"
            >
              {isLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              {isLoading ? "Generating…" : "Generate draft"}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // ── Review & send ──────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background page-transition">
      <DashboardHeader title="Email Studio" subtitle="Review & send" />
      <main className="max-w-5xl mx-auto p-6 lg:p-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_300px] animate-in fade-in slide-in-from-bottom-4 duration-600">

          {/* ── Draft editor ─────────────────────────────────────────────── */}
          <div className="space-y-4">
            {/* Back */}
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="size-3.5" />
              Start over
            </button>

            <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
              {/* To field */}
              <div className="flex items-center gap-3 px-5 py-3.5 border-b border-border">
                <span className="text-xs font-medium text-muted-foreground w-12 shrink-0">To</span>
                <input
                  type="email"
                  placeholder="recipient@example.com"
                  value={draft.recipient}
                  onChange={(e) => setDraft({ ...draft, recipient: e.target.value })}
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/40"
                />
              </div>

              {/* Subject */}
              <div className="flex items-center gap-3 px-5 py-3.5 border-b border-border">
                <span className="text-xs font-medium text-muted-foreground w-12 shrink-0">Subject</span>
                <input
                  value={draft.subject}
                  onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                  className="flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/40"
                  placeholder="Email subject"
                />
              </div>

              {/* Body */}
              <div className="px-5 py-5">
                <textarea
                  value={draft.body}
                  onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                  className="w-full min-h-[320px] bg-transparent text-sm leading-relaxed outline-none resize-none placeholder:text-muted-foreground/40"
                  placeholder="Write your message here…"
                />
              </div>
            </div>
          </div>

          {/* ── Controls panel ───────────────────────────────────────────── */}
          <div className="space-y-4">
            {/* Send */}
            <Button
              onClick={handleSend}
              disabled={isLoading}
              className="h-11 w-full rounded-xl gap-2 font-medium shadow-sm"
            >
              {isLoading ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
              {isLoading ? "Sending…" : "Send email"}
            </Button>

            {error && (
              <div className="flex items-start gap-2.5 rounded-xl bg-destructive/8 border border-destructive/25 px-4 py-3 text-xs text-destructive">
                <AlertCircle className="size-4 shrink-0 mt-0.5" />
                {error}
              </div>
            )}

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-border" />
              <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Refine with AI</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            {/* Refine */}
            <div className="space-y-3">
              <textarea
                placeholder="Feedback for the AI, e.g. 'Make it shorter' or 'Add a friendly closing…'"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className={cn(
                  "h-28 w-full resize-none rounded-xl border border-border bg-card px-4 py-3.5",
                  "text-xs leading-relaxed outline-none",
                  "focus:ring-2 focus:ring-ring/50 focus:border-ring/50",
                  "placeholder:text-muted-foreground/40 transition-all"
                )}
              />
              <Button
                variant="outline"
                onClick={() => handleDraft(true)}
                disabled={isLoading || !feedback.trim()}
                className="h-10 w-full rounded-xl gap-2 text-xs font-medium"
              >
                <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
                Apply refinement
              </Button>
            </div>

            <Button
              variant="ghost"
              onClick={handleReset}
              className="w-full text-xs text-muted-foreground hover:text-destructive rounded-xl h-9"
            >
              Discard draft
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
