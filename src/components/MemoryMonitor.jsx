import { Brain, Trash2 } from 'lucide-react'

export default function MemoryMonitor({ retainedMemories, forgottenMemories }) {
  return (
    <aside className="flex h-[calc(100vh-120px)] min-h-[540px] flex-col gap-5">
      {/* Tarjeta 1: Memoria Retenida (Lo importante) */}
      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Brain className="h-4 w-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-zinc-100">
            Memoria Retenida{' '}
            <span className="font-normal text-zinc-500">(Lo importante)</span>
          </h2>
        </div>

        <ul className="flex-1 space-y-2.5 overflow-y-auto pr-1">
          {retainedMemories.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-zinc-800 bg-zinc-950/90 px-4 py-3 text-sm text-zinc-200"
            >
              {item.text}
            </li>
          ))}
        </ul>
      </section>

      {/* Tarjeta 2: Olvido Seleccionado (Lo eliminado) */}
      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Trash2 className="h-4 w-4 text-zinc-500" />
          <h2 className="text-sm font-semibold text-zinc-200">
            Olvido Seleccionado{' '}
            <span className="font-normal text-zinc-500">(Lo eliminado)</span>
          </h2>
        </div>

        <ul className="flex-1 space-y-2.5 overflow-y-auto pr-1">
          {forgottenMemories.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-zinc-800/60 bg-zinc-950/50 px-4 py-3 text-sm text-zinc-500 line-through decoration-zinc-600"
            >
              {item.text}
            </li>
          ))}
        </ul>
      </section>
    </aside>
  )
}
