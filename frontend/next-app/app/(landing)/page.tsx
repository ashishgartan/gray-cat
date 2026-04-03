import Link from "next/link"
import {
  Bot,
  Activity,
  Mail,
  Cat,
  ArrowRight,
  Shield,
  Zap,
  Globe,
  Sparkles,
  Star,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollTerminal, FloatingShapes, AnimatedLine, GridBackground, FlowingDots, FlowingLines } from "@/components/landing/scene-animations"

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background tracking-tight overflow-x-hidden relative">
      
      {/* ── Scroll-Driven Background Layer ── */}
      <GridBackground />
      <ScrollTerminal />
      <FlowingDots />
      <FlowingLines />
      <FloatingShapes />




      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 dark:border-border/30 bg-background/70 backdrop-blur-xl px-6 py-0">
        <div className="max-w-6xl mx-auto h-16 flex items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/25 blur-lg rounded-xl scale-150 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative size-8 bg-primary/10 border border-primary/20 flex items-center justify-center rounded-lg shadow-[0_0_15px_rgba(16,185,129,0.15)] group-hover:scale-110 transition-transform duration-300">
                <Cat className="size-4.5 text-primary drop-shadow-[0_0_2px_rgba(16,185,129,0.8)]" />
              </div>
            </div>
            <span className="text-sm font-bold tracking-tight text-foreground">Blue Gray Cat</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {["Intelligence", "Wellness", "Studio"].map((label, i) => (
              <Link
                key={label}
                href={`#${label.toLowerCase()}`}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 transition-all"
              >
                {label}
              </Link>
            ))}
          </div>

          <Link href="/login">
            <Button size="sm" className="h-9 px-5 rounded-lg text-xs font-bold shadow-md hover:shadow-lg transition-all">
              Get started
              <ArrowRight className="size-3.5 ml-1.5" />
            </Button>
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative pt-40 pb-24 px-6">
        <div className="max-w-6xl mx-auto relative z-10">
          {/* Badge */}
          <div className="flex justify-center mb-10 animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/80 backdrop-blur-md px-4 py-2 text-[11px] font-semibold text-muted-foreground shadow-sm">
              <span className="size-1.5 rounded-full bg-primary animate-pulse" />
              AI-powered wellness & communication platform
              <Sparkles className="size-3 text-primary/60 ml-1" />
            </div>
          </div>

          <div className="text-center space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-150">
            <div className="relative inline-block">
               <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight text-foreground leading-[0.92] relative z-10 hover:scale-[1.01] transition-transform duration-500 cursor-default">
                Smarter than your<br />
                <span className="text-muted-foreground/30">average assistant</span>
              </h1>
              <div className="absolute -inset-x-20 -inset-y-10 bg-primary/5 blur-[80px] rounded-full -z-10 animate-pulse-glow" />
            </div>


            <p className="text-base md:text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed font-medium">
              Precision AI for health tracking, professional outreach, and
              real-time intelligence — in one clean interface.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Link href="/ai">
                <Button size="lg" className="h-12 px-8 rounded-xl text-sm font-bold shadow-xl hover:shadow-primary/30 hover:-translate-y-1 group transition-all duration-300">
                  Start for free
                  <ArrowRight className="size-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                </Button>
              </Link>
              <Link href="#features">
                <Button size="lg" variant="outline" className="h-12 px-8 rounded-xl text-sm font-semibold border-border/60 bg-card/50 hover:bg-card hover:-translate-y-1 transition-all duration-300 backdrop-blur-sm">
                  Explore modules
                </Button>
              </Link>
            </div>

            {/* Social proof */}
            <div className="flex items-center justify-center gap-1.5 pt-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="size-3.5 fill-primary/40 text-primary/40" />
              ))}
              <span className="text-xs text-muted-foreground/50 font-medium ml-2">Built for precision thinkers</span>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-6">
        <AnimatedLine className="text-foreground/20" />
      </div>

      {/* ── Features Grid ── */}
      <section id="features" className="py-24 px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary/60">Capabilities</p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">Everything you need</h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">Three integrated modules designed to work seamlessly together.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                href: "/ai",
                icon: Bot,
                label: "AI Assistant",
                tag: "Intelligence",
                desc: "Complex reasoning, creative tasks, and system-wide automation with a conversational interface.",
                cta: "Launch assistant",
              },
              {
                href: "/ai",
                icon: Activity,
                label: "Wellness Analytics",
                tag: "Health",
                desc: "Track biometrics with precision. Get personalized insights and automated health reports.",
                cta: "Ask in chat",
              },
              {
                href: "/email",
                icon: Mail,
                label: "Communication Studio",
                tag: "Email",
                desc: "Draft, refine, and dispatch professional emails. Master your tone and perfect your narrative.",
                cta: "Open studio",
              },
            ].map((feat) => (
              <Link
                key={feat.label}
                href={feat.href}
                className="group relative rounded-2xl border border-border/50 dark:border-border/30 bg-card/60 dark:bg-card/40 p-7 backdrop-blur-xl hover:bg-card hover:border-border/80 hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 overflow-hidden"
              >
                <div className="absolute top-0 right-0 size-36 bg-primary/5 dark:bg-primary/10 blur-3xl group-hover:bg-primary/20 transition-colors rounded-full -mr-10 -mt-10" />

                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-5">
                    <div className="size-11 rounded-xl bg-primary/10 dark:bg-primary/20 flex items-center justify-center border border-primary/20 group-hover:scale-110 group-hover:bg-primary/25 transition-all duration-300">
                      <feat.icon className="size-5 text-foreground" />
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/40 border border-border/40 px-2 py-1 rounded-full">{feat.tag}</span>
                  </div>

                  <h3 className="text-base font-bold text-foreground mb-2">{feat.label}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-6">{feat.desc}</p>

                  <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground/60 group-hover:text-foreground opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300">
                    {feat.cta}
                    <ArrowRight className="size-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trust Section ── */}
      <section className="py-20 px-6 border-y border-border/40 dark:border-border/20 relative z-10 bg-card/20 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-4">Engineered for privacy</h2>
          <p className="text-sm text-muted-foreground mb-14 max-w-sm mx-auto">Zero-database architecture. Your data never touches a server at rest.</p>

          <div className="grid sm:grid-cols-3 gap-8">
            {[
              { icon: Shield, label: "End-to-end",    desc: "All sessions are encrypted in transit" },
              { icon: Zap,    label: "Instant sync",   desc: "Real-time responses, zero latency cache" },
              { icon: Globe,  label: "Distributed",    desc: "Resilient infrastructure across regions"  },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-4 group">
                <div className="size-14 rounded-2xl border border-border/50 flex items-center justify-center bg-card/60 shadow-sm group-hover:scale-110 group-hover:bg-card transition-all duration-300">
                  <item.icon className="size-5 text-muted-foreground/80 group-hover:text-foreground" />
                </div>
                <div>
                  <p className="text-sm font-bold group-hover:text-primary transition-colors">{item.label}</p>
                  <p className="text-[11px] text-muted-foreground/60 mt-1">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-20 px-6 relative z-10">
        <div className="max-w-2xl mx-auto text-center space-y-8">
          <div className="relative rounded-3xl border border-border/50 bg-card/80 backdrop-blur-2xl p-12 overflow-hidden shadow-2xl">
            <div className="absolute inset-0 bg-primary/[0.02] dark:bg-primary/[0.04]" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 size-64 bg-primary/10 blur-[90px] rounded-full" />
            <div className="relative z-10 space-y-6">
              <div className="size-14 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(16,185,129,0.2)] floating">
                <Cat className="size-7 drop-shadow-sm" />
              </div>
              <h2 className="text-3xl font-bold tracking-tight">Ready to begin?</h2>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">Join and unlock the full suite of AI-powered tools — free, instant, private.</p>
              <Link href="/login">
                <Button size="lg" className="h-12 px-10 rounded-xl text-sm font-bold hover:-translate-y-1 transition-all duration-300 shadow-[0_0_20px_rgba(16,185,129,0.3)] mt-2 bg-primary text-primary-foreground hover:bg-primary/90">
                  Initialize system
                  <ArrowRight className="size-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="mt-auto border-t border-border/40 dark:border-border/20 px-6 py-10 bg-background/50 backdrop-blur-md relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="size-7 bg-primary/10 border border-primary/20 flex items-center justify-center rounded-lg shadow-sm group-hover:scale-110 transition-transform">
              <Cat className="size-4 text-primary" />
            </div>
            <span className="text-sm font-bold tracking-tight">Blue Gray Cat</span>
          </Link>

          <div className="flex gap-8">
            {["Terms", "Privacy", "GitHub"].map((l) => (
              <Link key={l} href="#" className="text-[11px] font-semibold text-muted-foreground hover:text-foreground transition-colors">{l}</Link>
            ))}
          </div>

          <p className="text-[10px] font-medium text-muted-foreground/40">© 2026 Blue Gray Cat. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
