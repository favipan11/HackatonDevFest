import time
from typing import List, Dict, Any, Optional

class WorkingMemory:
    """
    Nivel 1: Memoria de Trabajo (Working Memory)
    Mantiene el búfer de interacción inmediata del turno actual (últimos 3-5 mensajes).
    """

    def __init__(self, max_turns: int = 5):
        self.max_turns = max_turns
        self.buffer: List[Dict[str, Any]] = []

    def add_message(self, role: str, content: str, metadata: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Agrega un nuevo mensaje al búfer de trabajo."""
        item = {
            "id": f"wm_{int(time.time() * 1000)}_{len(self.buffer)}",
            "role": role,
            "content": content,
            "timestamp": time.time(),
            "metadata": metadata or {}
        }
        self.buffer.append(item)
        
        # Mantener búfer dentro del límite de interacción inmediata
        if len(self.buffer) > self.max_turns:
            # Retener los últimos max_turns
            self.buffer = self.buffer[-self.max_turns:]
            
        return item

    def get_messages(self) -> List[Dict[str, Any]]:
        """Retorna todos los mensajes actuales en la memoria de trabajo."""
        return list(self.buffer)

    def clear(self) -> None:
        """Reinicia la memoria de trabajo."""
        self.buffer.clear()

    def to_dict(self) -> Dict[str, Any]:
        """Serialización para la API de estado."""
        return {
            "capacity": self.max_turns,
            "current_count": len(self.buffer),
            "messages": self.buffer
        }
