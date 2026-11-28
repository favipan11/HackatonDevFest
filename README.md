# 🧠 ABA DEVS — Selective Amnesia & Memory Dashboard

**Agent Memory Hackathon · DevFest Cartagena 2026**

Proyecto fullstack (Backend FastAPI + Frontend React) que implementa un agente de IA con gestión dinámica de memoria en 3 niveles y filtrado de ruido en tiempo real (**Selective Amnesia**).

---

## 📂 Estructura del Repositorio

```
HackatonDevFest/
├── app/                      # Lógica del backend FastAPI
│   ├── memory/
│   │   ├── working_memory.py       # Nivel 1: Búfer de turno actual
│   │   ├── long_term_memory.py     # Nivel 2: Hechos persistentes
│   │   └── garbage_collector.py    # Nivel 3: Selective Amnesia GC
│   ├── routers/chat.py             # Endpoints: /api/chat, /api/memory/*
│   └── services/llm_service.py     # Integración Gemini API + fallback
├── main.py                   # Punto de entrada FastAPI
├── requirements.txt          # Dependencias Python
├── test_live_protocol.py     # Prueba en consola para jurados
│
├── src/                      # Código fuente del frontend React
│   ├── components/
│   │   ├── Header.jsx              # KPI + Toggle Modo API/Demo
│   │   ├── LiveChat.jsx            # Chat con Gemini + botones de demo
│   │   └── MemoryMonitor.jsx       # Panel Memoria Retenida / Olvidada
│   ├── data/mockMemoryData.js      # Simulación local para Modo Demo
│   ├── services/apiService.js      # Cliente HTTP al backend FastAPI
│   └── App.jsx                     # Orquestador principal
├── index.html
├── package.json
├── vite.config.js
└── .env.example              # Variables de entorno (backend + frontend)
```

---

## 🚀 Cómo Ejecutar (Clone & Run)

### Requisitos Previos

| Herramienta | Versión mínima |
|---|---|
| Python | 3.10+ |
| Node.js | 18+ |
| npm | 9+ |
| Git | cualquiera |

---

### ⚙️ 1. Clonar el repositorio

```bash
git clone https://github.com/favipan11/HackatonDevFest.git
cd HackatonDevFest
```

---

### 🐍 2. Configurar y ejecutar el Backend (FastAPI)

#### 2a. Instalar dependencias Python

```bash
pip install -r requirements.txt
```

#### 2b. Configurar las variables de entorno

Copia el archivo de ejemplo y renómbralo a `.env`:

```bash
cp .env.example .env
```

Luego edita `.env` con tu clave de Gemini (gratuita en https://aistudio.google.com/):

```env
GEMINI_API_KEY=tu_api_key_aqui
PORT=8000
```

> **Nota:** Si no tienes clave o la dejas vacía, el servidor activa el **Modo Fallback** automáticamente: responde con métricas reales pero sin llamar a la API de Gemini. El proyecto **nunca falla por falta de clave**.

#### 2c. Iniciar el servidor

```bash
python main.py
```

El backend estará disponible en:
- API: `http://localhost:8000`
- Documentación Swagger: `http://localhost:8000/docs`

---

### 🌐 3. Configurar y ejecutar el Frontend (React + Vite)

> **Importante:** Abre una **segunda terminal** (deja el backend corriendo en la primera).

#### 3a. Cambiar a la rama del frontend

```bash
git checkout Frontend
```

#### 3b. Instalar dependencias Node.js

```bash
npm install
```

#### 3c. (Opcional) Configurar la URL del backend

Si tu backend corre en otra dirección (por defecto ya apunta a `http://localhost:8000`), edita el `.env`:

```env
VITE_API_URL=http://localhost:8000
```

#### 3d. Iniciar el servidor de desarrollo

```bash
npm run dev
```

Abre tu navegador en: **http://localhost:5173**

---

### 🏗️ 4. Compilar para producción (Vercel / Netlify)

```bash
npm run build
```

La carpeta `dist/` lista para despliegue se genera automáticamente.
En Vercel o Netlify: comando de build `npm run build`, directorio de salida `dist`.

---

## 🧪 5. Prueba de demostración para jurados

Ejecuta el protocolo de prueba en terminal para ver el ahorro de tokens paso a paso sin necesidad del frontend:

```bash
python test_live_protocol.py
```

---

## 🌐 Endpoints del Backend

| Método | Endpoint | Descripción |
|---|---|---|
| `POST` | `/api/chat` | Envía mensaje, ejecuta Selective Amnesia y retorna respuesta con métricas |
| `GET` | `/api/memory/status` | Estado completo de Working Memory, Long-Term Memory y logs del GC |
| `POST` | `/api/memory/gc` | Ejecuta manualmente el recolector de basura |
| `GET` | `/` | Info del servicio y modo activo (GEMINI_LIVE o FALLBACK_DEMO) |

**Ejemplo de solicitud a `/api/chat`:**
```json
{
  "message": "Mi nombre es Carlos y el presupuesto aprobado es $5,000 USD",
  "reset_memory": false
}
```

**Ejemplo de respuesta:**
```json
{
  "response": "Registré tu nombre (Carlos) y presupuesto ($5,000 USD) en Memoria a Largo Plazo.",
  "latency_ms": 230.4,
  "prompt_tokens": 128,
  "completion_tokens": 42,
  "tokens_saved": 145,
  "saving_percentage": 53.11,
  "memory_status": {
    "working_memory_count": 2,
    "long_term_facts_count": 2,
    "is_fallback_mode": false,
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

## 🧠 Arquitectura de Memoria (3 Niveles)

```
            ┌──────────────────────────┐
            │    Entrada de Usuario    │
            └────────────┬─────────────┘
                         │
       ┌─────────────────┴──────────────────┐
       ▼                                    ▼
┌──────────────────┐           ┌────────────────────────┐
│ Nivel 1          │           │ Nivel 2                │
│ Working Memory   │           │ Long-Term Memory       │
│ Últimos 3-5 msgs │           │ Presupuesto, Nombre,   │
└────────┬─────────┘           │ Stack, Restricciones   │
         └────────────┬────────┘
                      ▼
     ┌────────────────────────────────────┐
     │ Nivel 3: Selective Amnesia GC      │
     │ Score = Recencia + Importancia     │
     │       + Relevancia                 │
     │ Poda saludos, ruido y redundancias │
     └────────────────┬───────────────────┘
                      ▼
          Contexto Optimizado (-40% a -70%)
                      ▼
          ┌───────────────────────┐
          │ Gemini API / Fallback │
          └───────────────────────┘
```

---

## 🛠️ Stack Tecnológico

**Backend:**
- Python 3.10+ · FastAPI · Uvicorn · Google Generative AI SDK · Tiktoken

**Frontend:**
- React 18 · Vite 6 · Tailwind CSS 4 · Lucide React

---

Equipo **ABA DEVS** — Agent Memory Hackathon 2026
