import { useEffect, useState } from 'react'
import Header from './components/Header'
import LiveChat from './components/LiveChat'
import MemoryMonitor from './components/MemoryMonitor'
import TokenComparisonTable from './components/TokenComparisonTable'
import { initialDashboardState } from './data/mockMemoryData'
import { fetchMemoryStatus, sendChatPrompt, resetMemory } from './services/apiService'

export default function App() {
  const [state, setState] = useState({
    ...initialDashboardState,
    tokensOptimized: 0,
    latestLatencyMs: 0,
    latestTurn: null,
  })
  const [isSending, setIsSending] = useState(false)

  // Carga inicial del estado real del servidor
  useEffect(() => {
    fetchMemoryStatus()
      .then((snapshot) => {
        setState((prev) => ({
          ...prev,
          savingsPercent: snapshot.savingsPercent ?? prev.savingsPercent,
          tokensBefore: snapshot.tokensBefore ?? prev.tokensBefore,
          tokensEliminated: snapshot.tokensEliminated ?? prev.tokensEliminated,
          tokensOptimized: snapshot.tokensOptimized ?? prev.tokensOptimized,
          retainedMemories: snapshot.retainedMemories ?? [],
          forgottenMemories: snapshot.forgottenMemories ?? [],
        }))
      })
      .catch(() => {
        // Servidor desconectado
      })
  }, [])

  const handleSendPrompt = async (prompt, file = null) => {
    setIsSending(true)
    try {
      const res = await sendChatPrompt(prompt, false, file)
      const userContent = file ? `${prompt}\n📎 [Archivo adjunto: ${file.name}]` : prompt
      
      const turnData = {
        realGeminiTokens: res.realGeminiTokens,
        tokensOriginales: res.tokensOriginales,
        tokensFiltrados: res.tokensFiltrados,
        tokensSaved: res.tokensSaved,
        savingPercentage: res.savingPercentage,
        latencyMs: res.latencyMs
      }

      setState((prev) => ({
        ...prev,
        savingsPercent: res.memorySnapshot?.savingsPercent ?? res.savingPercentage ?? prev.savingsPercent,
        tokensBefore: res.memorySnapshot?.tokensBefore ?? (prev.tokensBefore + res.tokensOriginales),
        tokensEliminated: res.memorySnapshot?.tokensEliminated ?? (prev.tokensEliminated + res.tokensSaved),
        tokensOptimized: res.memorySnapshot?.tokensOptimized ?? (prev.tokensOptimized + res.tokensFiltrados),
        latestLatencyMs: res.latencyMs ?? prev.latestLatencyMs,
        latestTurn: turnData,
        retainedMemories: res.memorySnapshot?.retainedMemories ?? prev.retainedMemories,
        forgottenMemories: res.memorySnapshot?.forgottenMemories ?? prev.forgottenMemories,
        messages: [
          ...prev.messages,
          { id: `u-${Date.now()}`, role: 'user', content: userContent, file: file ? file.name : null },
          {
            id: `a-${Date.now() + 1}`,
            role: 'agent',
            content: res.agentResponse,
            meta: turnData,
          },
        ],
      }))
    } catch (err) {
      console.error('Error enviando prompt a Gemini:', err)
    } finally {
      setIsSending(false)
    }
  }

  const handleResetMemory = async () => {
    setIsSending(true)
    try {
      await resetMemory()
      setState({
        savingsPercent: 0,
        tokensBefore: 0,
        tokensEliminated: 0,
        tokensOptimized: 0,
        latestLatencyMs: 0,
        latestTurn: null,
        retainedMemories: [],
        forgottenMemories: [],
        messages: [],
      })
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
      <Header savingsPercent={state.savingsPercent} />

      <main className="mx-auto max-w-7xl px-6 py-6">
        {/* Tabla Comparativa Dinámica calculada en tiempo real según el uso del momento */}
        <TokenComparisonTable
          tokensBefore={state.tokensBefore}
          tokensEliminated={state.tokensEliminated}
          tokensOptimized={state.tokensOptimized}
          savingsPercent={state.savingsPercent}
          messagesCount={state.messages.length}
          latestLatencyMs={state.latestLatencyMs}
          latestTurn={state.latestTurn}
          defaultOpen={true}
        />

        {/* Layout principal: Chat y Monitor de Memoria */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[3fr_2fr]">
          <LiveChat
            messages={state.messages}
            isSending={isSending}
            onSendPrompt={handleSendPrompt}
            onResetMemory={handleResetMemory}
          />
          <MemoryMonitor
            retainedMemories={state.retainedMemories}
            forgottenMemories={state.forgottenMemories}
          />
        </div>
      </main>
    </div>
  )
}
