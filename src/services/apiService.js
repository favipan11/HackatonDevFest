const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export { API_URL }

async function fetchWithTimeout(url, options = {}, timeoutMs = 6000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    return await response.json()
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Fetches full 3-tier memory status from GET /api/memory/status.
 */
export async function fetchMemoryStatus() {
  const data = await fetchWithTimeout(`${API_URL}/api/memory/status`, { method: 'GET' }, 2500)

  const facts = data?.long_term_memory?.facts ?? []
  const gcLogs = data?.garbage_collector_logs ?? []

  const retainedMemories = facts.map((f, index) => ({
    id: f.id ?? `ltm-api-${index}`,
    text: f.key ? `${formatFactKey(f.key)}: ${f.value}` : String(f.value ?? f.fact ?? ''),
  }))

  const forgottenMemories = []
  let totalTokensOriginal = 0
  let totalTokensSaved = 0
  let latestSavingPercent = 0

  for (const log of gcLogs) {
    totalTokensOriginal += log.tokens_originales ?? 0
    totalTokensSaved += log.tokens_ahorrados ?? 0
    if (typeof log.porcentaje_ahorro === 'number') {
      latestSavingPercent = log.porcentaje_ahorro
    }

    const prunedList = Array.isArray(log.pruned_details) ? log.pruned_details : []
    for (const item of prunedList) {
      forgottenMemories.push({
        id: item.id ?? `fgt-${log.timestamp}-${forgottenMemories.length}`,
        text: item.content_snippet || item.reason || 'Elemento descartado',
      })
    }
  }

  return {
    retainedMemories,
    forgottenMemories: forgottenMemories.reverse().slice(0, 10),
    savingsPercent: Math.round(latestSavingPercent),
    tokensBefore: totalTokensOriginal,
    tokensEliminated: totalTokensSaved,
  }
}

/**
 * Sends a prompt to POST /api/chat and synchronizes memory state with GET /api/memory/status.
 */
export async function sendChatPrompt(message, resetMemory = false) {
  const data = await fetchWithTimeout(
    `${API_URL}/api/chat`,
    {
      method: 'POST',
      body: JSON.stringify({ message, reset_memory: resetMemory }),
    },
    10000,
  )

  let memorySnapshot = null
  try {
    memorySnapshot = await fetchMemoryStatus()
  } catch {
    memorySnapshot = null
  }

  const totalTokens = (data.prompt_tokens ?? 0) + (data.completion_tokens ?? 0)

  return {
    agentResponse: data.response ?? data.agent_response ?? '',
    latencyMs: Math.round(data.latency_ms ?? 0),
    tokensUsed: totalTokens,
    tokensSaved: data.tokens_saved ?? 0,
    savingsPercent: Math.round(
      data.saving_percentage ?? memorySnapshot?.savingsPercent ?? 0,
    ),
    memorySnapshot,
  }
}

function formatFactKey(key) {
  const labels = {
    user_name: 'Usuario',
    budget: 'Presupuesto',
    technology_preference: 'Stack',
    constraint: 'Regla',
  }
  return labels[key] || key
}
