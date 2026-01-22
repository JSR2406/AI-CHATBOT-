"""
AI Chatbot Platform - Main FastAPI Application
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.config import settings
from app.db.session import init_db
from app.api.v1.router import router as api_v1_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events."""
    # Startup
    print(f"🚀 Starting {settings.app_name}...")
    print(f"📊 Initializing database...")
    init_db()
    print(f"✅ Database initialized")
    yield
    # Shutdown
    print(f"👋 Shutting down {settings.app_name}...")


# Create FastAPI application
app = FastAPI(
    title=settings.app_name,
    description="""
## Advanced AI Chatbot Platform

A powerful AI chatbot with:
- **RAG (Retrieval-Augmented Generation)** - Upload documents and get context-aware answers
- **Voice Support** - Speech-to-text and text-to-speech capabilities
- **Sentiment Analysis** - Automatic sentiment detection for messages
- **Analytics** - Usage metrics and conversation insights

### Features
- 💬 Chat with AI using natural language
- 📄 Upload documents for knowledge base
- 🎤 Voice input/output support
- 📊 Analytics dashboard
- ⭐ Feedback collection
    """,
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["Root"])
async def root():
    """Root endpoint with API info."""
    return {
        "message": f"Welcome to {settings.app_name}",
        "version": "1.0.0",
        "docs": "/docs",
        "redoc": "/redoc",
        "endpoints": {
            "chat": "/api/v1/chat",
            "upload": "/api/v1/upload",
            "feedback": "/api/v1/feedback",
            "history": "/api/v1/history/{session_id}",
            "sessions": "/api/v1/sessions",
            "documents": "/api/v1/documents"
        }
    }


@app.get("/health", tags=["Health"])
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "app": settings.app_name,
        "version": "1.0.0"
    }


# Include API router
app.include_router(api_v1_router)
