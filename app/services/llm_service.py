import time
import random
from typing import Dict, Any, List, Optional
from app.config import GEMINI_API_KEY, IS_FALLBACK_MODE, MODEL_NAME, count_tokens

class LLMService:
    """
    Servicio de integración con Google Gemini API (gemini-1.5-flash)
    con soporte completo para MODO FALLBACK (Clone & Run sin API Key).
    """

    def __init__(self):
        self.client_available = False
        self.model = None

        if not IS_FALLBACK_MODE:
            try:
                import google.generativeai as genai
                genai.configure(api_key=GEMINI_API_KEY)
                self.model = genai.GenerativeModel(
                    model_name=MODEL_NAME,
                    system_instruction=(
                        "Eres el Asistente Inteligente de ABA DEVS equipado con el motor 'Selective Amnesia'. "
                        "Tu memoria ha sido podada selectivamente para descartar charla irrelevante y mantener "
                        "solo hechos críticos, requisitos y contexto de valor. Responde con precisión, "
                        "profesionalismo y concisión."
                    )
                )
                self.client_available = True
                print(f"[LLMService] Conectado exitosamente con Gemini API ({MODEL_NAME})")
            except Exception as e:
                print(f"[LLMService] Error inicializando Gemini API ({e}). Activando Modo Fallback.")
                self.client_available = False
        else:
            print("[LLMService] Modo Fallback Activo: Operando con generador de respuestas simulado.")

    def generate_response(
        self,
        query: str,
        optimized_context: str,
        long_term_facts: List[Dict[str, Any]],
        tokens_saved: int = 0,
        saving_percentage: float = 0.0
    ) -> Dict[str, Any]:
        """
        Genera la respuesta del modelo, intentando usar Gemini primero
        y recurriendo al Modo Fallback si no hay conexión o API Key.
        """
        start_time = time.perf_counter()

        # Intentar llamada real a Gemini API si está configurada
        if self.client_available and self.model:
            try:
                prompt_full = (
                    f"Contexto relevante en memoria:\n{optimized_context}\n\n"
                    f"Mensaje del usuario: {query}"
                )
                response = self.model.generate_content(prompt_full)
                latency_ms = round((time.perf_counter() - start_time) * 1000, 2)
                
                resp_text = response.text if response and response.text else "Respuesta procesada correctamente."
                
                # Tokens de entrada y salida
                prompt_tokens = count_tokens(prompt_full)
                completion_tokens = count_tokens(resp_text)
                if hasattr(response, 'usage_metadata') and response.usage_metadata:
                    if hasattr(response.usage_metadata, 'prompt_token_count') and response.usage_metadata.prompt_token_count:
                        prompt_tokens = response.usage_metadata.prompt_token_count
                    if hasattr(response.usage_metadata, 'candidates_token_count') and response.usage_metadata.candidates_token_count:
                        completion_tokens = response.usage_metadata.candidates_token_count

                return {
                    "response": resp_text,
                    "latency_ms": latency_ms,
                    "prompt_tokens": prompt_tokens,
                    "completion_tokens": completion_tokens,
                    "is_fallback": False
                }
            except Exception as ex:
                print(f"[LLMService] Excepción durante generate_content: {ex}. Cambiando a Fallback.")

        # --- MODO FALLBACK / RESPALDO (Clone & Run para Jurados) ---
        return self._generate_fallback_response(
            query=query,
            long_term_facts=long_term_facts,
            tokens_saved=tokens_saved,
            saving_percentage=saving_percentage,
            start_time=start_time
        )

    def _generate_fallback_response(
        self,
        query: str,
        long_term_facts: List[Dict[str, Any]],
        tokens_saved: int,
        saving_percentage: float,
        start_time: float
    ) -> Dict[str, Any]:
        """
        Generador simulado contextualizado para evaluación inmediata de los jurados.
        """
        # Simular latencia realista (150ms - 280ms)
        elapsed_so_far = (time.perf_counter() - start_time)
        target_latency = random.uniform(0.18, 0.28)
        if target_latency > elapsed_so_far:
            time.sleep(target_latency - elapsed_so_far)

        latency_ms = round((time.perf_counter() - start_time) * 1000, 2)

        # Construir hechos conocidos para la respuesta
        facts_summary = []
        user_name = None
        for fact in long_term_facts:
            if fact.get("key") == "user_name":
                user_name = fact.get("value")
            facts_summary.append(f"{fact.get('key')}: {fact.get('value')}")

        greeting = f"¡Hola {user_name}!" if user_name else "¡Hola!"

        # Generar texto de respuesta inteligente según la consulta
        query_lower = query.lower()
        if any(w in query_lower for w in ["presupuesto", "dinero", "costo", "budget", "cuanto"]):
            budget_fact = next((f["value"] for f in long_term_facts if f["key"] == "budget"), None)
            if budget_fact:
                resp_text = (
                    f"{greeting} De acuerdo con nuestra memoria a largo plazo, el presupuesto registrado "
                    f"es de {budget_fact}. Gracias a la Amnesia Selectiva, hemos descartado la charla irrelevante "
                    f"y optimizado {tokens_saved} tokens ({saving_percentage}% de ahorro) en esta consulta."
                )
            else:
                resp_text = f"{greeting} Aún no tenemos un presupuesto registrado en la memoria a largo plazo. Puedes indicármelo cuando desees."
        elif any(w in query_lower for w in ["requisitos", "proyecto", "stack", "tecnolog"]):
            resp_text = (
                f"{greeting} He consolidado los requisitos esenciales del proyecto en la memoria persistente. "
                f"El motor Selective Amnesia purgó los saludos y redundancias previas, logrando un ahorro de "
                f"{tokens_saved} tokens ({saving_percentage}%). Los hechos clave retenidos son: "
                + (", ".join(facts_summary) if facts_summary else "Registrando nuevos requisitos.")
            )
        else:
            resp_text = (
                f"{greeting} He procesado tu solicitud manteniendo el foco en el contexto esencial. "
                f"El algoritmo de Selective Amnesia evaluó la recencia e importancia de la conversación, "
                f"ahorrando {tokens_saved} tokens ({saving_percentage}% de optimización en memoria de trabajo)."
            )

        prompt_tokens = count_tokens(query) + 85
        completion_tokens = count_tokens(resp_text)

        return {
            "response": resp_text,
            "latency_ms": latency_ms,
            "prompt_tokens": prompt_tokens,
            "completion_tokens": completion_tokens,
            "is_fallback": True
        }
