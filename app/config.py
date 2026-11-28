import os
from pathlib import Path
from dotenv import load_dotenv

# Cargar variables de entorno desde .env o .env.example
env_path = Path(__file__).resolve().parent.parent / ".env"
env_example_path = Path(__file__).resolve().parent.parent / ".env.example"

if env_path.exists():
    load_dotenv(dotenv_path=env_path)
elif env_example_path.exists():
    load_dotenv(dotenv_path=env_example_path)

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()

# Modo de Respaldo activado solo si no hay clave real configurada
IS_FALLBACK_MODE = (
    not GEMINI_API_KEY 
    or GEMINI_API_KEY.lower() in ("tu_api_key_aqui", "your_api_key_here", "none", "")
)

MODEL_NAME = "gemini-3.1-flash-lite"

# Inicialización segura de tiktoken para conteo local de respaldo
try:
    import tiktoken
    _encoder = tiktoken.get_encoding("cl100k_base")
    def count_tokens(text: str) -> int:
        if not text:
            return 0
        return len(_encoder.encode(text))
except Exception:
    def count_tokens(text: str) -> int:
        if not text:
            return 0
        return max(1, int(len(text) / 3.8))
