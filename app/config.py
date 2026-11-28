import os
from pathlib import Path
from dotenv import load_dotenv

# Cargar variables de entorno desde .env si existe
env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()

# Modo de Respaldo (Fallback) activado si no hay clave válida configurada
IS_FALLBACK_MODE = (
    not GEMINI_API_KEY 
    or GEMINI_API_KEY.lower() in ("tu_api_key_aqui", "your_api_key_here", "none", "")
)

MODEL_NAME = "gemini-1.5-flash"

# Inicialización segura de tiktoken para cálculo de tokens
try:
    import tiktoken
    _encoder = tiktoken.get_encoding("cl100k_base")
    def count_tokens(text: str) -> int:
        if not text:
            return 0
        return len(_encoder.encode(text))
except Exception:
    # Estimación de respaldo en caso de entorno sin tiktoken compilado (1 token ~= 4 caracteres)
    def count_tokens(text: str) -> int:
        if not text:
            return 0
        words = text.split()
        return max(1, int(len(text) / 3.8))
