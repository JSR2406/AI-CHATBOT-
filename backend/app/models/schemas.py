"""
Pydantic schemas for API request/response validation.
"""

from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


# ============== Chat Schemas ==============

class ChatRequest(BaseModel):
    """Request schema for chat endpoint."""
    session_id: Optional[str] = Field(None, description="Session ID for conversation continuity")
    message: str = Field(..., min_length=1, max_length=10000, description="User message")
    use_rag: bool = Field(True, description="Whether to use RAG for context")
    metadata: Optional[Dict[str, Any]] = Field(None, description="Additional metadata")
    
    class Config:
        json_schema_extra = {
            "example": {
                "session_id": "sess_abc123",
                "message": "What is the return policy?",
                "use_rag": True,
                "metadata": {"source": "web"}
            }
        }


class ContextDocument(BaseModel):
    """Schema for RAG context documents."""
    content: str
    source: Optional[str] = None
    score: Optional[float] = None
    metadata: Optional[Dict[str, Any]] = None


class ChatResponse(BaseModel):
    """Response schema for chat endpoint."""
    session_id: str
    message_id: int
    answer: str
    context_docs: Optional[List[ContextDocument]] = None
    tool_outputs: Optional[List[Dict[str, Any]]] = None
    sentiment: Optional[str] = None
    sentiment_score: Optional[float] = None
    latency_ms: int
    tokens: Optional[Dict[str, int]] = None  # {"prompt": int, "completion": int, "total": int}
    
    class Config:
        json_schema_extra = {
            "example": {
                "session_id": "sess_abc123",
                "message_id": 42,
                "answer": "Our return policy allows returns within 30 days...",
                "context_docs": [{"content": "Return policy document...", "source": "policies.txt"}],
                "sentiment": "neutral",
                "sentiment_score": 0.1,
                "latency_ms": 1250,
                "tokens": {"prompt": 150, "completion": 80, "total": 230}
            }
        }


# ============== Feedback Schemas ==============

class FeedbackRequest(BaseModel):
    """Request schema for feedback endpoint."""
    message_id: int = Field(..., description="ID of the message being rated")
    rating: int = Field(..., ge=-1, le=5, description="Rating: -1 (thumbs down), 1 (thumbs up), or 1-5 stars")
    tags: Optional[List[str]] = Field(None, description="Feedback tags like 'helpful', 'accurate'")
    comment: Optional[str] = Field(None, max_length=1000, description="Optional feedback comment")
    
    class Config:
        json_schema_extra = {
            "example": {
                "message_id": 42,
                "rating": 5,
                "tags": ["helpful", "accurate"],
                "comment": "Very helpful response!"
            }
        }


class FeedbackResponse(BaseModel):
    """Response schema for feedback endpoint."""
    id: int
    message_id: int
    rating: int
    tags: Optional[List[str]] = None
    created_at: datetime


# ============== Document Schemas ==============

class DocumentUploadResponse(BaseModel):
    """Response schema for document upload."""
    document_id: int
    filename: str
    chunk_count: int
    message: str


# ============== Session Schemas ==============

class SessionCreate(BaseModel):
    """Request schema for creating a session."""
    user_id: Optional[int] = None
    title: Optional[str] = None


class SessionResponse(BaseModel):
    """Response schema for session."""
    id: int
    session_key: str
    title: Optional[str] = None
    is_active: bool
    created_at: datetime
    message_count: Optional[int] = None


# ============== Message Schemas ==============

class MessageResponse(BaseModel):
    """Response schema for a single message."""
    id: int
    role: str
    text: str
    sentiment: Optional[str] = None
    latency_ms: Optional[int] = None
    tokens: Optional[Dict[str, int]] = None
    timestamp: datetime
    
    class Config:
        from_attributes = True


class HistoryResponse(BaseModel):
    """Response schema for chat history."""
    session_id: str
    messages: List[MessageResponse]
    total_count: int


# ============== Analytics Schemas ==============

class UsageStats(BaseModel):
    """Usage statistics schema."""
    total_messages: int
    total_sessions: int
    avg_latency_ms: float
    sentiment_distribution: Dict[str, int]
    tokens_used: Dict[str, int]


class SentimentAnalysis(BaseModel):
    """Sentiment analysis result."""
    text: str
    sentiment: str
    score: float
    confidence: float
