import os
import sys
from pathlib import Path

# Get the absolute path to the backend directory
ROOT_DIR = Path(__file__).parent.parent
BACKEND_DIR = ROOT_DIR / "backend"

# Add backend to the path for imports
sys.path.insert(0, str(BACKEND_DIR))

# Set default environment variables if not set
os.environ.setdefault('LLM_PROVIDER', 'google')
os.environ.setdefault('DATABASE_URL', 'sqlite:////tmp/chatbot.db')
os.environ.setdefault('CHROMA_PERSIST_DIR', '/tmp/chroma')

try:
    from app.main import app
except ImportError as e:
    # If imports fail, create a minimal diagnostic app
    from fastapi import FastAPI
    from fastapi.responses import JSONResponse
    
    app = FastAPI(title="API Diagnostic")
    
    @app.get("/")
    async def root():
        return JSONResponse({
            "status": "error",
            "error": str(e),
            "backend_dir": str(BACKEND_DIR),
            "exists": BACKEND_DIR.exists(),
            "sys_path": sys.path[:5],
            "env_vars": {
                "LLM_PROVIDER": os.environ.get("LLM_PROVIDER"),
                "GOOGLE_API_KEY": "***" if os.environ.get("GOOGLE_API_KEY") else None
            }
        })
    
    @app.get("/api/{path:path}")
    async def api_catch_all(path: str):
        return JSONResponse({
            "status": "error", 
            "error": str(e),
            "path": path
        })
except Exception as e:
    from fastapi import FastAPI
    from fastapi.responses import JSONResponse
    
    app = FastAPI(title="API Error")
    
    @app.get("/")
    @app.get("/api/{path:path}")
    async def error_handler(path: str = ""):
        return JSONResponse({
            "status": "error",
            "error": str(e),
            "type": type(e).__name__
        })
