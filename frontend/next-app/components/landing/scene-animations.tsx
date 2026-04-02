"use client"

import React from "react"
import { cn } from "@/lib/utils"

export const GridBackground = () => (
  <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
    <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.07]">
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
    </div>
    <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
  </div>
)

/**
 * Scroll-Driven Interactive Background
 */
export const ScrollTerminal = () => {
  const [scrollPos, setScrollPos] = React.useState(0)

  React.useEffect(() => {
    const handleScroll = () => {
      // Use requestAnimationFrame for smooth performance
      window.requestAnimationFrame(() => {
        setScrollPos(window.scrollY)
      })
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const offset = scrollPos * 0.2

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {/* Background Dots that follow scroll in reverse */}
      <svg width="100%" height="100%" className="absolute inset-0 opacity-[0.4] dark:opacity-[0.8]">
        <defs>
          <radialGradient id="scrollDotGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>
        {[...Array(30)].map((_, i) => (
          <circle
            key={i}
            cx={`${(i * 13) % 100}%`}
            cy={`${((i * 17) % 100) + offset * (i % 2 === 0 ? 0.05 : -0.05)}%`}
            r={2 + (i % 3)}
            fill="url(#scrollDotGrad)"
            className="text-primary/20 transition-transform duration-700 ease-out"
          />
        ))}
      </svg>

      {/* Grid lines that shift with scroll */}
      <div 
        className="absolute inset-0 opacity-[0.08] dark:opacity-[0.15]"
        style={{ transform: `translateY(${offset * -0.1}px)` }}
      >
        <svg width="100%" height="100%" viewBox="0 0 1000 1000" preserveAspectRatio="none">
          {[...Array(20)].map((_, i) => (
            <line
              key={i}
              x1="0"
              y1={i * 50}
              x2="1000"
              y2={i * 50}
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="4 12"
            />
          ))}
          {[...Array(20)].map((_, i) => (
            <line
              key={`v-${i}`}
              x1={i * 50}
              y1="0"
              x2={i * 100}
              y2="1000"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="4 12"
            />
          ))}
        </svg>
      </div>

      {/* Vertical glowing "data streams" */}
      <svg width="100%" height="100%" className="absolute inset-0 opacity-[0.1] dark:opacity-[0.2]">
        {[...Array(6)].map((_, i) => (
          <line
            key={`stream-${i}`}
            x1={`${(i + 1) * 15}%`}
            y1="-20%"
            x2={`${(i + 1) * 15}%`}
            y2="120%"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="100 1000"
            style={{ 
              strokeDashoffset: (offset * (1 + i * 0.2)) % 1100,
              filter: "blur(2px)"
            }}
          />
        ))}
      </svg>
    </div>
  )
}

export const FloatingShapes = () => (

  <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
    {/* Large orbital ring */}
    <div className="absolute top-[10%] left-[10%] size-[600px] border border-foreground/[0.03] rounded-full animate-float-slow opacity-20" />
    <div className="absolute bottom-[10%] right-[10%] size-[500px] border border-foreground/[0.03] rounded-full animate-float-slow transition-delay-1000 opacity-20" />
    
    {/* Floating Blobs */}
    <div className="absolute top-[20%] right-[15%] size-64 bg-primary/5 blur-[100px] rounded-full animate-pulse-glow" />
    <div className="absolute bottom-[20%] left-[15%] size-80 bg-primary/5 blur-[120px] rounded-full animate-pulse-glow delay-700" />

    {/* Small animated geometric elements */}
    <div className="absolute top-[40%] left-[5%] animate-float-slow opacity-20 hidden lg:block">
      <svg width="100" height="100" viewBox="0 0 100 100" className="text-foreground">
        <rect x="10" y="10" width="80" height="80" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 4" />
      </svg>
    </div>

    <div className="absolute bottom-[30%] right-[5%] animate-float-slow delay-500 opacity-20 hidden lg:block">
      <svg width="120" height="120" viewBox="0 0 120 120" className="text-foreground">
        <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 6" />
      </svg>
    </div>
  </div>
)

export const FlowingDots = () => (
  <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.6] dark:opacity-[1]">
    <svg width="100%" height="100%" className="absolute inset-0">
      <defs>
        <radialGradient id="dotGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {[...Array(40)].map((_, i) => (
        <circle
          key={i}
          r={Math.random() * 3 + 1.5}
          fill="url(#dotGradient)"
          className="text-primary/40"
          filter="url(#glow)"
        >
          <animate
            attributeName="cx"
            values={`${Math.random() * 100}%;${Math.random() * 100}%;${Math.random() * 100}%`}
            dur={`${Math.random() * 20 + 20}s`}
            repeatCount="indefinite"
          />
          <animate
            attributeName="cy"
            values={`${Math.random() * 100}%;${Math.random() * 100}%;${Math.random() * 100}%`}
            dur={`${Math.random() * 20 + 20}s`}
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="0;0.9;0"
            dur={`${Math.random() * 4 + 4}s`}
            repeatCount="indefinite"
          />
        </circle>
      ))}
    </svg>
  </div>
)

export const FlowingLines = () => (
  <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden opacity-[0.1] dark:opacity-[0.2]">
    <svg width="100%" height="100%" viewBox="0 0 1000 1000" preserveAspectRatio="none">
      <defs>
        <filter id="lineGlow">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* Vertical Lines */}
      {[...Array(10)].map((_, i) => (
        <line
          key={`v-${i}`}
          x1={i * 100}
          y1="0"
          x2={i * 100}
          y2="1000"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="20 180"
          filter="url(#lineGlow)"
        >
          <animate
            attributeName="stroke-dashoffset"
            from="200"
            to="0"
            dur={`${i * 1.5 + 4}s`}
            repeatCount="indefinite"
          />
        </line>
      ))}
      {/* Horizontal Lines */}
      {[...Array(10)].map((_, i) => (
        <line
          key={`h-${i}`}
          x1="0"
          y1={i * 100}
          x2="1000"
          y2={i * 100}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="30 200"
          filter="url(#lineGlow)"
        >
          <animate
            attributeName="stroke-dashoffset"
            from="230"
            to="0"
            dur={`${i * 1.8 + 5}s`}
            repeatCount="indefinite"
          />
        </line>
      ))}
    </svg>
  </div>
)



export const AnimatedLine = ({ className }: { className?: string }) => (


  <svg 
    viewBox="0 0 100 1" 
    className={cn("w-full h-px opacity-20", className)} 
    preserveAspectRatio="none"
  >
    <line 
      x1="0" y1="0.5" x2="100" y2="0.5" 
      stroke="currentColor" 
      strokeWidth="1" 
      strokeDasharray="10 190"
    >
      <animate 
        attributeName="stroke-dashoffset" 
        from="200" 
        to="0" 
        dur="3s" 
        repeatCount="indefinite" 
      />
    </line>
  </svg>
)
