import { Zap, Sparkles } from 'lucide-react'

export default function Header({ savingsPercent }) {
  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
        {/* Lado izquierdo: Título con gradiente refinado y badge */}
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-100 flex items-center gap-2.5">
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              ABA DEVS
            </span>
            <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/25 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
              Selective Amnesia Engine
            </span>
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Agent Memory Architecture · 3-Tier Optimization & Dynamic Token Pruning
          </p>
        </div>

        {/* Lado derecho: Badges con glow effect */}
        <div className="flex items-center gap-3">
          {/* Indicador de conexión real */}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/80 backdrop-blur px-3 py-1.5 text-xs font-medium text-zinc-300 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />
            <span>Google Gemini AI Live</span>
          </div>

          {/* Tarjeta KPI principal con Glow Effect esmeralda */}
          <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/40 backdrop-blur px-4 py-2 text-xs font-bold text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.25)] transition-all hover:shadow-[0_0_25px_rgba(16,185,129,0.35)]">
            <Zap className="h-4 w-4 text-emerald-400 fill-emerald-400/20" />
            <span>{savingsPercent}% Tokens Ahorrados</span>
          </div>
        </div>
      </div>
    </header>
  )
}
