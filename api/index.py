import os
import sys
from pathlib import Path

# Simple diagnostic response builder
def make_response(data):
    import json
    return json.dumps(data, indent=2)

# Get path info
ROOT_DIR = Path(__file__).parent.parent
BACKEND_DIR = ROOT_DIR / "backend"

# Try to set up the environment
sys.path.insert(0, str(BACKEND_DIR))
os.environ.setdefault('LLM_PROVIDER', 'google')
os.environ.setdefault('DATABASE_URL', 'sqlite:////tmp/chatbot.db')
os.environ.setdefault('CHROMA_PERSIST_DIR', '/tmp/chroma')

# Store import error if any
import_error = None

try:
    from app.main import app
except Exception as e:
    import_error = str(e)
    import traceback
    error_traceback = traceback.format_exc()
    
    # Create fallback FastAPI app
    from fastapi import FastAPI
    from fastapi.responses import JSONResponse
    from fastapi.middleware.cors import CORSMiddleware
    
    app = FastAPI(title="AI Chatbot - Diagnostic Mode")
    
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    @app.get("/")
    async def root():
        return JSONResponse({
            "status": "diagnostic_mode",
            "error": import_error,
            "traceback": error_traceback[-500:],
            "backend_exists": BACKEND_DIR.exists(),
            "backend_path": str(BACKEND_DIR),
            "api_key_set": bool(os.environ.get("GOOGLE_API_KEY")),
            "llm_provider": os.environ.get("LLM_PROVIDER")
        })
    
    @app.get("/api/{path:path}")
    @app.post("/api/{path:path}")
    async def api_fallback(path: str):
        return JSONResponse({
            "status": "error",
            "message": f"Backend failed to load: {import_error}",
            "path": path
        }, status_code=503)
