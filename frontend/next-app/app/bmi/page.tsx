"use client"

import { useState } from "react"
import { 
  Loader2, 
  Sparkles, 
  RotateCcw, 
  ChevronRight, 
  Activity, 
  Scale, 
  Ruler, 
  AlertCircle,
  Cat
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// ─── Constants ────────────────────────────────────────────────────────────────

const BMI_MIN = 10
const BMI_MAX = 45

const CATEGORIES = [
  { label: "Underweight", min: 0, max: 18.5, color: "#d4d4d8", bg: "bg-zinc-200/20", text: "text-zinc-400" },
  { label: "Normal weight", min: 18.5, max: 25, color: "#71717a", bg: "bg-zinc-500/10", text: "text-zinc-500" },
  { label: "Overweight", min: 25, max: 30, color: "#3f3f46", bg: "bg-zinc-800/10", text: "text-zinc-800" },
  { label: "Obese", min: 30, max: Infinity, color: "#18181b", bg: "bg-zinc-950/10", text: "text-zinc-950" },
]

function getCategory(bmi: number) {
  return CATEGORIES.find((c) => bmi >= c.min && bmi < c.max) ?? CATEGORIES[3]
}

// ─── Sub-components ───────────────────────────────────────────────────────────


function BmiGauge({ bmi }: { bmi: number }) {
  const cx = 160, cy = 165, r = 115, sw = 16
  const category = getCategory(bmi)
  const needleP = Math.max(0, Math.min(1, (bmi - BMI_MIN) / (BMI_MAX - BMI_MIN)))
  const needleAngle = Math.PI * (1 - needleP)
  
  const arc = (p1: number, p2: number) => {
    const s = { x: cx + r * Math.cos(Math.PI * (1 - p1)), y: cy - r * Math.sin(Math.PI * (1 - p1)) }
    const e = { x: cx + r * Math.cos(Math.PI * (1 - p2)), y: cy - r * Math.sin(Math.PI * (1 - p2)) }
    return `M ${s.x} ${s.y} A ${r} ${r} 0 0 1 ${e.x} ${e.y}`
  }

  return (
    <svg viewBox="0 0 320 200" className="w-full max-w-[240px] mx-auto">
      <path d={arc(0, 1)} fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" className="opacity-10" />
      <path d={arc(0, needleP)} fill="none" stroke={category.color} strokeWidth={sw} strokeLinecap="round" className="transition-all duration-1000" />
      <circle cx={cx} cy={cy} r={8} fill="currentColor" />
      <line 
        x1={cx} y1={cy} 
        x2={cx + (r-10) * Math.cos(needleAngle)} 
        y2={cy - (r-10) * Math.sin(needleAngle)} 
        stroke="currentColor" strokeWidth={3} strokeLinecap="round"
        className="transition-all duration-1000"
      />
    </svg>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

type BmiResult = {
  bmi: number
  category: string
  insight: string
  weight_kg: number
  height_cm: number
  trace?: string[]
}

export default function BmiPage() {
  const [weight, setWeight] = useState("")
  const [height, setHeight] = useState("")
  const [unit, setUnit] = useState<"metric" | "imperial">("metric")
  const [result, setResult] = useState<BmiResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleCalculate = async () => {
    if (!weight || !height) return
    setError(null)
    setIsLoading(true)

    let weight_kg = parseFloat(weight)
    let height_cm = parseFloat(height)

    if (unit === "imperial") {
      weight_kg = weight_kg * 0.453592
      height_cm = height_cm * 2.54 
    }

    try {
      const response = await fetch("/api/bmi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weight_kg, height_cm }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error ?? "Failed to calculate.")

      setResult({
        bmi: data.bmi,
        category: data.category,
        insight: data.insight,
        weight_kg: data.weight_kg,
        height_cm: data.height_cm,
        trace: data.trace
      })
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setResult(null)
    setWeight("")
    setHeight("")
    setError(null)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Subtle Gray Mesh */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-10%] size-[500px] rounded-full bg-slate-500/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] size-[500px] rounded-full bg-slate-500/5 blur-[120px]" />
      </div>

      <header className="relative z-10 border-b border-white/5 bg-background/50 backdrop-blur-md px-6 py-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <Cat className="size-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">Blue Gray Cat</h1>
              <p className="text-[10px] tracking-widest text-muted-foreground font-medium">Biometric Analysis</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 rounded-sm bg-foreground/5 px-3 py-1 border border-foreground/10">
            <div className="size-1.5 rounded-sm bg-foreground/40 animate-pulse" />
            <span className="text-[9px] font-bold text-foreground/40 tracking-wider">Status: Ready</span>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl p-6 lg:p-12">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Input Section */}
          <div className="space-y-6">
            <div className="glass-card rounded-sm p-8 border border-white/10">
              <div className="mb-8 flex items-center justify-between">
                <h2 className="text-base font-bold tracking-tight">Measurements</h2>
                <div className="flex gap-1 rounded-sm bg-muted p-1">
                  {(["metric", "imperial"] as const).map((u) => (
                    <button
                      key={u}
                      onClick={() => setUnit(u)}
                      className={cn(
                        "rounded-md px-4 py-1.5 text-[10px] font-bold tracking-widest transition-all",
                        unit === u ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold tracking-widest text-muted-foreground ml-1">
                    Weight ({unit === "metric" ? "kg" : "lb"})
                  </span>
                  <div className="relative group">
                    <Scale className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <input 
                      type="number" 
                      placeholder="00.0" 
                      value={weight} 
                      onChange={(e) => setWeight(e.target.value)}
                      className="h-14 w-full rounded-sm border border-white/5 bg-white/5 pl-12 pr-4 text-base font-semibold outline-none focus:bg-white/10 transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-bold tracking-widest text-muted-foreground ml-1">
                    Height ({unit === "metric" ? "cm" : "in"})
                  </span>
                  <div className="relative group">
                    <Ruler className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <input 
                      type="number" 
                      placeholder="000" 
                      value={height} 
                      onChange={(e) => setHeight(e.target.value)}
                      className="h-14 w-full rounded-sm border border-white/5 bg-white/5 pl-12 pr-4 text-base font-semibold outline-none focus:bg-white/10 transition-all font-mono"
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 rounded-sm bg-destructive/10 p-4 text-xs font-semibold text-destructive border border-destructive/20">
                    <AlertCircle className="size-4" />
                    {error}
                  </div>
                )}

                <Button 
                  size="lg" 
                  onClick={handleCalculate} 
                  disabled={isLoading || !weight || !height}
                  className="h-14 w-full rounded-sm text-sm font-bold tracking-widest shadow-lg shadow-primary/20"
                >
                  {isLoading ? <Loader2 className="size-5 animate-spin mr-2" /> : <ChevronRight className="size-5 mr-2" />}
                  {isLoading ? "Analyzing..." : "Calculate stats"}
                </Button>
              </div>
            </div>
          </div>

          {/* Result Section */}
          <div className="flex flex-col gap-6">
            {!result ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-sm border-2 border-dashed border-white/5 bg-white/5 p-12 text-center animate-in fade-in duration-700">
                <div className="size-16 rounded-sm bg-white/5 flex items-center justify-center mb-6">
                  <Activity className="size-8 text-white/10" />
                </div>
                <h3 className="text-base font-bold text-muted-foreground tracking-widest">Awaiting analysis</h3>
                <p className="mt-2 text-xs text-muted-foreground/60 max-w-[200px]">Input biometric data to generate an automated report.</p>
              </div>
            ) : (
              <div className="flex flex-1 flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="glass-card rounded-sm p-8 text-center space-y-6">
                  <BmiGauge bmi={result.bmi} />
                  <div className="space-y-1">
                    <p className="text-4xl font-bold text-foreground tracking-tighter">{result.bmi}</p>
                    <div className={cn("inline-flex items-center gap-1.5 rounded-sm px-3 py-1 text-[10px] font-bold", getCategory(result.bmi).bg, getCategory(result.bmi).text)}>
                      {result.category}
                    </div>
                  </div>
                  
                </div>

                <div className="glass-card rounded-sm p-8 relative overflow-hidden">
                  <div className="flex items-center gap-2 mb-4 text-primary">
                    <Sparkles className="size-4" />
                    <h3 className="text-xs font-bold tracking-widest">System insight</h3>
                  </div>
                  <p className="text-sm italic leading-relaxed text-foreground/90 py-1">
                    "{result.insight}"
                  </p>
                </div>

                <Button variant="ghost" onClick={handleReset} className="w-full text-[10px] font-bold tracking-widest text-muted-foreground hover:text-foreground">
                  <RotateCcw className="size-3.5 mr-2" />
                  Reset session
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
