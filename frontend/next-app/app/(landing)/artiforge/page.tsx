import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ArtiforgeUI() {
  return (
    <main className="min-h-screen bg-[#050905] relative overflow-hidden flex items-center justify-center font-sans">
      {/* Background Glows and Grid */}
      <div 
        className="absolute inset-0 z-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(16, 185, 129, 0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(16, 185, 129, 0.1) 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }}
      />
      <div className="absolute top-[-20%] left-[20%] w-[800px] h-[800px] bg-emerald-500/10 blur-[150px] rounded-full pointer-events-none z-0" />

      <div className="max-w-[1400px] w-full mx-auto px-6 py-20 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-8 items-center">
        
        {/* Left Column: Hero Copy */}
        <div className="max-w-xl">
          <p className="text-emerald-500 font-bold text-xs tracking-[0.2em] mb-6 uppercase">
            MCP Context Server
          </p>
          <h1 className="text-5xl md:text-6xl lg:text-[72px] font-bold leading-[1.05] tracking-tight mb-8">
            <span className="text-white">Give your AI the full picture.</span>
            <br />
            <span className="text-emerald-500 mt-2 block">Every prompt. Every developer.</span>
          </h1>
          
          <p className="text-[#889988] text-lg leading-relaxed mb-10 max-w-md">
            Artiforge is an MCP server that connects your existing AI tools to your 
            entire codebase context automatically. No manual context feeding. No 
            more "explain our architecture again."
          </p>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="mt-1.5 size-2 rounded-full bg-emerald-500 shrink-0 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <div>
                <h3 className="text-white font-bold text-lg mb-1">Project Knowledge Base</h3>
                <p className="text-[#667766] text-sm leading-relaxed max-w-xs">
                  Automatically syncs your core docs and architecture rules immediately into context.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Assistant UI Mockup */}
        <div className="relative">
          {/* Card glow */}
          <div className="absolute -inset-1 bg-emerald-500/20 blur-xl rounded-[2rem] z-0" />
          
          {/* Mockup Card */}
          <div className="relative z-10 rounded-[1.5rem] border border-[#1A261A] bg-[#0A0F0A] shadow-2xl p-6 md:p-8">
            
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="relative size-7 flex items-center justify-center rounded-full bg-[#111A11] border border-emerald-900/50">
                  <div className="size-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                </div>
                <div>
                  <h3 className="text-white text-sm font-bold tracking-tight">Artiforge Assistant</h3>
                  <p className="text-emerald-500 text-[11px] font-medium tracking-tight mt-0.5">Context loaded - 5,160 tokens</p>
                </div>
              </div>
              <span className="text-[#445544] text-xs font-bold font-mono">GPT-4o</span>
            </div>

            {/* Context Pills */}
            <div className="flex flex-wrap gap-2 mb-8">
              {['Architecture', 'Code Rules', 'File Map', 'Dependencies'].map((tag) => (
                <div key={tag} className="flex items-center gap-2 rounded-full border border-emerald-900/40 bg-[#0F180F] px-3 py-1.5">
                  <div className="size-1.5 rounded-full bg-emerald-500" />
                  <span className="text-emerald-500 text-[11px] font-semibold tracking-wide">{tag}</span>
                </div>
              ))}
            </div>

            {/* Chat Area */}
            <div className="space-y-6">
              {/* User Bubble */}
              <div className="flex justify-end">
                <div className="bg-[#112011] border border-[#1A2E1A] rounded-2xl rounded-tr-sm px-5 py-4 max-w-[85%] text-[#E0EBE0] text-sm leading-relaxed shadow-sm">
                  Add OAuth login with GitHub. Follow our existing auth patterns.
                </div>
              </div>

              {/* Assistant Bubble */}
              <div className="flex items-start gap-4">
                 <div className="relative size-6 shrink-0 mt-1 flex items-center justify-center rounded-full bg-[#0F180F] border border-[#1A261A]">
                   <div className="size-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.5)]" />
                 </div>
                 
                 <div className="flex-1 space-y-4">
                   <p className="text-[#A0B0A0] text-sm leading-relaxed">
                     Based on your <span className="text-emerald-400 font-semibold">Architecture</span> docs and <span className="text-emerald-400 font-mono text-[13px] bg-emerald-950/30 px-1.5 py-0.5 rounded">auth/middleware.ts</span>, I'll follow the existing
                     <span className="text-emerald-400 font-mono text-[13px] bg-emerald-950/30 px-1.5 py-0.5 rounded ml-1">withAuth.chain()</span> pattern.
                   </p>

                   {/* Code Block */}
                   <div className="rounded-xl border border-[#1A261A] bg-[#050805] overflow-hidden shadow-inner">
                     <div className="px-4 py-2 border-b border-[#1A261A] bg-[#0A0F0A]">
                       <span className="text-[#667766] text-[10px] font-mono tracking-widest uppercase">// auth/providers/github.ts</span>
                     </div>
                     <div className="p-4 overflow-x-auto text-[13px] font-mono leading-[1.6]">
                       <div className="text-[#C070C0]"><span className="text-[#5599DD]">export const</span> <span className="text-[#DDEEAA]">githubProvider</span> <span className="text-[#AABBCC]">=</span> <span className="text-[#DDDD88]">withAuth</span>.<span className="text-[#66AADD]">chain</span>()</div>
                       <div className="pl-4 text-[#AABBCC]">.<span className="text-[#66AADD]">provider</span>(<span className="text-[#88CC77]">'github'</span>, {'{'}</div>
                       <div className="pl-8 text-[#99C0E0]">clientId<span className="text-[#AABBCC]">: env.</span>GITHUB_ID<span className="text-[#AABBCC]">,</span></div>
                       <div className="pl-8 text-[#99C0E0]">scope<span className="text-[#AABBCC]">: [</span><span className="text-[#88CC77]">'read:user'</span><span className="text-[#AABBCC]">, </span><span className="text-[#88CC77]">'user:email'</span><span className="text-[#AABBCC]">]</span></div>
                       <div className="pl-4 text-[#AABBCC]">{'}'})</div>
                       <div className="pl-4 text-[#AABBCC]">.<span className="text-[#66AADD]">validate</span>(RoleGuard.<span className="text-[#DDEEAA]">schema</span>);</div>
                     </div>
                   </div>

                   {/* Footer Status */}
                   <div className="flex items-center justify-between pt-2">
                     <span className="text-[#556655] text-[11px] font-medium">
                       0 rule violations · matches conventions
                     </span>
                     <div className="flex items-center gap-1.5 text-emerald-500 text-[11px] font-bold tracking-wide">
                        <Check className="size-3" strokeWidth={3} />
                        Context-aware
                     </div>
                   </div>
                 </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}
