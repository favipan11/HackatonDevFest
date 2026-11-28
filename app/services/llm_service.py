import time
import requests
from typing import Dict, Any, List, Optional
from app.config import GEMINI_API_KEY, IS_FALLBACK_MODE, MODEL_NAME, count_tokens

class LLMService:
    """
    Servicio de integración directa de alto rendimiento con Google Gemini API
    usando gemini-3.1-flash-lite. Retorna tokens reales consumidos y ahorrados.
    """

    def __init__(self):
        self.api_key = GEMINI_API_KEY
        self.model = MODEL_NAME
        self.is_live = not IS_FALLBACK_MODE and bool(self.api_key)
        
        if self.is_live:
            print(f"[LLMService] 🚀 MODO EN VIVO ACTIVADO con Google Gemini ({self.model})")
        else:
            print("[LLMService] Modo Fallback Activo: Operando con generador de respaldo.")

    def generate_response(
        self,
        query: str,
        optimized_context: str,
        long_term_facts: List[Dict[str, Any]],
        tokens_saved: int = 0,
        saving_percentage: float = 0.0,
        file_attachment: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Envía el contexto optimizado por Selective Amnesia directamente a Gemini API,
        con soporte para archivos adjuntos (código, documentos, imágenes).
        """
        start_time = time.perf_counter()

        if self.is_live:
            try:
                # Invocación directa a la API oficial de Gemini
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model}:generateContent?key={self.api_key}"
                
                # Contexto y hechos en memoria organizados para el System Instruction
                facts_str = "\n".join([f"- {f.get('key')}: {f.get('value')}" for f in long_term_facts])
                system_instruction = (
                    "Eres el Asistente Inteligente oficial de ABA DEVS. Tienes activo el motor 'Selective Amnesia', "
                    "que filtra el ruido de saludos repetitivos y charla casual para ahorrar tokens y créditos.\n"
                    "Responde al usuario de forma clara, directa, inteligente y natural. "
                    "Si el usuario adjuntó un archivo, analízalo con detalle y responde a su consulta con base en él.\n"
                    f"Hechos retenidos en memoria:\n{facts_str}"
                )

                prompt_text = f"Contexto reciente de conversación:\n{optimized_context}\n\nConsulta actual del usuario: {query}"
                parts = [{"text": prompt_text}]

                # Soporte de archivo adjunto
                if file_attachment:
                    fname = file_attachment.get("name", "archivo")
                    ftype = file_attachment.get("type", "text")
                    fcontent = file_attachment.get("content", "")

                    if ftype.startswith("image/"):
                        # Imagen en base64
                        raw_b64 = fcontent.split(",")[-1] if "," in fcontent else fcontent
                        parts.append({
                            "inlineData": {
                                "mimeType": ftype,
                                "data": raw_b64
                            }
                        })
                    else:
                        # Archivo de texto, código, json, markdown o csv
                        parts.append({
                            "text": f"\n\n--- ARCHIVO ADJUNTO ({fname}) ---\n{fcontent}\n--- FIN ARCHIVO ---"
                        })

                payload = {
                    "contents": [{
                        "parts": parts
                    }],
                    "systemInstruction": {
                        "parts": [{"text": system_instruction}]
                    },
                    "generationConfig": {
                        "temperature": 0.7,
                        "maxOutputTokens": 1000
                    }
                }

                r = requests.post(url, json=payload, timeout=12)
                latency_ms = round((time.perf_counter() - start_time) * 1000, 2)

                if r.status_code == 200:
                    data = r.json()
                    candidates = data.get("candidates", [])
                    if candidates:
                        resp_text = candidates[0].get("content", {}).get("parts", [{}])[0].get("text", "")
                        
                        usage = data.get("usageMetadata", {})
                        prompt_tokens = usage.get("promptTokenCount", count_tokens(prompt_text))
                        completion_tokens = usage.get("candidatesTokenCount", count_tokens(resp_text))

                        return {
                            "response": resp_text.strip(),
                            "latency_ms": latency_ms,
                            "prompt_tokens": prompt_tokens,
                            "completion_tokens": completion_tokens,
                            "is_fallback": False
                        }
                else:
                    print(f"[LLMService] Error Gemini API ({r.status_code}): {r.text[:200]}")
            except Exception as e:
                print(f"[LLMService] Excepción al llamar Gemini API: {e}")

        # Si falla o no hay clave, respuesta contextual de emergencia
        latency_ms = round((time.perf_counter() - start_time) * 1000, 2)
        resp_fallback = (
            f"He recibido tu mensaje: '{query}'. "
            f"El motor de Selective Amnesia optimizó el contexto reteniendo tus datos clave y ahorró {tokens_saved} tokens ({saving_percentage}%)."
        )
        return {
            "response": resp_fallback,
            "latency_ms": latency_ms,
            "prompt_tokens": count_tokens(query) + 20,
            "completion_tokens": count_tokens(resp_fallback),
            "is_fallback": True
        }
