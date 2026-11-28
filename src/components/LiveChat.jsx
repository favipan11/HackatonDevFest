import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import { NOISY_DEMO_MESSAGE, SHORT_DEMO_MESSAGE } from '../data/mockMemoryData'

export default function LiveChat({ messages, isSending, onSendPrompt }) {
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isSending])

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed || isSending) return
    setInput('')
    onSendPrompt(trimmed)
  }

  return (
    <section className="flex h-[calc(100vh-120px)] min-h-[540px] flex-col rounded-2xl border border-zinc-800/80 bg-zinc-900/60">
      {/* Parte superior: 2 botones de acción rápida para la demo */}
      <div className="flex flex-wrap items-center gap-2.5 border-b border-zinc-800/80 px-5 py-3.5">
        <button
          type="button"
          disabled={isSending}
          onClick={() => onSendPrompt(SHORT_DEMO_MESSAGE)}
          className="rounded-lg border border-zinc-700/80 bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-800 disabled:opacity-50"
        >
          Simular Mensaje Corto
        </button>

        <button
          type="button"
          disabled={isSending}
          onClick={() => onSendPrompt(NOISY_DEMO_MESSAGE)}
          className="rounded-lg border border-zinc-700/80 bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-800 disabled:opacity-50"
        >
          Simular Conversación Ruidosa (Test GC)
        </button>
      </div>

      {/* Burbujas de chat amplias y legibles */}
      <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
        {messages.map((msg) => {
          const isUser = msg.role === 'user'
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed ${
                  isUser
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'border border-zinc-800/90 bg-zinc-950/90 text-zinc-200'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
              {!isUser && msg.meta && (
                <span className="mt-1.5 px-1 font-mono text-[11px] text-zinc-500">
                  {msg.meta}
                </span>
              )}
            </div>
          )
        })}

        {isSending && (
          <div className="flex items-start">
            <div className="rounded-2xl border border-zinc-800/90 bg-zinc-950/90 px-5 py-3.5 text-sm text-zinc-400">
              Procesando con Gemini...
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input minimalista */}
      <form onSubmit={handleSubmit} className="border-t border-zinc-800/80 p-4">
        <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 focus-within:border-zinc-600">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escribe un mensaje para el agente..."
            disabled={isSending}
            className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || isSending}
            className="inline-flex items-center justify-center rounded-lg bg-zinc-100 p-2 text-zinc-950 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </section>
  )
}
