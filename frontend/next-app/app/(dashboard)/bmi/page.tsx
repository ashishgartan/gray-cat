"use client"

import { useState } from "react"
import {
  Loader2,
  Sparkles,
  RotateCcw,
  Activity,
  Scale,
  Ruler,
  AlertCircle,
  TrendingUp,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { DashboardHeader } from "@/components/dashboard-header"

// ─── Constants ────────────────────────────────────────────────────────────────

const BMI_MIN = 10
const BMI_MAX = 45

const CATEGORIES = [
  { label: "Underweight", min: 0,    max: 18.5, color: "#60a5fa", bg: "bg-sky-500/10",      text: "text-sky-600 dark:text-sky-400",      border: "border-sky-500/20"      },
  { label: "Normal",      min: 18.5, max: 25,   color: "#34d399", bg: "bg-emerald-500/10",   text: "text-emerald-600 dark:text-emerald-400", border: "border-emerald-500/20" },
  { label: "Overweight",  min: 25,   max: 30,   color: "#fb923c", bg: "bg-amber-500/10",     text: "text-amber-600 dark:text-amber-400",   border: "border-amber-500/20"    },
  { label: "Obese",       min: 30,   max: Infinity, color: "#f87171", bg: "bg-red-500/10",   text: "text-red-600 dark:text-red-400",       border: "border-red-500/20"      },
]

function getCategory(bmi: number) {
  return CATEGORIES.find((c) => bmi >= c.min && bmi < c.max) ?? CATEGORIES[3]
}

// ─── BMI Gauge ────────────────────────────────────────────────────────────────

function BmiGauge({ bmi }: { bmi: number }) {
  const cx = 160, cy = 160, r = 110, sw = 14
  const cat = getCategory(bmi)
  const p = Math.max(0, Math.min(1, (bmi - BMI_MIN) / (BMI_MAX - BMI_MIN)))
  const angle = Math.PI * (1 - p)

  const arc = (p1: number, p2: number) => {
    const s = { x: cx + r * Math.cos(Math.PI * (1 - p1)), y: cy - r * Math.sin(Math.PI * (1 - p1)) }
    const e = { x: cx + r * Math.cos(Math.PI * (1 - p2)), y: cy - r * Math.sin(Math.PI * (1 - p2)) }
    return `M ${s.x} ${s.y} A ${r} ${r} 0 0 1 ${e.x} ${e.y}`
  }

  return (
    <svg viewBox="0 0 320 190" className="w-full max-w-[220px] mx-auto">
      <path d={arc(0, 1)} fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" className="opacity-8 dark:opacity-6" />
      {/* Colored segments */}
      {CATEGORIES.map((c, i) => {
        const segStart = (c.min - BMI_MIN) / (BMI_MAX - BMI_MIN)
        const segEnd   = (Math.min(c.max, BMI_MAX) - BMI_MIN) / (BMI_MAX - BMI_MIN)
        if (p <= segStart) return null
        const end = Math.min(p, segEnd)
        return <path key={i} d={arc(segStart, end)} fill="none" stroke={c.color} strokeWidth={sw} strokeLinecap="round" className="transition-all duration-1000" />
      })}
      <circle cx={cx} cy={cy} r={6} fill="currentColor" className="opacity-60" />
      <line
        x1={cx} y1={cy}
        x2={cx + (r - 12) * Math.cos(angle)}
        y2={cy - (r - 12) * Math.sin(angle)}
        stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"
        className="transition-all duration-1000"
      />
    </svg>
  )
}

// ─── Types ────────────────────────────────────────────────────────────────────

type BmiResult = {
  bmi: number
  category: string
  insight: string
  weight_kg: number
  height_cm: number
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function BmiPage() {
  const [weight, setWeight] = useState("")
  const [height, setHeight] = useState("")
  const [unit, setUnit]     = useState<"metric" | "imperial">("metric")
  const [result, setResult] = useState<BmiResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError]   = useState<string | null>(null)

  const handleCalculate = async () => {
    if (!weight || !height) return
    setError(null)
    setIsLoading(true)

    let weight_kg = parseFloat(weight)
    let height_cm = parseFloat(height)
    if (unit === "imperial") { weight_kg *= 0.453592; height_cm *= 2.54 }

    try {
      const res  = await fetch("/api/bmi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weight_kg, height_cm }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Calculation failed.")
      setResult({ bmi: data.bmi, category: data.category, insight: data.insight, weight_kg: data.weight_kg, height_cm: data.height_cm })
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error.")
    } finally {
      setIsLoading(false)
    }
  }

  const cat = result ? getCategory(result.bmi) : null

  return (
    <div className="min-h-screen bg-background page-transition">
      <DashboardHeader title="BMI Calculator" subtitle="Wellness Intelligence" />

      <main className="mx-auto max-w-5xl p-6 lg:p-10 space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">

          {/* ── Input Card ── */}
          <div className="rounded-2xl border border-border/50 dark:border-border/30 bg-card/80 dark:bg-card/60 backdrop-blur-xl p-6 space-y-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-foreground">Measurements</h2>
                <p className="text-[11px] text-muted-foreground/60 mt-0.5">Enter your biometric data</p>
              </div>
              {/* Unit toggle */}
              <div className="flex gap-1 rounded-lg bg-muted/60 p-1">
                {(["metric", "imperial"] as const).map((u) => (
                  <button
                    key={u}
                    onClick={() => setUnit(u)}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-[10px] font-bold capitalize transition-all",
                      unit === u
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >{u}</button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {/* Weight input */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-wider ml-1">
                  Weight ({unit === "metric" ? "kg" : "lb"})
                </label>
                <div className="relative group">
                  <Scale className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50 group-focus-within:text-foreground transition-colors" />
                  <input
                    type="number"
                    placeholder={unit === "metric" ? "70.0" : "154"}
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="h-12 w-full rounded-xl border border-border/50 bg-background/50 pl-11 pr-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 placeholder:text-muted-foreground/30 transition-all"
                  />
                </div>
              </div>

              {/* Height input */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-wider ml-1">
                  Height ({unit === "metric" ? "cm" : "in"})
                </label>
                <div className="relative group">
                  <Ruler className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50 group-focus-within:text-foreground transition-colors" />
                  <input
                    type="number"
                    placeholder={unit === "metric" ? "175" : "69"}
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="h-12 w-full rounded-xl border border-border/50 bg-background/50 pl-11 pr-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 placeholder:text-muted-foreground/30 transition-all"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2.5 rounded-xl bg-destructive/8 border border-destructive/20 px-4 py-3 text-xs font-semibold text-destructive">
                  <AlertCircle className="size-4 shrink-0" />
                  {error}
                </div>
              )}

              <Button
                size="lg"
                onClick={handleCalculate}
                disabled={isLoading || !weight || !height}
                className="h-12 w-full rounded-xl text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 disabled:translate-y-0 disabled:shadow-none"
              >
                {isLoading ? (
                  <Loader2 className="size-4 animate-spin mr-2" />
                ) : (
                  <TrendingUp className="size-4 mr-2" />
                )}
                {isLoading ? "Analyzing…" : "Calculate BMI"}
              </Button>
            </div>

            {/* BMI Scale reference */}
            <div className="pt-4 border-t border-border/40 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/40">BMI Scale</p>
              <div className="flex gap-2 flex-wrap">
                {CATEGORIES.map((c) => (
                  <div key={c.label} className={cn("flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[10px] font-semibold", c.bg, c.text, c.border)}>
                    <span className="size-1.5 rounded-full" style={{ backgroundColor: c.color }} />
                    {c.label}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Result Card ── */}
          <div className="flex flex-col">
            {!result ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border/40 bg-muted/20 p-10 text-center space-y-4 animate-in fade-in duration-500">
                <div className="size-14 rounded-2xl bg-muted/60 flex items-center justify-center">
                  <Activity className="size-6 text-muted-foreground/30" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Awaiting analysis</p>
                  <p className="text-xs text-muted-foreground/50 mt-1">Enter your measurements to generate a report</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-600">
                {/* Gauge card */}
                <div className="rounded-2xl border border-border/50 dark:border-border/30 bg-card/80 dark:bg-card/60 backdrop-blur-xl p-6 text-center shadow-sm space-y-3">
                  <BmiGauge bmi={result.bmi} />
                  <div className="space-y-2">
                    <p className="text-5xl font-bold tracking-tight tabular-nums text-foreground">{result.bmi}</p>
                    <div className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border", cat?.bg, cat?.text, cat?.border)}>
                      <span className="size-2 rounded-full" style={{ backgroundColor: cat?.color }} />
                      {result.category}
                    </div>
                  </div>
                </div>

                {/* Insight card */}
                <div className="rounded-2xl border border-border/50 dark:border-border/30 bg-card/80 dark:bg-card/60 backdrop-blur-xl p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="size-4 text-primary/60" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground/60">AI Insight</h3>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground/80">{result.insight}</p>
                </div>

                <Button
                  variant="ghost"
                  onClick={() => { setResult(null); setWeight(""); setHeight(""); setError(null) }}
                  className="w-full h-10 text-xs font-semibold text-muted-foreground hover:text-foreground rounded-xl"
                >
                  <RotateCcw className="size-3.5 mr-2" />
                  Reset
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
