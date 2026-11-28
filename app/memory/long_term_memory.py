import re
import time
from typing import List, Dict, Any, Optional

class LongTermMemory:
    """
    Nivel 2: Memoria a Largo Plazo (Long Term Memory)
    Almacena hechos persistentes clave extraídos de la conversación
    (ej. nombre de usuario, acuerdos de presupuesto, requerimientos del proyecto).
    """

    def __init__(self):
        # Almacenamiento indexado por clave para fácil sobreescritura/actualización
        self.facts: Dict[str, Dict[str, Any]] = {}

    def add_fact(self, key: str, value: str, category: str = "general", source: str = "user") -> Dict[str, Any]:
        """Agrega o actualiza un hecho persistente en la memoria a largo plazo."""
        fact_id = f"ltm_{re.sub(r'[^a-zA-Z0-9_]', '_', key.lower())}"
        fact = {
            "id": fact_id,
            "key": key.strip(),
            "value": value.strip(),
            "category": category,
            "source": source,
            "updated_at": time.time(),
            "access_count": 0
        }
        self.facts[fact_id] = fact
        return fact

    def extract_and_store_facts(self, text: str, role: str = "user") -> List[Dict[str, Any]]:
        """
        Analizador heurístico para extraer hechos estructurados automáticamente:
        nombres, presupuestos, tecnologías, restricciones y requisitos.
        """
        extracted = []
        if role != "user":
            return extracted

        # 1. Extracción de Nombre
        name_match = re.search(r'(?:mi nombre es|me llamo|soy)\s+([A-ZÁÉÍÓÚa-záéíóú]+)(?:\s+(?:y|el|la|un|una|de|en)\b|\s*[,;\.]|$|\s+([A-ZÁÉÍÓÚa-záéíóú]+))', text, re.IGNORECASE)
        if name_match:
            first_name = name_match.group(1).strip()
            last_name = name_match.group(2).strip() if name_match.group(2) else ""
            full_name = f"{first_name} {last_name}".strip()
            if full_name.lower() not in ("el", "la", "un", "una"):
                fact = self.add_fact("user_name", full_name, category="identity")
                extracted.append(fact)

        # 2. Extracción de Nombre del Proyecto
        proj_match = re.search(r'(?:proyecto|app|sistema)\s*(?:se\s*llama|es|:)?\s*([A-ZÁÉÍÓÚa-z0-9_\-]+)', text, re.IGNORECASE)
        if proj_match:
            pname = proj_match.group(1).strip()
            if pname.lower() not in ("un", "una", "el", "la", "mi", "de"):
                fact = self.add_fact("project_name", pname, category="requirements")
                extracted.append(fact)

        # 3. Extracción de Presupuesto / Dinero (incluye formatos con puntos como 1.500 dólares)
        budget_match = re.search(r'(?:presupuesto|budget|fondos?|inversi[oó]n|costo)\D*?(\b\d[\d\.,]*(?:\s*(?:usd|d[oó]lares|pesos|eur|k))?|[$€]\s*\d[\d\.,]*(?:\s*(?:usd|d[oó]lares|pesos|eur|k))?)', text, re.IGNORECASE)
        if budget_match:
            budget = budget_match.group(1).strip()
            fact = self.add_fact("budget", budget, category="finance")
            extracted.append(fact)

        # 4. Extracción de Plazos / Deadlines
        deadline_match = re.search(r'(?:entregar|entrega|plazo|deadline|fecha)\s*(?:el|este|para el|para)?\s*([a-zA-Z0-9\s]{3,25})(?:[,;\.]|$)', text, re.IGNORECASE)
        if deadline_match:
            deadline = deadline_match.group(1).strip()
            fact = self.add_fact("deadline", deadline, category="requirements")
            extracted.append(fact)

        # 3. Extracción de Requerimiento de Proyecto / Stack
        tech_match = re.search(r'(?:usar|usaremos|stack|tecnolog[ií]a|framework|base de datos|backend|frontend)\s*(?:es|ser[aá]|:)?\s*([a-zA-Z0-9\+\#\.\,\s]{3,40})', text, re.IGNORECASE)
        if tech_match:
            tech = tech_match.group(1).strip()
            fact = self.add_fact("technology_preference", tech, category="requirements")
            extracted.append(fact)

        # 4. Extracción de Restricciones / Reglas ("no usar...", "requisito...", "prioridad...")
        rule_match = re.search(r'(?:no usar|prohibido|obligatorio|requisito|regla)\s*(?:es|:)?\s*([^\.\n]+)', text, re.IGNORECASE)
        if rule_match:
            rule = rule_match.group(1).strip()
            fact = self.add_fact("constraint", rule, category="rules")
            extracted.append(fact)

        return extracted

    def get_all_facts(self) -> List[Dict[str, Any]]:
        """Retorna todos los hechos registrados."""
        return list(self.facts.values())

    CATEGORY_SYNONYMS = {
        "finance": {"presupuesto", "budget", "costo", "dinero", "fondos", "inversion", "inversión", "precio", "pago"},
        "requirements": {"stack", "tecnologia", "tecnología", "framework", "fastapi", "gemini", "python", "backend", "frontend", "herramientas"},
        "rules": {"regla", "reglas", "restriccion", "restricción", "obligatorio", "prohibido", "condicion", "condición"},
        "identity": {"nombre", "usuario", "quien", "quién", "lider", "líder", "desarrollador"}
    }

    def get_relevant_facts(self, query: str) -> List[Dict[str, Any]]:
        """Retorna hechos relevantes considerando el contexto semántico de la consulta."""
        query_words = set(re.findall(r'\w+', query.lower()))
        relevant = []
        for fact in self.facts.values():
            fact_words = set(re.findall(r'\w+', (fact["key"] + " " + str(fact["value"])).lower()))
            cat = fact.get("category", "")
            cat_keywords = self.CATEGORY_SYNONYMS.get(cat, set())

            # Si hay coincidencia de palabras, de categoría o es identidad, se considera relevante
            if (
                fact["category"] == "identity" 
                or (query_words & fact_words) 
                or (query_words & cat_keywords)
                or len(self.facts) <= 6  # Si hay pocos hechos, mantenerlos en memoria
            ):
                fact["access_count"] += 1
                relevant.append(fact)

        return relevant if relevant else list(self.facts.values())

    def clear(self) -> None:
        """Limpia la memoria a largo plazo."""
        self.facts.clear()

    def to_dict(self) -> Dict[str, Any]:
        """Serialización para la API de estado."""
        return {
            "total_facts": len(self.facts),
            "facts": list(self.facts.values())
        }
