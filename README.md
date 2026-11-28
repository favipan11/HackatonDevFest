# 🧠 ABA DEVS — Selective Amnesia & Memory Dashboard

**Agent Memory Hackathon · DevFest Cartagena 2026**

Proyecto fullstack (Backend FastAPI + Frontend React + Google Gemini API) que implementa un agente de IA con gestión dinámica de memoria en 3 niveles y filtrado de ruido en tiempo real (**Selective Amnesia**).

> ### 🌐 ACCESO INMEDIATO EN VIVO (DEMO NETLIFY)
> Puedes probar la aplicación directamente sin instalar nada entrando a:  
> 🔗 **[https://comforting-frangipane-fda962.netlify.app](https://comforting-frangipane-fda962.netlify.app)**

---

## 📂 Estructura del Repositorio

```
HackatonDevFest/
├── app/                      # Lógica del backend FastAPI
│   ├── memory/
│   │   ├── working_memory.py       # Nivel 1: Búfer de turno actual (Sliding Window)
│   │   ├── long_term_memory.py     # Nivel 2: Hechos persistentes estructurados
│   │   └── garbage_collector.py    # Nivel 3: Selective Amnesia GC (Scoring & Pruning)
│   ├── routers/chat.py             # Endpoints: /api/chat, /api/memory/*
│   └── services/llm_service.py     # Integración Gemini 3.1 Flash Lite API + fallback
├── main.py                   # Punto de entrada FastAPI
├── requirements.txt          # Dependencias Python
├── test_live_protocol.py     # Prueba en consola para jurados
│
├── src/                      # Código fuente del frontend React (Vite + Tailwind)
│   ├── components/
│   │   ├── Header.jsx              # Título, branding ABA DEVS y badge de ahorro global
│   │   ├── TokenComparisonTable.jsx# Tabla Dinámica comparativa en vivo vs agente tradicional
│   │   ├── LiveChat.jsx            # Chat interactivo con Gemini, adjuntar archivos y badges de tokens
│   │   └── MemoryMonitor.jsx       # Panel en vivo de Memoria Retenida y Olvido Seleccionado
│   ├── data/mockMemoryData.js      # Estado inicial limpio
│   ├── services/apiService.js      # Cliente HTTP REST para comunicación con backend
│   └── App.jsx                     # Orquestador visual principal
├── index.html
├── package.json
├── vite.config.js
└── .env.example              # Variables de entorno (backend + frontend)
```

---

## 🚀 Cómo Probar y Ejecutar

### 🌟 Opción 1: Probar en Vivo (Recomendado para Jurados)

No necesitas instalar dependencias ni clonar el código en tu máquina. Simplemente abre el enlace oficial de producción:

👉 **[https://comforting-frangipane-fda962.netlify.app](https://comforting-frangipane-fda962.netlify.app)**

Desde allí podrás:
- Chatear en tiempo real viendo el conteo exacto de tokens de Gemini y el porcentaje de ahorro por mensaje.
- Observar la **Tabla Comparativa Dinámica** recalculándose al instante.
- Subir archivos (código, documentos, imágenes) mediante el icono de clip (📎).
- Inspeccionar cómo el motor retiene datos clave en la **Memoria Retenida** y poda el ruido en el **Olvido Seleccionado**.

---

### 💻 Opción 2: Ejecución Local en tu Máquina (Clone & Run)

#### Requisitos Previos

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

#### 2c. Iniciar el servidor backend

```bash
python main.py
```

El backend estará disponible en:
- API: `http://localhost:8000`
- Documentación interactiva Swagger: `http://localhost:8000/docs`

---

### 🌐 3. Configurar y ejecutar el Frontend (React + Vite)

> **Importante:** Abre una **segunda terminal** (deja el backend corriendo en la primera).

#### 3a. Instalar dependencias Node.js

```bash
npm install
```

#### 3b. (Opcional) Configurar la URL del backend

Por defecto se conecta a `http://localhost:8000`. Si usas otra dirección, colócala en tu `.env`:

```env
VITE_API_URL=http://localhost:8000
```

#### 3c. Iniciar el servidor de desarrollo

```bash
npm run dev
```

Abre tu navegador en: **http://localhost:5173** (o accede al enlace en vivo: **https://comforting-frangipane-fda962.netlify.app**).

---

### 🏗️ 4. Compilar para producción (Netlify / Vercel)

```bash
npm run build
```

La carpeta `dist/` lista para despliegue se genera automáticamente.
- Comando de build: `npm run build`
- Directorio de publicación: `dist`

---

## 🧪 5. Prueba de demostración en consola para jurados

Ejecuta el protocolo de prueba en terminal para ver el ahorro de tokens paso a paso:

```bash
python test_live_protocol.py
```

---

## 🌐 Endpoints del Backend

| Método | Endpoint | Descripción |
|---|---|---|
| `POST` | `/api/chat` | Envía mensaje + archivo opcional, ejecuta Selective Amnesia y retorna respuesta con métricas de tokens |
| `GET` | `/api/memory/status` | Estado completo de Working Memory, Long-Term Memory y logs del GC |
| `POST` | `/api/memory/reset` | Reinicia por completo la memoria a largo plazo y de trabajo para una conversación limpia |
| `POST` | `/api/memory/gc` | Ejecuta manualmente el recolector de basura de amnesia |
| `GET` | `/` | Info del servicio y estado de conexión con Gemini |

**Ejemplo de solicitud a `/api/chat`:**
```json
{
  "message": "Mi nombre es Carlos y el proyecto se llama EcoTrack con un presupuesto de $2,000 USD",
  "reset_memory": false
}
```

**Ejemplo de respuesta con métricas de ahorro:**
```json
{
  "response": "Entendido, Carlos. He registrado los parámetros de EcoTrack con un presupuesto de 2,000 USD...",
  "latency_ms": 320.4,
  "prompt_tokens": 128,
  "completion_tokens": 42,
  "tokens_originales": 273,
  "tokens_filtrados": 128,
  "tokens_saved": 145,
  "saving_percentage": 53.11,
  "memory_status": {
    "working_memory_count": 2,
    "long_term_facts_count": 3,
    "is_fallback_mode": false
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
           Contexto Optimizado (-40% a -75%)
                       ▼
           ┌───────────────────────┐
           │ Gemini 3.1 Flash Lite │
           └───────────────────────┘
```

---

## 🛠️ Stack Tecnológico

**Backend:**
- Python 3.10+ · FastAPI · Uvicorn · Google Gemini API (`gemini-3.1-flash-lite`) · Tiktoken

**Frontend:**
- React 18 · Vite 6 · Tailwind CSS 4 · Lucide React

**Despliegue:**
- Frontend en Netlify: **[https://comforting-frangipane-fda962.netlify.app](https://comforting-frangipane-fda962.netlify.app)**

---

Equipo **ABA DEVS** — Agent Memory Hackathon 2026
