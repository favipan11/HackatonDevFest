export const DEFAULT_USER_ID = 'aba_demo_user'

export const SHORT_DEMO_MESSAGE =
  'Recuerda: el cliente es Carlos, presupuesto máximo $5k y desplegamos con Gemini API en GCP.'

export const NOISY_DEMO_MESSAGE =
  'Holaaa buenos días!! Qué calor hace hoy en Cartagena jajaja, por cierto el tráfico estuvo terrible pero ya tomé café... ok perfecto genial, seguimos luego.'

export const initialDashboardState = {
  savingsPercent: 42,
  tokensBefore: 1000,
  tokensEliminated: 420,
  retainedMemories: [
    { id: 'ret-1', text: 'Presupuesto: $5k' },
    { id: 'ret-2', text: 'Cliente: Carlos' },
    { id: 'ret-3', text: 'Motor: Gemini API en GCP' },
  ],
  forgottenMemories: [
    { id: 'fgt-1', text: 'Conversación sobre el clima' },
    { id: 'fgt-2', text: 'Saludo redundante de bienvenida' },
    { id: 'fgt-3', text: 'Charla sobre tráfico y café' },
  ],
  messages: [
    {
      id: 'm-1',
      role: 'user',
      content: 'Hola, recuerda que mi presupuesto es de $5k para el proyecto de Carlos.',
    },
    {
      id: 'm-2',
      role: 'agent',
      content:
        'Entendido. Guardé el presupuesto ($5k) y el cliente (Carlos) en memoria retenida, descartando el saludo inicial.',
      meta: '320 ms · 94 tokens',
    },
  ],
}

const NOISE_WORDS = [
  'hola',
  'buenos días',
  'buenas tardes',
  'clima',
  'calor',
  'tráfico',
  'café',
  'jajaja',
  'ok perfecto',
  'genial',
  'seguimos luego',
]

export function simulateCleanTurn(prev, prompt) {
  const lower = prompt.toLowerCase()
  const isQuestion =
    lower.includes('?') ||
    lower.includes('cuál') ||
    lower.includes('cual') ||
    lower.includes('quién') ||
    lower.includes('quien')

  const hasKeySignal =
    lower.includes('presupuesto') ||
    lower.includes('cliente') ||
    lower.includes('carlos') ||
    lower.includes('$') ||
    lower.includes('gemini') ||
    lower.includes('gcp') ||
    lower.includes('recuerda')

  const hasNoise = NOISE_WORDS.some((w) => lower.includes(w))

  let nextRetained = [...prev.retainedMemories]
  let nextForgotten = [...prev.forgottenMemories]
  let addedBefore = Math.max(80, Math.round(prompt.length * 1.8))
  let addedEliminated = 0
  let agentReply = ''
  let meta = '290 ms · 88 tokens'

  if (hasNoise && !hasKeySignal && !isQuestion) {
    addedEliminated = Math.round(addedBefore * 0.85)
    const snippet = prompt.length > 48 ? `${prompt.slice(0, 48)}...` : prompt
    nextForgotten = [
      { id: `fgt-${Date.now()}`, text: `Ruido conversacional ("${snippet}")` },
      ...nextForgotten,
    ].slice(0, 8)
    agentReply =
      'Ruido detectado y descartado por Selective Amnesia. Tu contexto importante permanece intacto.'
    meta = '190 ms · 34 tokens'
  } else if (hasNoise && hasKeySignal) {
    addedEliminated = Math.round(addedBefore * 0.6)
    nextForgotten = [
      { id: `fgt-${Date.now()}`, text: 'Saludos y comentarios triviales' },
      ...nextForgotten,
    ].slice(0, 8)
    agentReply =
      'Extraje únicamente los datos estratégicos y olvidé el ruido alrededor para proteger la ventana de contexto.'
    meta = '280 ms · 76 tokens'
  } else if (isQuestion) {
    addedEliminated = 65
    const summary = nextRetained.slice(0, 3).map((m) => m.text).join(' · ')
    agentReply = `Recuperado desde memoria retenida: ${summary}.`
    meta = '240 ms · 68 tokens'
  } else {
    addedEliminated = 45
    const cleanFact = prompt.replace(/^recuerda( esto)?:\s*/i, '').trim()
    const formatted = cleanFact.length > 58 ? `${cleanFact.slice(0, 58)}...` : cleanFact
    const alreadyExists = nextRetained.some(
      (item) => item.text.toLowerCase() === formatted.toLowerCase(),
    )
    if (!alreadyExists) {
      nextRetained = [{ id: `ret-${Date.now()}`, text: formatted }, ...nextRetained].slice(0, 8)
    }
    agentReply = `Dato clave consolidado en Memoria Retenida: "${formatted}".`
    meta = '310 ms · 92 tokens'
  }

  const nextBefore = prev.tokensBefore + addedBefore
  const nextEliminated = prev.tokensEliminated + addedEliminated
  const nextPercent = Math.min(95, Math.round((nextEliminated / nextBefore) * 100))

  return {
    savingsPercent: nextPercent,
    tokensBefore: nextBefore,
    tokensEliminated: nextEliminated,
    retainedMemories: nextRetained,
    forgottenMemories: nextForgotten,
    messages: [
      ...prev.messages,
      { id: `u-${Date.now()}`, role: 'user', content: prompt },
      { id: `a-${Date.now() + 1}`, role: 'agent', content: agentReply, meta },
    ],
  }
}
