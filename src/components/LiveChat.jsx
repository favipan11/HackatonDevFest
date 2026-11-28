import { useEffect, useRef, useState } from 'react'
import { Send, RotateCcw, Bot, Paperclip, X, FileText, Image as ImageIcon, Sparkles, TrendingDown, Clock } from 'lucide-react'

export default function LiveChat({ messages, isSending, onSendPrompt, onResetMemory }) {
  const [input, setInput] = useState('')
  const [attachedFile, setAttachedFile] = useState(null)
  const bottomRef = useRef(null)
  const fileInputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isSending])

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const isImage = file.type.startsWith('image/')
    const reader = new FileReader()

    reader.onload = () => {
      setAttachedFile({
        name: file.name,
        type: isImage ? file.type : 'text',
        size: file.size,
        content: reader.result,
        isImage,
      })
    }

    if (isImage) {
      reader.readAsDataURL(file)
    } else {
      reader.readAsText(file)
    }

    e.target.value = ''
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = input.trim()
    if ((!trimmed && !attachedFile) || isSending) return

    const messageText = trimmed || (attachedFile ? `Analiza este archivo: ${attachedFile.name}` : '')
    const filePayload = attachedFile ? {
      name: attachedFile.name,
      type: attachedFile.type,
      size: attachedFile.size,
      content: attachedFile.content
    } : null

    setInput('')
    setAttachedFile(null)
    onSendPrompt(messageText, filePayload)
  }

  return (
    <section className="flex h-[calc(100vh-140px)] min-h-[560px] flex-col rounded-2xl border border-zinc-800/80 bg-zinc-900/70 backdrop-blur-md shadow-2xl overflow-hidden transition-all duration-200">
      {/* Barra superior de control */}
      <div className="flex items-center justify-between border-b border-zinc-800/80 px-5 py-3.5 bg-zinc-950/60 backdrop-blur">
        <div className="flex items-center gap-2.5 text-xs text-zinc-300 font-medium">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Bot className="h-3.5 w-3.5" />
          </div>
          <span>Chat en Vivo con Gemini</span>
          <span className="flex items-center gap-1 text-[10px] text-zinc-500 font-mono">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Amnesia Activa
          </span>
        </div>

        {onResetMemory && (
          <button
            type="button"
            disabled={isSending}
            onClick={() => {
              setAttachedFile(null)
              onResetMemory()
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/90 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-all hover:border-rose-800/70 hover:text-rose-300 hover:bg-rose-950/40 hover:shadow-[0_0_12px_rgba(244,63,94,0.2)] disabled:opacity-50"
            title="Borra la memoria acumulada y reinicia la conversación limpia"
          >
            <RotateCcw className="h-3 w-3" />
            Nueva Conversación
          </button>
        )}
      </div>

      {/* Burbujas de chat */}
      <div className="flex-1 space-y-4 overflow-y-auto px-6 py-6 scrollbar-thin scrollbar-thumb-zinc-800">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center text-zinc-500 py-16">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-850/80 border border-zinc-800 text-zinc-400 mb-4 shadow-inner">
              <Sparkles className="h-6 w-6 text-emerald-400/80" />
            </div>
            <p className="text-sm font-semibold text-zinc-300">Conversación limpia iniciada</p>
            <p className="text-xs text-zinc-500 mt-1.5 max-w-sm leading-relaxed">
              Escribe cualquier mensaje largo o corto. Verás al instante el <strong className="text-white font-medium">conteo de tokens reales de Gemini</strong> y al lado el <strong className="text-emerald-400 font-medium">ahorro y porcentaje de bajada</strong> de Selective Amnesia.
            </p>
          </div>
        )}

        {messages.map((msg) => {
          const isUser = msg.role === 'user'
          const meta = typeof msg.meta === 'object' ? msg.meta : null

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} transition-all`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed ${
                  isUser
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-[0_4px_16px_rgba(16,185,129,0.2)]'
                    : 'border border-zinc-800/90 bg-zinc-950/90 text-zinc-200 shadow-lg backdrop-blur'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>

              {/* Métricas detalladas del turno */}
              {!isUser && meta && (
                <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  {/* Tokens reales de Gemini */}
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-zinc-300 shadow-sm">
                    <Sparkles className="h-3 w-3 text-cyan-400" />
                    <span>Gemini Real:</span>
                    <strong className="text-white font-bold">{meta.realGeminiTokens} tokens</strong>
                  </div>

                  {/* Tokens con porcentaje de bajada de nuestro sistema */}
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-950/40 px-2.5 py-1 text-emerald-300 font-semibold shadow-[0_0_12px_rgba(16,185,129,0.15)]">
                    <TrendingDown className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Ahorro Amnesia:</span>
                    <strong className="text-emerald-400">
                      {meta.tokensSaved} tokens (-{meta.savingPercentage}%)
                    </strong>
                  </div>

                  {/* Latencia */}
                  <div className="inline-flex items-center gap-1 text-[10px] text-zinc-500 px-1.5 py-0.5">
                    <Clock className="h-3 w-3" />
                    <span>{meta.latencyMs} ms</span>
                  </div>
                </div>
              )}
            </div>
          )
        })}

        {isSending && (
          <div className="flex items-start">
            <div className="rounded-2xl border border-zinc-800/90 bg-zinc-950/90 px-5 py-3.5 text-sm text-zinc-400 shadow-md flex items-center gap-2.5">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span>
              Consultando a Gemini y calculando bajada de tokens...
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input de chat y adjuntar archivos */}
      <form onSubmit={handleSubmit} className="border-t border-zinc-800/80 p-4 bg-zinc-950/70 backdrop-blur">
        {attachedFile && (
          <div className="mb-2.5 inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-950/50 px-3 py-1.5 text-xs text-emerald-200 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
            {attachedFile.isImage ? (
              <ImageIcon className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <FileText className="h-3.5 w-3.5 text-emerald-400" />
            )}
            <span className="max-w-[220px] truncate font-medium">{attachedFile.name}</span>
            <span className="text-[10px] text-zinc-400 font-mono">
              ({(attachedFile.size / 1024).toFixed(1)} KB)
            </span>
            <button
              type="button"
              onClick={() => setAttachedFile(null)}
              className="ml-1 rounded p-0.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950/90 px-3.5 py-2.5 focus-within:border-emerald-500/50 focus-within:shadow-[0_0_15px_rgba(16,185,129,0.15)] transition-all">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept=".txt,.md,.json,.csv,.py,.js,.html,.css,.sql,.pdf,image/*"
          />

          <button
            type="button"
            disabled={isSending}
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg p-2 text-zinc-400 transition-all hover:bg-zinc-800 hover:text-emerald-400 hover:shadow-[0_0_10px_rgba(16,185,129,0.2)] disabled:opacity-30"
            title="Adjuntar archivo (código, texto, documentos, imágenes)"
          >
            <Paperclip className="h-4 w-4" />
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={attachedFile ? `Pregunta sobre ${attachedFile.name}...` : "Escribe tu mensaje para Gemini..."}
            disabled={isSending}
            className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none disabled:opacity-50 font-normal"
          />

          <button
            type="submit"
            disabled={(!input.trim() && !attachedFile) || isSending}
            className="inline-flex items-center justify-center rounded-lg bg-emerald-500 p-2.5 text-zinc-950 font-semibold transition-all hover:bg-emerald-400 hover:shadow-[0_0_15px_rgba(16,185,129,0.4)] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </section>
  )
}
