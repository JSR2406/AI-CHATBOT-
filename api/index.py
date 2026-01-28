import os
import sys

# Add the backend directory to sys.path so 'app' is a top-level module
# This replicates the local behavior where we run uvicorn from the backend folder
backend_path = os.path.join(os.path.dirname(__file__), '../backend')
sys.path.insert(0, backend_path)

# Set environment variables for Vercel (they should also be set in Vercel dashboard)
# These act as fallbacks if not set in the dashboard
if not os.environ.get('LLM_PROVIDER'):
    os.environ['LLM_PROVIDER'] = 'google'

try:
    from app.main import app
except Exception as e:
    # Create a minimal app that reports the error
    from fastapi import FastAPI
    app = FastAPI()
    
    @app.get("/")
    async def root():
        return {"error": f"Failed to import main app: {str(e)}", "path": backend_path}
    
    @app.get("/api/health")
    async def health():
        return {"status": "error", "message": str(e)}
