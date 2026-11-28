import { Zap } from 'lucide-react'

export default function Header({ isDemoMode, savingsPercent, onToggleMode }) {
  return (
    <header className="border-b border-zinc-800/80 bg-zinc-950">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
        {/* Lado izquierdo: Título limpio y subtítulo */}
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-zinc-100">
            ABA DEVS
          </h1>
          <p className="text-xs text-zinc-400">Selective Amnesia Engine</p>
        </div>

        {/* Lado derecho: SOLO 2 elementos */}
        <div className="flex items-center gap-3">
          {/* 1. Switch discreto [Modo API / Modo Demo] */}
          <button
            type="button"
            role="switch"
            aria-checked={isDemoMode}
            onClick={onToggleMode}
            className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900 p-0.5 text-xs transition hover:border-zinc-700"
          >
            <span
              className={`rounded-full px-3 py-1 font-medium transition ${
                !isDemoMode ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-500'
              }`}
            >
              Modo API
            </span>
            <span
              className={`rounded-full px-3 py-1 font-medium transition ${
                isDemoMode ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-500'
              }`}
            >
              Modo Demo
            </span>
          </button>

          {/* 2. Tarjeta KPI principal */}
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-300">
            <Zap className="h-3.5 w-3.5 text-emerald-400" />
            <span>{savingsPercent}% Tokens Ahorrados</span>
          </div>
        </div>
      </div>
    </header>
  )
}
