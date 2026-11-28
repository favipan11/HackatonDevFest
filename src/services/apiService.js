import {
  processChatWithClientEngine,
  getClientMemorySnapshot,
  resetClientMemory,
} from './clientMemoryEngine'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export { API_URL }

async function fetchWithTimeout(url, options = {}, timeoutMs = 4000) {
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
 * Obtiene el estado de memoria desde el backend FastAPI.
 * Si el backend no está disponible (ej. en Netlify), retorna el estado del motor cliente.
 */
export async function fetchMemoryStatus() {
  try {
    const data = await fetchWithTimeout(`${API_URL}/api/memory/status`, { method: 'GET' }, 1500)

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
  } catch {
    // Si no hay backend local conectado (ej. usuarios en Netlify), usamos el snapshot del cliente
    return getClientMemorySnapshot()
  }
}

/**
 * Envía un mensaje con soporte de archivos.
 * Intenta primero el backend FastAPI; si falla o no está disponible (Netlify),
 * ejecuta de forma transparente el motor de Selective Amnesia en el cliente y
 * se conecta directamente a Gemini API sin interrupciones.
 */
export async function sendChatPrompt(message, resetMemoryFlag = false, file = null) {
  if (resetMemoryFlag) {
    resetClientMemory()
  }

  // Intento 1: Backend local FastAPI
  try {
    const payload = { message, reset_memory: resetMemoryFlag }
    if (file) {
      payload.file = file
    }

    const data = await fetchWithTimeout(
      `${API_URL}/api/chat`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      5000,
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
  } catch (backendErr) {
    console.info('[apiService] Backend local no disponible. Activando motor Selective Amnesia en la nube con Gemini API...', backendErr.message)
    // Intento 2: Motor autónomo de cliente con conexión directa a Gemini API
    return await processChatWithClientEngine(message, file)
  }
}

export async function resetMemory() {
  resetClientMemory()
  try {
    return await fetchWithTimeout(`${API_URL}/api/memory/reset`, { method: 'POST' }, 1500)
  } catch {
    return { status: 'clean_client' }
  }
}

function formatFactKey(key) {
  const labels = {
    user_name: 'Usuario',
    project_name: 'Proyecto',
    budget: 'Presupuesto',
    credits: 'Créditos',
    deadline: 'Plazo',
    technology_preference: 'Stack',
    constraint: 'Regla',
  }
  return labels[key] || key
}
