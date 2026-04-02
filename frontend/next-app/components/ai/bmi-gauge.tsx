"use client"

export const CATEGORIES = [
  { label: "Underweight", min: 0,    max: 18.5,    color: "#38bdf8" },
  { label: "Normal",      min: 18.5, max: 25,      color: "#34d399" },
  { label: "Overweight",  min: 25,   max: 30,      color: "#fbbf24" },
  { label: "Obese",       min: 30,   max: Infinity, color: "#f87171" },
]

const BMI_MIN = 12
const BMI_MAX = 42

function toPercent(bmi: number) {
  return Math.max(0, Math.min(1, (bmi - BMI_MIN) / (BMI_MAX - BMI_MIN)))
}

export function BmiGauge({ bmi }: { bmi: number }) {
  const p = toPercent(bmi)
  const W = 100
  const H = 36
  const trackY = 22
  const trackH = 4
  const markerX = p * W

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full overflow-visible"
      role="img"
      aria-label={`BMI gauge: ${bmi}`}
    >
      {/* Background track */}
      <rect
        x={0} y={trackY}
        width={W} height={trackH}
        rx={trackH / 2}
        fill="currentColor"
        className="text-muted-foreground/15"
      />

      {/* Colored segments */}
      {CATEGORIES.map((c, i) => {
        const x1 = toPercent(c.min) * W
        const x2 = toPercent(Math.min(c.max === Infinity ? BMI_MAX : c.max, BMI_MAX)) * W
        return (
          <rect
            key={i}
            x={x1} y={trackY}
            width={Math.max(0, x2 - x1)} height={trackH}
            fill={c.color}
            fillOpacity={0.35}
            rx={i === 0 || i === CATEGORIES.length - 1 ? trackH / 2 : 0}
          />
        )
      })}

      {/* Dividers */}
      {[18.5, 25, 30].map((val) => (
        <rect
          key={val}
          x={toPercent(val) * W - 0.5} y={trackY}
          width={1} height={trackH}
          fill="white"
          fillOpacity={0.5}
        />
      ))}

      {/* Marker */}
      <g style={{ transform: `translateX(${markerX}px)`, transition: "transform 0.8s cubic-bezier(0.4,0,0.2,1)" }}>
        <path
          d="M 0 18 L -3 12 L 3 12 Z"
          fill="currentColor"
          className="text-foreground"
        />
        <circle
          r={3}
          cy={trackY + trackH / 2}
          className="fill-background stroke-foreground stroke-[1.5]"
        />
      </g>

      {/* Min/Max labels */}
      <text x={0}  y={trackY - 6} fontSize="6" fill="currentColor" className="text-muted-foreground/40" textAnchor="start">{BMI_MIN}</text>
      <text x={W}  y={trackY - 6} fontSize="6" fill="currentColor" className="text-muted-foreground/40" textAnchor="end">{BMI_MAX}</text>
    </svg>
  )
}