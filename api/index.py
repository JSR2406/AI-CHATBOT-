"""Vercel entrypoint; failure details never exposed to clients."""
import os
import sys
from pathlib import Path

sys.path.insert(0,str(Path(__file__).parent.parent/"backend"))
os.environ.setdefault("CHATBOT_MODE","local_demo")
try:
    from app.main import app
except Exception:
    from fastapi import FastAPI
    from fastapi.responses import JSONResponse
    app=FastAPI(title="Local chatbot unavailable")
    @app.api_route("/",methods=["GET","POST","DELETE"])
    @app.api_route("/api/{path:path}",methods=["GET","POST","DELETE"])
    async def fallback(path:str=""):
        return JSONResponse({"error":{"code":"backend_unavailable","message":"Local demo backend unavailable"},
                             "detail":"Local demo backend unavailable"},status_code=503,
                            headers={"Cache-Control":"no-store"})
