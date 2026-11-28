import { useEffect, useState } from 'react'
import Header from './components/Header'
import LiveChat from './components/LiveChat'
import MemoryMonitor from './components/MemoryMonitor'
import { initialDashboardState, simulateCleanTurn } from './data/mockMemoryData'
import { fetchMemoryStatus, sendChatPrompt } from './services/apiService'

export default function App() {
  const [state, setState] = useState(initialDashboardState)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const [isSending, setIsSending] = useState(false)

  useEffect(() => {
    fetchMemoryStatus()
      .then((snapshot) => {
        if (snapshot.retainedMemories.length > 0 || snapshot.forgottenMemories.length > 0) {
          setState((prev) => ({
            ...prev,
            savingsPercent: snapshot.savingsPercent || prev.savingsPercent,
            retainedMemories:
              snapshot.retainedMemories.length > 0
                ? snapshot.retainedMemories
                : prev.retainedMemories,
            forgottenMemories:
              snapshot.forgottenMemories.length > 0
                ? snapshot.forgottenMemories
                : prev.forgottenMemories,
          }))
        }
      })
      .catch(() => {
        setIsDemoMode(true)
      })
  }, [])

  const handleToggleMode = async () => {
    const nextDemoMode = !isDemoMode
    setIsDemoMode(nextDemoMode)
    if (!nextDemoMode) {
      try {
        const snapshot = await fetchMemoryStatus()
        if (snapshot.retainedMemories.length > 0 || snapshot.forgottenMemories.length > 0) {
          setState((prev) => ({
            ...prev,
            savingsPercent: snapshot.savingsPercent || prev.savingsPercent,
            retainedMemories:
              snapshot.retainedMemories.length > 0
                ? snapshot.retainedMemories
                : prev.retainedMemories,
            forgottenMemories:
              snapshot.forgottenMemories.length > 0
                ? snapshot.forgottenMemories
                : prev.forgottenMemories,
          }))
        }
      } catch {
        setIsDemoMode(true)
      }
    }
  }

  const handleSendPrompt = async (prompt) => {
    setIsSending(true)

    if (isDemoMode) {
      setTimeout(() => {
        setState((prev) => simulateCleanTurn(prev, prompt))
        setIsSending(false)
      }, 240)
      return
    }

    try {
      const res = await sendChatPrompt(prompt)
      setState((prev) => ({
        savingsPercent: res.savingsPercent || prev.savingsPercent,
        tokensBefore: res.memorySnapshot?.tokensBefore ?? prev.tokensBefore,
        tokensEliminated: res.memorySnapshot?.tokensEliminated ?? prev.tokensEliminated,
        retainedMemories:
          res.memorySnapshot?.retainedMemories?.length > 0
            ? res.memorySnapshot.retainedMemories
            : prev.retainedMemories,
        forgottenMemories:
          res.memorySnapshot?.forgottenMemories?.length > 0
            ? res.memorySnapshot.forgottenMemories
            : prev.forgottenMemories,
        messages: [
          ...prev.messages,
          { id: `u-${Date.now()}`, role: 'user', content: prompt },
          {
            id: `a-${Date.now() + 1}`,
            role: 'agent',
            content: res.agentResponse,
            meta: `${res.latencyMs} ms · ${res.tokensUsed} tokens`,
          },
        ],
      }))
    } catch {
      setIsDemoMode(true)
      setState((prev) => simulateCleanTurn(prev, prompt))
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Header
        isDemoMode={isDemoMode}
        savingsPercent={state.savingsPercent}
        onToggleMode={handleToggleMode}
      />

      <main className="mx-auto max-w-7xl px-6 py-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[3fr_2fr]">
          <LiveChat
            messages={state.messages}
            isSending={isSending}
            onSendPrompt={handleSendPrompt}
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
