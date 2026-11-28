import { Brain, Trash2, ShieldCheck, Check } from 'lucide-react'

export default function MemoryMonitor({ retainedMemories, forgottenMemories }) {
  return (
    <aside className="flex h-[calc(100vh-140px)] min-h-[560px] flex-col gap-5">
      {/* Tarjeta 1: Memoria Retenida (Hechos Clave) */}
      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/70 backdrop-blur-md p-5 shadow-2xl transition-all duration-200">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
              <Brain className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100 flex items-center gap-1.5">
                Memoria Retenida
                <span className="text-[10px] font-normal text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
                  LTM
                </span>
              </h2>
              <p className="text-[11px] text-zinc-400">Hechos persistentes estructurados</p>
            </div>
          </div>
          <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-800/40 text-emerald-300">
            {retainedMemories.length} hechos
          </span>
        </div>

        <ul className="flex-1 space-y-2.5 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-zinc-800">
          {retainedMemories.length === 0 ? (
            <li className="flex h-36 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800/80 bg-zinc-950/40 text-center text-xs text-zinc-500 px-4">
              <ShieldCheck className="h-6 w-6 text-zinc-600 mb-2" />
              <span>Aún no hay hechos en memoria.</span>
              <span className="text-[10px] text-zinc-600 mt-0.5">Menciona tu nombre, proyecto o presupuesto en el chat.</span>
            </li>
          ) : (
            retainedMemories.map((item) => (
              <li
                key={item.id}
                className="group rounded-xl border border-emerald-500/20 bg-zinc-950/80 p-3.5 text-sm text-zinc-200 shadow-sm transition-all hover:border-emerald-500/40 hover:shadow-[0_0_15px_rgba(16,185,129,0.15)] flex items-start gap-2.5"
              >
                <div className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                  <Check className="h-2.5 w-2.5" />
                </div>
                <span className="flex-1 text-xs leading-relaxed font-medium text-emerald-100/90">{item.text}</span>
              </li>
            ))
          )}
        </ul>
      </section>

      {/* Tarjeta 2: Olvido Seleccionado (Ruido Purgado) */}
      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/50 backdrop-blur-md p-5 shadow-2xl transition-all duration-200">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-800/70 border border-zinc-700/60 text-zinc-400">
              <Trash2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-200 flex items-center gap-1.5">
                Olvido Seleccionado
                <span className="text-[10px] font-normal text-zinc-400 bg-zinc-800 px-1.5 py-0.2 rounded border border-zinc-700/50">
                  GC Purgado
                </span>
              </h2>
              <p className="text-[11px] text-zinc-500">Ruido y saludos descartados</p>
            </div>
          </div>
          <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-zinc-850 border border-zinc-750 text-zinc-400">
            {forgottenMemories.length} purgados
          </span>
        </div>

        <ul className="flex-1 space-y-2 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-zinc-800">
          {forgottenMemories.length === 0 ? (
            <li className="flex h-36 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800/80 bg-zinc-950/30 text-center text-xs text-zinc-500 px-4">
              <span>Sin ruido descartado todavía.</span>
              <span className="text-[10px] text-zinc-600 mt-0.5">Saludos redundantes y charla trivial serán podados.</span>
            </li>
          ) : (
            forgottenMemories.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-zinc-800/60 bg-zinc-950/40 px-3.5 py-2.5 text-xs text-zinc-500 line-through decoration-zinc-600 truncate transition-colors hover:bg-zinc-950/60"
                title={item.text}
              >
                {item.text}
              </li>
            ))
          )}
        </ul>
      </section>
    </aside>
  )
}
