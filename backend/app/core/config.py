"""
Application configuration using pydantic-settings.
Loads environment variables and provides typed settings.
"""

from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore"
    )
    
    # Application
    app_name: str = "AI Chatbot Platform"
    debug: bool = False
    chatbot_mode: str = "local_demo"  # other values fail closed; no remote mode in this checkpoint
    secret_key: str = "change-me-in-production"
    api_v1_prefix: str = "/api/v1"
    
    # OpenAI
    openai_api_key: str = ""
    
    # Google/Gemini
    google_api_key: str = ""
    
    # LLM Settings
    llm_provider: str = "openai" # "openai" or "google"
    llm_model: str = "gpt-4o-mini"
    google_llm_model: str = "gemini-1.5-flash-001"
    google_embedding_model: str = "models/text-embedding-004"

    
    # Database
    database_url: str = "sqlite:///./data/chatbot.db"
    
    # Redis
    redis_url: str = "redis://localhost:6379/0"
    
    # Vector Store
    chroma_persist_dir: str = "./data/chroma"
    embedding_model: str = "text-embedding-3-small"
    
    # Voice Settings
    whisper_model: str = "whisper-1"
    tts_model: str = "tts-1"
    tts_voice: str = "alloy"
    
    # RAG Settings
    chunk_size: int = 1000
    chunk_overlap: int = 200
    retrieval_k: int = 4
    
    # Session Settings
    session_timeout_minutes: int = 60
    max_message_history: int = 50
    
    @property
    def async_database_url(self) -> str:
        """Convert sync database URL to async."""
        return self.database_url.replace(
            "postgresql://", "postgresql+asyncpg://"
        )


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()


# Global settings instance
settings = get_settings()
