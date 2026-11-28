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
  let totalTokensFiltered = 0

  for (const log of gcLogs) {
    totalTokensOriginal += log.tokens_originales ?? 0
    totalTokensSaved += log.tokens_ahorrados ?? 0
    totalTokensFiltered += log.tokens_filtrados ?? 0

    const prunedList = Array.isArray(log.pruned_details) ? log.pruned_details : []
    for (const item of prunedList) {
      forgottenMemories.push({
        id: item.id ?? `fgt-${log.timestamp}-${forgottenMemories.length}`,
        text: item.content_snippet || item.reason || 'Elemento descartado',
      })
    }
  }

  const overallSavingsPercent = totalTokensOriginal > 0 
    ? Math.round((totalTokensSaved / totalTokensOriginal) * 100) 
    : 0

  return {
    retainedMemories,
    forgottenMemories: forgottenMemories.reverse().slice(0, 10),
    savingsPercent: overallSavingsPercent,
    tokensBefore: totalTokensOriginal,
    tokensEliminated: totalTokensSaved,
    tokensOptimized: totalTokensFiltered,
    logsCount: gcLogs.length,
    latestLog: gcLogs[gcLogs.length - 1] || null
  }
}

/**
 * Sends a prompt to POST /api/chat and synchronizes memory state with GET /api/memory/status.
 */
export async function sendChatPrompt(message, resetMemory = false, file = null) {
  const payload = { message, reset_memory: resetMemory }
  if (file) {
    payload.file = file
  }

  const data = await fetchWithTimeout(
    `${API_URL}/api/chat`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    25000,
  )

  let memorySnapshot = null
  try {
    memorySnapshot = await fetchMemoryStatus()
  } catch {
    memorySnapshot = null
  }

  return {
    agentResponse: data.response ?? data.agent_response ?? '',
    latencyMs: Math.round(data.latency_ms ?? 0),
    promptTokens: data.prompt_tokens ?? 0,
    completionTokens: data.completion_tokens ?? 0,
    realGeminiTokens: (data.prompt_tokens ?? 0) + (data.completion_tokens ?? 0),
    tokensOriginales: data.tokens_originales ?? (data.tokens_filtrados + data.tokens_saved) ?? 0,
    tokensFiltrados: data.tokens_filtrados ?? data.prompt_tokens ?? 0,
    tokensSaved: data.tokens_saved ?? 0,
    savingPercentage: Math.round(data.saving_percentage ?? 0),
    memorySnapshot,
  }
}

export async function resetMemory() {
  try {
    return await fetchWithTimeout(`${API_URL}/api/memory/reset`, { method: 'POST' }, 3000)
  } catch {
    return { status: 'reset_local' }
  }
}

function formatFactKey(key) {
  const labels = {
    user_name: 'Usuario',
    project_name: 'Proyecto',
    budget: 'Presupuesto',
    credits: 'Créditos',
    deadline: 'Fecha de entrega',
    technology_preference: 'Stack tecnológico',
    constraint: 'Regla crítica',
  }
  return labels[key] || key.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
}
