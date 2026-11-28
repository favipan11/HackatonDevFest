from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any

from app.memory.working_memory import WorkingMemory
from app.memory.long_term_memory import LongTermMemory
from app.memory.garbage_collector import SelectiveAmnesiaGC
from app.services.llm_service import LLMService

router = APIRouter(prefix="/api", tags=["Memory & Chat"])

# Instancias únicas del motor de memoria para el ciclo de vida del agente
working_memory = WorkingMemory(max_turns=5)
long_term_memory = LongTermMemory()
garbage_collector = SelectiveAmnesiaGC(prune_threshold=0.38)
llm_service = LLMService()

# --- Modelos de Pydantic ---
class FileAttachment(BaseModel):
    name: str
    content: str
    type: Optional[str] = "text"
    size: Optional[int] = 0

class ChatRequest(BaseModel):
    message: str = Field(..., description="Mensaje del usuario para el agente")
    reset_memory: Optional[bool] = Field(False, description="Si es True, reinicia la memoria antes de procesar")
    file: Optional[FileAttachment] = Field(None, description="Archivo adjunto opcional")

class ChatResponse(BaseModel):
    response: str
    latency_ms: float
    prompt_tokens: int
    completion_tokens: int
    tokens_originales: int
    tokens_filtrados: int
    tokens_saved: int
    saving_percentage: float
    memory_status: Dict[str, Any]

class GCManualResponse(BaseModel):
    message: str
    report: Dict[str, Any]

# --- Endpoints ---

@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(payload: ChatRequest):
    """
    Endpoint principal de chat con Selective Amnesia:
    1. Reinicia memorias si se solicita (reset_memory=True).
    2. Extrae hechos persistentes para la Memoria a Largo Plazo.
    3. Ejecuta Selective Amnesia sobre la Memoria de Trabajo.
    4. Envía el contexto optimizado al LLM (Gemini o Fallback).
    5. Actualiza la Memoria de Trabajo con la respuesta generada.
    6. Retorna la respuesta con las métricas detalladas de ahorro de tokens.
    """
    if payload.reset_memory:
        working_memory.clear()
        long_term_memory.clear()
        garbage_collector.clear()

    user_text = payload.message.strip()
    if not user_text:
        raise HTTPException(status_code=400, detail="El mensaje no puede estar vacío.")

    # 1. Extracción y almacenamiento en Memoria a Largo Plazo (LTM)
    full_text_for_facts = user_text
    if payload.file and payload.file.type == "text" and payload.file.content:
        full_text_for_facts += "\n" + payload.file.content[:2000]

    long_term_memory.extract_and_store_facts(full_text_for_facts, role="user")
    current_facts = long_term_memory.get_relevant_facts(user_text)

    # 2. Ejecución del algoritmo de Olvido Seleccionado (Selective Amnesia GC)
    wm_messages = working_memory.get_messages()
    gc_result = garbage_collector.run_selective_amnesia(
        working_messages=wm_messages,
        long_term_facts=current_facts,
        current_query=user_text
    )

    tokens_saved = gc_result["tokens_ahorrados"]
    saving_percentage = gc_result["porcentaje_ahorro"]
    optimized_context = gc_result["optimized_context"]

    # 3. Invocación del servicio LLM (Gemini con soporte de archivo)
    llm_output = llm_service.generate_response(
        query=user_text,
        optimized_context=optimized_context,
        long_term_facts=current_facts,
        tokens_saved=tokens_saved,
        saving_percentage=saving_percentage,
        file_attachment=payload.file.dict() if payload.file else None
    )

    # 4. Actualización de la Memoria de Trabajo (Working Memory)
    msg_to_store = user_text
    if payload.file:
        msg_to_store += f" [Adjunto: {payload.file.name}]"
    working_memory.add_message("user", msg_to_store)
    working_memory.add_message("model", llm_output["response"])

    # 5. Consolidación de estado de memoria
    memory_status = {
        "working_memory_count": len(working_memory.get_messages()),
        "long_term_facts_count": len(long_term_memory.get_all_facts()),
        "is_fallback_mode": llm_output.get("is_fallback", False),
        "gc_last_run": {
            "tokens_originales": gc_result["tokens_originales"],
            "tokens_filtrados": gc_result["tokens_filtrados"],
            "tokens_ahorrados": tokens_saved,
            "porcentaje_ahorro": saving_percentage,
            "total_evaluados": gc_result["total_evaluados"],
            "total_retenidos": gc_result["total_retenidos"],
            "total_olvidados": gc_result["total_olvidados"]
        }
    }

    return ChatResponse(
        response=llm_output["response"],
        latency_ms=llm_output["latency_ms"],
        prompt_tokens=llm_output["prompt_tokens"],
        completion_tokens=llm_output["completion_tokens"],
        tokens_originales=gc_result["tokens_originales"],
        tokens_filtrados=gc_result["tokens_filtrados"],
        tokens_saved=tokens_saved,
        saving_percentage=saving_percentage,
        memory_status=memory_status
    )

@router.post("/memory/reset")
async def reset_memory_endpoint():
    """Reinicia por completo la memoria de trabajo, memoria a largo plazo y logs."""
    working_memory.clear()
    long_term_memory.clear()
    garbage_collector.clear()
    return {"message": "Memoria reiniciada con éxito.", "status": "clean"}

@router.get("/memory/status")
async def memory_status_endpoint():
    """
    Retorna el estado actual completo de la arquitectura de 3 niveles:
    - Memoria de Trabajo (Working Memory)
    - Memoria a Largo Plazo (Long Term Memory)
    - Historial de Logs de Selective Amnesia (Garbage Collector)
    """
    return {
        "working_memory": working_memory.to_dict(),
        "long_term_memory": long_term_memory.to_dict(),
        "garbage_collector_logs": garbage_collector.get_logs(),
        "stats": {
            "working_memory_items": len(working_memory.get_messages()),
            "long_term_facts": len(long_term_memory.get_all_facts()),
            "gc_executions": len(garbage_collector.get_logs())
        }
    }

@router.post("/memory/gc", response_model=GCManualResponse)
async def manual_gc_endpoint():
    """
    Fuerza la ejecución manual del limpiador de memoria (Garbage Collector)
    y retorna el reporte de limpieza con métricas de tokens.
    """
    wm_messages = working_memory.get_messages()
    all_facts = long_term_memory.get_all_facts()
    
    report = garbage_collector.run_selective_amnesia(
        working_messages=wm_messages,
        long_term_facts=all_facts,
        current_query="[MANUAL_GC_TRIGGER]"
    )

    return GCManualResponse(
        message="Limpieza de memoria ejecutada con éxito.",
        report=report
    )
