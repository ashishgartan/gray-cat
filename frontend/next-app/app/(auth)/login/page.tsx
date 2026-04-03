"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Cat, Mail, ArrowRight, Loader2, ShieldCheck, Zap, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import Link from "next/link"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email address.")
      return
    }
    setIsLoading(true)
    try {
      const res = await fetch("/api/auth/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to send magic link.")
      toast.success("Magic link sent! Check your inbox.")
      router.push(`/verify?email=${encodeURIComponent(email)}`)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-svh flex flex-col items-center justify-center bg-background px-5 selection:bg-primary/15 selection:text-primary">
      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-15%] right-[-10%] size-[600px] bg-primary/5 dark:bg-primary/8 blur-[130px] rounded-full" />
        <div className="absolute bottom-[-15%] left-[-10%] size-[500px] bg-primary/4 dark:bg-primary/6 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 w-full max-w-sm space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">

        {/* Logo + heading */}
        <div className="flex flex-col items-center text-center space-y-5">
          <Link href="/" className="group relative">
            <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full scale-150 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative size-14 flex items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-[0_0_30px_rgba(16,185,129,0.2)] group-hover:scale-105 group-hover:-rotate-3 transition-all duration-500 floating">
              <Cat className="size-7 drop-shadow-sm" />
            </div>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Welcome back</h1>
            <p className="text-sm text-muted-foreground/70 mt-1.5 font-medium">Sign in with your email — no password needed.</p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-border/60 dark:border-border/40 bg-card/90 dark:bg-card/70 backdrop-blur-2xl p-7 shadow-xl dark:shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 size-48 bg-primary/4 dark:bg-primary/6 blur-3xl -mr-16 -mt-16" />

          <form onSubmit={handleSubmit} className="relative z-10 space-y-5">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-[11px] font-bold tracking-widest uppercase text-muted-foreground/70">
                Email Address
              </label>
              <div className="relative group/input">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50 group-focus-within/input:text-foreground transition-colors" />
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  autoComplete="email"
                  className="h-12 w-full rounded-xl border border-border/60 bg-background/50 pl-11 pr-4 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 placeholder:text-muted-foreground/30 transition-all disabled:opacity-50"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading || !email.trim()}
              className="h-12 w-full rounded-xl text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 disabled:translate-y-0 disabled:shadow-none"
            >
              {isLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  Send magic link
                  <ArrowRight className="size-4 ml-2" />
                </>
              )}
            </Button>
          </form>

          {/* Trust row */}
          <div className="relative z-10 mt-6 pt-5 border-t border-border/40 flex items-center justify-center gap-6">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground/50">
              <ShieldCheck className="size-3.5" />
              Encrypted session
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground/50">
              <Lock className="size-3.5" />
              Magic link auth
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground/50">
              <Zap className="size-3.5" />
              Instant access
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-muted-foreground/40 font-medium px-6 leading-relaxed">
          By continuing you agree to your data being processed securely within this session only.
        </p>
      </div>
    </div>
  )
}
