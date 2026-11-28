# 🧠 Selective Amnesia & Memory Dashboard - Backend

Backend oficial del equipo **ABA DEVS** para la **Agent Memory Hackathon**.
Implementa una arquitectura de memoria para agentes de IA en 3 niveles con el protocolo de olvido selectivo (**Selective Amnesia**), diseñado con enfoque **Clone & Run** para evaluación inmediata.

---

## 🚀 Requisito de Portabilidad (Clone & Run)

Cualquier jurado o usuario puede clonar y ejecutar este servidor **inmediatamente**:
1. **CORS Abierto**: Habilitado para conectarse con cualquier frontend (`http://localhost:8000`).
2. **Modo Respaldo (Fallback)**: Si no se configura una `GEMINI_API_KEY`, el servidor **no falla**; responde con métricas reales y respuestas contextuales simuladas.
3. **Gemini 1.5 Flash**: Si se provee la API Key en `.env`, se conecta automáticamente a la API oficial de Google Gemini.

---

## 🛠️ Stack Tecnológico

- **Python 3.10+**
- **FastAPI + Uvicorn**
- **Google Generative AI SDK** (`google-generativeai`)
- **Tiktoken** (Cálculo y conteo preciso de tokens)
- **Python-dotenv**

---

## 🧠 Arquitectura de Memoria (3 Niveles)

```
                    ┌────────────────────────┐
                    │   Entrada de Usuario   │
                    └───────────┬────────────┘
                                │
        ┌───────────────────────┴───────────────────────┐
        ▼                                               ▼
┌─────────────────────────┐               ┌─────────────────────────┐
│ Nivel 1: Working Memory │               │ Nivel 2: Long-Term Mem  │
│ Búfer últimos 3-5 turnos│               │ Hechos Clave (Presupuesto│
└───────────┬─────────────┘               │ Nombres, Reglas, Stack) │
            │                             └────────────┬────────────┘
            └───────────────────┬──────────────────────┘
                                ▼
            ┌───────────────────────────────────────────┐
            │ Nivel 3: Selective Amnesia GC             │
            │ Score = w1·Recencia + w2·Importancia      │
            │       + w3·Relevancia                     │
            │ Poda de saludos, charla trivial y spam    │
            └───────────────────┬───────────────────────┘
                                ▼
                    Contexto Optimizado (-40% a -70% Tokens)
                                ▼
                    ┌───────────────────────────┐
                    │  Gemini 1.5 Flash / Demo  │
                    └───────────────────────────┘
```

1. **`working_memory.py`**: Búfer de interacción inmediata del turno actual (últimos 3-5 mensajes).
2. **`long_term_memory.py`**: Hechos persistentes clave (nombres, presupuestos, requisitos de stack, restricciones).
3. **`garbage_collector.py` (Selective Amnesia)**: Algoritmo de puntuación multidimensional que evalúa Recencia, Importancia y Relevancia, purgando saludos repetitivos y charla casual irrelevante.

---

## 📦 Instalación y Ejecución

### 1. Clonar e instalar dependencias:
```bash
git clone https://github.com/favipan11/HackatonDevFest.git
cd HackatonDevFest
pip install -r requirements.txt
```

### 2. Configurar variables de entorno (Opcional):
Copia `.env.example` a `.env`:
```bash
cp .env.example .env
```
Edita `.env` con tu clave de Gemini:
```env
GEMINI_API_KEY=tu_api_key_aqui
```
*(Si no tienes clave, déjalo en blanco y el Modo Fallback se activará automáticamente).*

### 3. Iniciar el servidor:
```bash
uvicorn main:app --reload --port 8000
```
El servidor estará disponible en: `http://localhost:8000`  
Documentación Swagger interactiva: `http://localhost:8000/docs`

---

## 🧪 Prueba en Consola para Jurados (Live Protocol Test)

Ejecuta el protocolo de demostración en terminal para ver el ahorro de tokens paso a paso:
```bash
python test_live_protocol.py
```

---

## 🌐 Endpoints de la API

| Método | Endpoint | Descripción |
|---|---|---|
| `POST` | `/api/chat` | Envía mensaje, ejecuta Selective Amnesia y retorna respuesta con métricas de tokens. |
| `GET` | `/api/memory/status` | Retorna el estado JSON de Working Memory, LTM y logs del GC. |
| `POST` | `/api/memory/gc` | Fuerza la ejecución manual del recolector de basura. |
| `GET` | `/` | Información del servicio, estado y modo activo. |

### Ejemplo de Payload `/api/chat`:
```json
{
  "message": "Hola, mi nombre es Carlos y mi presupuesto es de $5000 USD",
  "reset_memory": false
}
```

### Ejemplo de Respuesta:
```json
{
  "response": "¡Hola Carlos! He registrado tu presupuesto de $5000 USD...",
  "latency_ms": 230.4,
  "prompt_tokens": 128,
  "completion_tokens": 42,
  "tokens_saved": 145,
  "saving_percentage": 53.11,
  "memory_status": {
    "working_memory_count": 2,
    "long_term_facts_count": 2,
    "is_fallback_mode": true,
    "gc_last_run": {
      "tokens_originales": 273,
      "tokens_filtrados": 128,
      "tokens_ahorrados": 145,
      "porcentaje_ahorro": 53.11
    }
  }
}
```

---
Equipo **ABA DEVS** - Hackathon 2026
