import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers.chat import router as api_router
from app.config import IS_FALLBACK_MODE, MODEL_NAME

app = FastAPI(
    title="Selective Amnesia & Memory Dashboard API",
    description="Backend oficial del equipo ABA DEVS para la Agent Memory Hackathon. "
                "Incluye motor de memoria de 3 niveles y protocolo de olvido selectivo.",
    version="1.0.0"
)

# 1. Configuración de CORS completo para sincronización con frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registro de routers
app.include_router(api_router)

@app.get("/")
def root():
    return {
        "project": "Selective Amnesia & Memory Dashboard",
        "team": "ABA DEVS",
        "event": "Agent Memory Hackathon",
        "status": "online",
        "mode": "FALLBACK_DEMO" if IS_FALLBACK_MODE else "GEMINI_LIVE",
        "model": MODEL_NAME,
        "docs_url": "/docs",
        "endpoints": {
            "chat": "POST /api/chat",
            "memory_status": "GET /api/memory/status",
            "memory_gc": "POST /api/memory/gc"
        }
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
