"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { MailOpen, ArrowLeft, RefreshCw } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

export default function VerifyPage() {
  const searchParams = useSearchParams()
  const email = searchParams.get("email")?.trim() ?? ""
  const [isResending, setIsResending] = useState(false)

  const handleResend = async () => {
    if (!email) {
      toast.error("Return to login and enter your email again.")
      return
    }

    setIsResending(true)
    try {
      const res = await fetch("/api/auth/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        throw new Error(data.error || "Failed to resend magic link.")
      }

      toast.success("Magic link re-sent. Check your inbox.")
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to resend magic link.")
    } finally {
      setIsResending(false)
    }
  }

  return (
    <div className="min-h-svh flex flex-col items-center justify-center bg-background px-6">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 size-[600px] bg-foreground/[0.03] dark:bg-foreground/[0.05] blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 w-full max-w-sm space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-600">
        {/* Icon */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="size-14 flex items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-lg">
            <MailOpen className="size-7" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-foreground">Check your email</h1>
            <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
              We sent a magic link to your inbox. Click it to sign in — no password required.
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5">
          {/* Pulse indicator */}
          <div className="flex items-center gap-4 rounded-xl bg-muted/40 px-4 py-4">
            <div className="relative shrink-0">
              <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
              <div className="relative size-3 rounded-full bg-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Waiting for confirmation</p>
              <p className="text-xs text-muted-foreground mt-0.5">Link expires in 15 minutes</p>
            </div>
          </div>

          {/* Steps */}
          <div className="space-y-3">
            {[
              "Open your email client",
              "Find the email from Blue Gray Cat",
              "Click the sign-in link",
            ].map((step, i) => (
              <div key={step} className="flex items-center gap-3">
                <div className="size-5 shrink-0 rounded-full bg-muted flex items-center justify-center">
                  <span className="text-[10px] font-bold text-muted-foreground">{i + 1}</span>
                </div>
                <p className="text-sm text-muted-foreground">{step}</p>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="space-y-2 pt-1">
            <button
              onClick={handleResend}
              disabled={isResending}
              className="flex items-center justify-center gap-2 w-full h-10 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent rounded-xl transition-colors"
            >
              <RefreshCw className={`size-4 ${isResending ? "animate-spin" : ""}`} />
              {isResending ? "Resending..." : "Resend the link"}
            </button>
            <Link href="/login" className="block">
              <button className="flex items-center justify-center gap-2 w-full h-10 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent rounded-xl transition-colors">
                <ArrowLeft className="size-4" />
                Use a different email
              </button>
            </Link>
          </div>
        </div>

          <p className="text-center text-xs text-muted-foreground/50">
          Didn&apos;t receive it? Check your spam folder.
        </p>
      </div>
    </div>
  )
}
