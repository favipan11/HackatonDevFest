import re
import time
from typing import List, Dict, Any, Tuple
from app.config import count_tokens

class SelectiveAmnesiaGC:
    """
    Nivel 3: Selective Amnesia / Olvido Seleccionado (Garbage Collector)
    
    Algoritmo de puntuación de memoria:
    - Evalúa cada elemento según Recencia, Importancia y Relevancia.
    - Descarta saludos redundantes, charla casual e instrucciones contradictorias antiguas.
    - Retorna métricas exactas: tokens_originales, tokens_filtrados, tokens_ahorrados y porcentaje_ahorro.
    """

    # Patrones de charla casual y saludos redundantes para poda agresiva
    CASUAL_PATTERNS = [
        r'^\s*(hola|buenos\s*d[ií]as|buenas\s*tardes|buenas\s*noches|hey|qu[eé]\s*tal|c[oó]mo\s*est[aá]s)\b',
        r'^\s*(gracias|muchas\s*gracias|perfecto|ok|vale|dale|de\s*acuerdo|listo|entendido)\.?\s*$',
        r'^\s*(por\s*cierto|clima|tiempo|hoy\s*hace\s*buen\s*d[ií]a)\b'
    ]

    def __init__(
        self,
        weight_recency: float = 0.35,
        weight_importance: float = 0.40,
        weight_relevance: float = 0.25,
        prune_threshold: float = 0.38
    ):
        self.w_rec = weight_recency
        self.w_imp = weight_importance
        self.w_rel = weight_relevance
        self.threshold = prune_threshold
        self.gc_logs: List[Dict[str, Any]] = []

    def is_pure_casual(self, text: str) -> bool:
        """Determina si un mensaje es exclusivamente saludo o charla trivial sin contenido semántico."""
        clean = text.strip().lower()
        if len(clean) < 30:
            for pat in self.CASUAL_PATTERNS:
                if re.search(pat, clean):
                    return True
        return False

    def calculate_recency(self, index: int, total: int) -> float:
        """Calcula puntuación de recencia normalizada [0.0 - 1.0]."""
        if total <= 1:
            return 1.0
        return round(index / (total - 1), 3)

    def calculate_importance(self, item: Dict[str, Any]) -> Tuple[float, str]:
        """
        Calcula importancia según presencia de datos estructurados,
        números, reglas, decisiones o código.
        """
        content = item.get("content", "")
        
        # Charla trivial o saludo simple
        if self.is_pure_casual(content):
            return 0.10, "Casual chit-chat / Saludo redundante"

        score = 0.40
        reason = "Mensaje estándar de conversación"

        # Contiene datos cuantitativos (presupuestos, números, fechas)
        if re.search(r'[\$€\d]+', content):
            score += 0.25
            reason = "Contiene datos numéricos o métricas"

        # Contiene palabras clave de requerimiento o restricción
        if re.search(r'\b(requiere|obligatorio|presupuesto|regla|tecnología|stack|no usar|prioridad|decisión)\b', content, re.IGNORECASE):
            score += 0.30
            reason = "Contiene requerimientos o restricciones críticas"

        # Longitud y densidad semántica
        if len(content.split()) > 15:
            score += 0.10

        return min(1.0, round(score, 3)), reason

    def calculate_relevance(self, content: str, current_query: str) -> float:
        """Calcula coincidencia de términos entre el mensaje histórico y la consulta actual."""
        if not current_query:
            return 0.5

        query_tokens = set(re.findall(r'\w{4,}', current_query.lower()))
        if not query_tokens:
            return 0.5

        content_tokens = set(re.findall(r'\w{4,}', content.lower()))
        common = query_tokens & content_tokens
        relevance = len(common) / len(query_tokens)
        return min(1.0, round(relevance, 3))

    def run_selective_amnesia(
        self,
        working_messages: List[Dict[str, Any]],
        long_term_facts: List[Dict[str, Any]],
        current_query: str
    ) -> Dict[str, Any]:
        """
        Ejecuta el protocolo de amnesia selectiva.
        Evalúa y poda el contexto original antes de ser enviado al LLM.
        """
        total_items = len(working_messages)
        kept_messages = []
        pruned_items = []

        # Construcción del contexto sin podar (para cálculo de métricas originales)
        unfiltered_text_parts = []
        for fact in long_term_facts:
            unfiltered_text_parts.append(f"Fact: {fact['key']} = {fact['value']}")
        for msg in working_messages:
            unfiltered_text_parts.append(f"{msg['role']}: {msg['content']}")
        unfiltered_text_parts.append(f"User: {current_query}")
        original_context = "\n".join(unfiltered_text_parts)
        tokens_originales = count_tokens(original_context)

        # Proceso de filtrado sobre la memoria de trabajo
        for idx, msg in enumerate(working_messages):
            # El último mensaje del usuario siempre se preserva
            if idx == total_items - 1 and msg.get("role") == "user":
                kept_messages.append(msg)
                continue

            recency = self.calculate_recency(idx, total_items)
            importance, reason = self.calculate_importance(msg)
            relevance = self.calculate_relevance(msg.get("content", ""), current_query)

            # Puntuación combinada ponderada
            amnesia_score = round(
                (self.w_rec * recency) + 
                (self.w_imp * importance) + 
                (self.w_rel * relevance), 
                3
            )

            # Si es charla casual o no supera el umbral, se descarta
            if self.is_pure_casual(msg.get("content", "")) or amnesia_score < self.threshold:
                pruned_items.append({
                    "id": msg.get("id"),
                    "role": msg.get("role"),
                    "content_snippet": msg.get("content", "")[:60] + "...",
                    "score": amnesia_score,
                    "reason": reason,
                    "discarded": True
                })
            else:
                kept_messages.append(msg)

        # Construcción del contexto filtrado/optimizado
        filtered_text_parts = []
        for fact in long_term_facts:
            filtered_text_parts.append(f"Key Memory: {fact['key']} = {fact['value']}")
        for msg in kept_messages:
            filtered_text_parts.append(f"{msg['role']}: {msg['content']}")
        filtered_text_parts.append(f"User: {current_query}")
        filtered_context = "\n".join(filtered_text_parts)
        tokens_filtrados = count_tokens(filtered_context)

        # Cálculo de Ahorros
        tokens_ahorrados = max(0, tokens_originales - tokens_filtrados)
        porcentaje_ahorro = (
            round((tokens_ahorrados / tokens_originales) * 100, 2)
            if tokens_originales > 0 else 0.0
        )

        gc_result = {
            "timestamp": time.time(),
            "query": current_query,
            "tokens_originales": tokens_originales,
            "tokens_filtrados": tokens_filtrados,
            "tokens_ahorrados": tokens_ahorrados,
            "porcentaje_ahorro": porcentaje_ahorro,
            "total_evaluados": total_items,
            "total_retenidos": len(kept_messages),
            "total_olvidados": len(pruned_items),
            "pruned_details": pruned_items,
            "optimized_context": filtered_context,
            "kept_messages": kept_messages
        }

        self.gc_logs.append(gc_result)
        # Mantener últimos 50 logs de GC
        if len(self.gc_logs) > 50:
            self.gc_logs.pop(0)

        return gc_result

    def get_logs(self) -> List[Dict[str, Any]]:
        """Retorna el historial de ejecuciones de Selective Amnesia."""
        return list(self.gc_logs)

    def clear(self) -> None:
        """Limpia los logs del recolector de basura."""
        self.gc_logs.clear()
