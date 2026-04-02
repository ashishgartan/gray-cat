"use client"

import { useState } from "react"
import { Mail, Send, RefreshCw, RotateCcw, Loader2, CheckCircle2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { EmailResult } from "./types"
import { Button } from "@/components/ui/button"

export function EmailCard({ email: initialEmail }: { email: EmailResult }) {
  const [recipient, setRecipient] = useState(initialEmail.recipient || "")
  const [subject,   setSubject]   = useState(initialEmail.subject   || "")
  const [body,      setBody]      = useState(initialEmail.body       || "")
  const [feedback,  setFeedback]  = useState("")
  const [status,    setStatus]    = useState<"draft" | "sent">("draft")
  const [isLoading, setIsLoading] = useState(false)
  const [showRefine, setShowRefine] = useState(false)

  const handleRefine = async () => {
    if (!feedback.trim()) return
    setIsLoading(true)
    try {
      const res  = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feedback, subject, body, recipient, approved: false }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Refinement failed")
      setSubject(data.subject); setBody(data.body); setFeedback(""); setShowRefine(false)
      toast.success("Email refined")
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Refinement failed")
    } finally { setIsLoading(false) }
  }

  const handleSend = async () => {
    if (!recipient.trim()) { toast.error("Add a recipient first"); return }
    setIsLoading(true)
    try {
      const res  = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, body, recipient, approved: true }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Send failed")
      setStatus("sent"); toast.success("Email sent!")
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Send failed")
    } finally { setIsLoading(false) }
  }

  // ── Sent ─────────────────────────────────────────────────────────────────
  if (status === "sent") {
    return (
      <div className="flex items-center gap-3 px-3 py-2 rounded-lg border border-border bg-card">
        <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
        <span className="text-sm text-foreground">Sent to</span>
        <span className="text-sm text-muted-foreground truncate flex-1" title={recipient}>
          {recipient}
        </span>
        <button
          onClick={() => setStatus("draft")}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors shrink-0"
        >
          <RotateCcw className="size-3" />
          Edit
        </button>
      </div>
    )
  }

  // ── Draft ─────────────────────────────────────────────────────────────────
  return (
    <div className="w-full max-w-[300px] rounded-xl border border-border bg-card overflow-hidden">

      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border">
        <Mail className="size-3.5 text-muted-foreground shrink-0" />
        <p className="text-xs font-medium text-foreground flex-1">New email</p>
      </div>

      {/* Fields */}
      <div className="divide-y divide-border">
        <div className="flex items-center gap-2 px-3 py-2">
          <span className="text-[10px] font-medium text-muted-foreground w-8 shrink-0">To</span>
          <input
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="recipient@example.com"
            className="flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground/40 text-foreground"
          />
        </div>
        <div className="flex items-center gap-2 px-3 py-2">
          <span className="text-[10px] font-medium text-muted-foreground w-8 shrink-0">Re</span>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground/40 text-foreground"
          />
        </div>
        <div className="px-3 py-2.5">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full bg-transparent text-xs leading-relaxed outline-none resize-none min-h-[72px] max-h-[140px] overflow-y-auto placeholder:text-muted-foreground/40 text-foreground"
            placeholder="Message…"
          />
        </div>
      </div>

      {/* Refine panel */}
      {showRefine && (
        <div className="border-t border-border px-3 py-2.5 space-y-2 bg-muted/20">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium text-muted-foreground">Refine with AI</span>
            <button
              onClick={() => { setShowRefine(false); setFeedback("") }}
              className="text-muted-foreground/50 hover:text-foreground transition-colors"
            >
              <X className="size-3" />
            </button>
          </div>
          <textarea
            placeholder="e.g. Make it shorter, more formal…"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="w-full h-14 resize-none rounded-md border border-border bg-background px-2.5 py-1.5 text-xs outline-none focus:ring-1 focus:ring-ring/40 placeholder:text-muted-foreground/40"
          />
          <Button
            size="sm"
            variant="outline"
            onClick={handleRefine}
            disabled={isLoading || !feedback.trim()}
            className="h-7 w-full text-[10px] gap-1.5"
          >
            <RefreshCw className={cn("size-3", isLoading && "animate-spin")} />
            Apply
          </Button>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-1.5 px-2.5 py-2 border-t border-border">
        <button
          onClick={() => setShowRefine(!showRefine)}
          className={cn(
            "flex items-center gap-1.5 px-2 py-1.5 rounded-md text-[10px] font-medium transition-colors",
            showRefine
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <RefreshCw className="size-3" />
          Refine
        </button>
        <Button
          size="sm"
          onClick={handleSend}
          disabled={isLoading || !recipient}
          className="h-7 flex-1 gap-1.5 text-[10px] font-medium"
        >
          {isLoading
            ? <Loader2 className="size-3 animate-spin" />
            : <Send className="size-3" />
          }
          Send
        </Button>
      </div>

    </div>
  )
}